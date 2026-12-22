BEGIN;

CREATE TABLE public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  compra_id UUID NOT NULL REFERENCES public.compras(id) ON DELETE RESTRICT,
  metodo VARCHAR(16) NOT NULL CHECK (metodo IN ('QR', 'TARJETA', 'EFECTIVO')),
  metodo_pago_guardado_id UUID REFERENCES public.metodos_pago(id) ON DELETE SET NULL,
  proveedor VARCHAR(80),
  referencia_proveedor VARCHAR(160),
  estado VARCHAR(24) NOT NULL DEFAULT 'CREADA'
    CHECK (estado IN ('CREADA', 'PENDIENTE', 'AUTORIZADA', 'CAPTURADA', 'FALLIDA', 'ANULADA', 'REEMBOLSO_PARCIAL', 'REEMBOLSADA')),
  importe NUMERIC(18,2) NOT NULL CHECK (importe > 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  ledger_transaction_id UUID UNIQUE REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  capturada_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id, compra_id),
  CHECK (referencia_proveedor IS NULL OR proveedor IS NOT NULL),
  CHECK ((estado <> 'CAPTURADA') OR (capturada_at IS NOT NULL AND ledger_transaction_id IS NOT NULL))
);

CREATE UNIQUE INDEX uq_payment_provider_reference
  ON public.payment_transactions (proveedor, referencia_proveedor)
  WHERE proveedor IS NOT NULL AND referencia_proveedor IS NOT NULL;
CREATE INDEX idx_payment_transactions_compra_fecha
  ON public.payment_transactions (compra_id, created_at DESC);
CREATE INDEX idx_payment_transactions_estado_fecha
  ON public.payment_transactions (estado, created_at DESC);

CREATE TABLE public.payment_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_transaction_id UUID NOT NULL,
  compra_id UUID NOT NULL,
  pedido_id UUID NOT NULL,
  comercio_id UUID NOT NULL REFERENCES public.comercios(id) ON DELETE RESTRICT,
  productos_bruto NUMERIC(18,2) NOT NULL CHECK (productos_bruto >= 0),
  comision_trovia NUMERIC(18,2) NOT NULL CHECK (comision_trovia >= 0),
  tarifa_delivery NUMERIC(18,2) NOT NULL CHECK (tarifa_delivery >= 0),
  tarifa_servicio NUMERIC(18,2) NOT NULL CHECK (tarifa_servicio >= 0),
  tarifa_proveedor_cliente NUMERIC(18,2) NOT NULL CHECK (tarifa_proveedor_cliente >= 0),
  importe_cliente NUMERIC(18,2) NOT NULL CHECK (importe_cliente > 0),
  neto_comercio NUMERIC(18,2) NOT NULL CHECK (neto_comercio >= 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_payment_allocation_transaction_purchase
    FOREIGN KEY (payment_transaction_id, compra_id)
    REFERENCES public.payment_transactions(id, compra_id) ON DELETE RESTRICT,
  CONSTRAINT fk_payment_allocation_order_purchase
    FOREIGN KEY (pedido_id, compra_id, comercio_id)
    REFERENCES public.pedidos(id, compra_id, comercio_id) ON DELETE RESTRICT,
  UNIQUE (payment_transaction_id, pedido_id),
  UNIQUE (id, comercio_id),
  CHECK (comision_trovia <= productos_bruto),
  CHECK (neto_comercio = productos_bruto - comision_trovia),
  CHECK (importe_cliente = productos_bruto + tarifa_delivery + tarifa_servicio + tarifa_proveedor_cliente)
);

CREATE INDEX idx_payment_allocations_pedido ON public.payment_allocations (pedido_id);
CREATE INDEX idx_payment_allocations_compra ON public.payment_allocations (compra_id);

CREATE FUNCTION public.assert_payment_allocations_total() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_payment_id UUID;
  v_expected NUMERIC(18,2);
  v_allocated NUMERIC(18,2);
  v_currency CHAR(3);
  v_allocation_currency CHAR(3);
BEGIN
  IF TG_TABLE_NAME = 'payment_transactions' THEN
    v_payment_id := NEW.id;
  ELSE
    v_payment_id := NEW.payment_transaction_id;
  END IF;

  SELECT importe, moneda INTO v_expected, v_currency
  FROM public.payment_transactions WHERE id = v_payment_id;

  SELECT COALESCE(sum(importe_cliente), 0), min(moneda)
    INTO v_allocated, v_allocation_currency
  FROM public.payment_allocations
  WHERE payment_transaction_id = v_payment_id;

  IF v_allocated <> v_expected OR v_allocation_currency IS DISTINCT FROM v_currency THEN
    RAISE EXCEPTION 'Asignaciones no concilian con la transacción de pago %.', v_payment_id;
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_payment_tx_allocations_total
  AFTER INSERT ON public.payment_transactions
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.assert_payment_allocations_total();
CREATE CONSTRAINT TRIGGER trg_payment_allocation_total
  AFTER INSERT ON public.payment_allocations
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.assert_payment_allocations_total();

CREATE TABLE public.payment_refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_allocation_id UUID NOT NULL REFERENCES public.payment_allocations(id) ON DELETE RESTRICT,
  estado VARCHAR(20) NOT NULL DEFAULT 'SOLICITADO'
    CHECK (estado IN ('SOLICITADO', 'PENDIENTE', 'COMPLETADO', 'FALLIDO', 'ANULADO')),
  importe NUMERIC(18,2) NOT NULL CHECK (importe > 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  proveedor VARCHAR(80),
  referencia_proveedor VARCHAR(160),
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  ledger_transaction_id UUID UNIQUE REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  motivo TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (referencia_proveedor IS NULL OR proveedor IS NOT NULL),
  CHECK ((estado <> 'COMPLETADO') OR (completed_at IS NOT NULL AND ledger_transaction_id IS NOT NULL))
);

CREATE UNIQUE INDEX uq_payment_refund_provider_reference
  ON public.payment_refunds (proveedor, referencia_proveedor)
  WHERE proveedor IS NOT NULL AND referencia_proveedor IS NOT NULL;
CREATE INDEX idx_payment_refunds_allocation_fecha
  ON public.payment_refunds (payment_allocation_id, created_at DESC);

-- Compatibilidad durante la transición: pagos permanece como registro legado.
ALTER TABLE public.pagos
  ADD COLUMN payment_transaction_id UUID,
  ADD CONSTRAINT fk_pagos_payment_transaction
    FOREIGN KEY (payment_transaction_id) REFERENCES public.payment_transactions(id) ON DELETE RESTRICT;
CREATE INDEX idx_pagos_payment_transaction
  ON public.pagos (payment_transaction_id) WHERE payment_transaction_id IS NOT NULL;

COMMIT;
