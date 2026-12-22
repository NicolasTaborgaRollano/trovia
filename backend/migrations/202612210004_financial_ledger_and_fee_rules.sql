BEGIN;

CREATE TABLE public.financial_fee_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo VARCHAR(32) NOT NULL
    CHECK (tipo IN ('COMISION_TROVIA', 'TARIFA_SERVICIO', 'TARIFA_PROVEEDOR', 'DELIVERY')),
  base_calculo VARCHAR(24) NOT NULL
    CHECK (base_calculo IN ('PRODUCTOS', 'IMPORTE_CLIENTE', 'POR_PEDIDO', 'TARIFA_DELIVERY')),
  metodo_pago VARCHAR(16)
    CHECK (metodo_pago IS NULL OR metodo_pago IN ('QR', 'TARJETA', 'EFECTIVO')),
  proveedor VARCHAR(80),
  comercio_id UUID REFERENCES public.comercios(id) ON DELETE RESTRICT,
  pagador VARCHAR(16) NOT NULL CHECK (pagador IN ('CLIENTE', 'COMERCIO', 'REPARTIDOR', 'TROVIA')),
  porcentaje NUMERIC(7,4) NOT NULL DEFAULT 0 CHECK (porcentaje BETWEEN 0 AND 100),
  importe_fijo NUMERIC(18,2) NOT NULL DEFAULT 0 CHECK (importe_fijo >= 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  vigente_desde TIMESTAMPTZ NOT NULL,
  vigente_hasta TIMESTAMPTZ,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creada_por_user_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (vigente_hasta IS NULL OR vigente_hasta > vigente_desde),
  CHECK (porcentaje >= 0 AND importe_fijo >= 0)
);

CREATE INDEX idx_financial_fee_rules_lookup
  ON public.financial_fee_rules (tipo, metodo_pago, comercio_id, vigente_desde DESC)
  WHERE activo = TRUE;

CREATE TABLE public.financial_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo VARCHAR(24) NOT NULL
    CHECK (tipo IN ('TROVIA', 'COMERCIO', 'REPARTIDOR', 'PROVEEDOR_CLEARING', 'EFECTIVO_CLEARING')),
  comercio_id UUID REFERENCES public.comercios(id) ON DELETE RESTRICT,
  usuario_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  proveedor VARCHAR(80),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  limite_adelanto NUMERIC(18,2),
  limite_obligacion_pendiente NUMERIC(18,2),
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (tipo = 'COMERCIO' AND comercio_id IS NOT NULL AND usuario_id IS NULL AND proveedor IS NULL)
    OR (tipo = 'REPARTIDOR' AND usuario_id IS NOT NULL AND comercio_id IS NULL AND proveedor IS NULL)
    OR (tipo = 'PROVEEDOR_CLEARING' AND proveedor IS NOT NULL AND comercio_id IS NULL AND usuario_id IS NULL)
    OR (tipo IN ('TROVIA', 'EFECTIVO_CLEARING') AND comercio_id IS NULL AND usuario_id IS NULL AND proveedor IS NULL)
  ),
  CHECK (limite_adelanto IS NULL OR (tipo = 'REPARTIDOR' AND limite_adelanto >= 0)),
  CHECK (limite_obligacion_pendiente IS NULL OR (tipo = 'REPARTIDOR' AND limite_obligacion_pendiente >= 0))
);

CREATE UNIQUE INDEX uq_financial_account_comercio
  ON public.financial_accounts (comercio_id, moneda) WHERE tipo = 'COMERCIO';
CREATE UNIQUE INDEX uq_financial_account_repartidor
  ON public.financial_accounts (usuario_id, moneda) WHERE tipo = 'REPARTIDOR';
CREATE UNIQUE INDEX uq_financial_account_proveedor
  ON public.financial_accounts (proveedor, moneda) WHERE tipo = 'PROVEEDOR_CLEARING';
CREATE UNIQUE INDEX uq_financial_account_single_trovia
  ON public.financial_accounts (moneda) WHERE tipo = 'TROVIA';
CREATE UNIQUE INDEX uq_financial_account_single_efectivo
  ON public.financial_accounts (moneda) WHERE tipo = 'EFECTIVO_CLEARING';

CREATE TABLE public.ledger_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo VARCHAR(32) NOT NULL
    CHECK (tipo IN ('COBRO', 'REEMBOLSO', 'ADELANTO_EFECTIVO', 'RECAUDO_EFECTIVO', 'LIQUIDACION_REPARTIDOR', 'LIQUIDACION_COMERCIO', 'AJUSTE_COMPENSATORIO')),
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  reversa_de_id UUID REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ledger_transactions_tipo_fecha
  ON public.ledger_transactions (tipo, created_at DESC);
CREATE INDEX idx_ledger_transactions_reversa
  ON public.ledger_transactions (reversa_de_id) WHERE reversa_de_id IS NOT NULL;

CREATE TABLE public.ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ledger_transaction_id UUID NOT NULL REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  numero SMALLINT NOT NULL CHECK (numero > 0),
  financial_account_id UUID NOT NULL REFERENCES public.financial_accounts(id) ON DELETE RESTRICT,
  lado VARCHAR(8) NOT NULL CHECK (lado IN ('DEBITO', 'CREDITO')),
  importe NUMERIC(18,2) NOT NULL CHECK (importe > 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ledger_transaction_id, numero)
);

CREATE INDEX idx_ledger_entries_account_fecha
  ON public.ledger_entries (financial_account_id, created_at DESC);
CREATE INDEX idx_ledger_entries_transaction
  ON public.ledger_entries (ledger_transaction_id);

CREATE FUNCTION public.reject_ledger_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'El ledger es inmutable; registre una transacción compensatoria.';
END;
$$;

CREATE TRIGGER trg_ledger_transactions_immutable
  BEFORE UPDATE OR DELETE ON public.ledger_transactions
  FOR EACH ROW EXECUTE FUNCTION public.reject_ledger_mutation();
CREATE TRIGGER trg_ledger_entries_immutable
  BEFORE UPDATE OR DELETE ON public.ledger_entries
  FOR EACH ROW EXECUTE FUNCTION public.reject_ledger_mutation();

CREATE FUNCTION public.assert_ledger_transaction_balanced() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_transaction_id UUID;
  v_currency CHAR(3);
  v_count BIGINT;
  v_debits NUMERIC(18,2);
  v_credits NUMERIC(18,2);
  v_invalid_currency BOOLEAN;
BEGIN
  IF TG_TABLE_NAME = 'ledger_transactions' THEN
    v_transaction_id := NEW.id;
  ELSE
    v_transaction_id := NEW.ledger_transaction_id;
  END IF;

  SELECT moneda INTO v_currency
  FROM public.ledger_transactions
  WHERE id = v_transaction_id;

  SELECT count(*),
         COALESCE(sum(importe) FILTER (WHERE lado = 'DEBITO'), 0),
         COALESCE(sum(importe) FILTER (WHERE lado = 'CREDITO'), 0),
         COALESCE(bool_or(le.moneda <> v_currency OR fa.moneda <> v_currency), FALSE)
    INTO v_count, v_debits, v_credits, v_invalid_currency
  FROM public.ledger_entries le
  JOIN public.financial_accounts fa ON fa.id = le.financial_account_id
  WHERE le.ledger_transaction_id = v_transaction_id;

  IF v_count < 2 OR v_debits = 0 OR v_credits = 0 OR v_debits <> v_credits THEN
    RAISE EXCEPTION 'Transacción ledger % sin partida doble balanceada.', v_transaction_id;
  END IF;
  IF v_invalid_currency THEN
    RAISE EXCEPTION 'Moneda inconsistente en transacción ledger %.', v_transaction_id;
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_ledger_tx_balanced
  AFTER INSERT ON public.ledger_transactions
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.assert_ledger_transaction_balanced();
CREATE CONSTRAINT TRIGGER trg_ledger_entry_balanced
  AFTER INSERT ON public.ledger_entries
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.assert_ledger_transaction_balanced();

COMMIT;
