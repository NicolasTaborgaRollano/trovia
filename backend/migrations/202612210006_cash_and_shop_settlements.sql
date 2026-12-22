BEGIN;

CREATE TABLE public.delivery_cash_advances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL,
  comercio_id UUID NOT NULL,
  repartidor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  importe NUMERIC(18,2) NOT NULL CHECK (importe > 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  estado VARCHAR(20) NOT NULL DEFAULT 'REGISTRADO'
    CHECK (estado IN ('REGISTRADO', 'CONFIRMADO', 'ANULADO')),
  ledger_transaction_id UUID NOT NULL UNIQUE REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  advanced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_delivery_cash_advance_order_comercio
    FOREIGN KEY (pedido_id, comercio_id) REFERENCES public.pedidos(id, comercio_id) ON DELETE RESTRICT
);

CREATE INDEX idx_delivery_cash_advances_courier_fecha
  ON public.delivery_cash_advances (repartidor_id, advanced_at DESC);
CREATE INDEX idx_delivery_cash_advances_pedido ON public.delivery_cash_advances (pedido_id);

CREATE TABLE public.cash_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_allocation_id UUID NOT NULL REFERENCES public.payment_allocations(id) ON DELETE RESTRICT,
  viaje_entrega_id UUID NOT NULL REFERENCES public.viajes_entrega(id) ON DELETE RESTRICT,
  repartidor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  importe_cobrado NUMERIC(18,2) NOT NULL CHECK (importe_cobrado > 0),
  efectivo_entregado_cliente NUMERIC(18,2) NOT NULL CHECK (efectivo_entregado_cliente > 0),
  cambio_entregado NUMERIC(18,2) NOT NULL DEFAULT 0 CHECK (cambio_entregado >= 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  ledger_transaction_id UUID NOT NULL UNIQUE REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  collected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (importe_cobrado = efectivo_entregado_cliente - cambio_entregado)
);

CREATE INDEX idx_cash_collections_courier_fecha
  ON public.cash_collections (repartidor_id, collected_at DESC);
CREATE INDEX idx_cash_collections_trip ON public.cash_collections (viaje_entrega_id);

CREATE TABLE public.cash_settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  repartidor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  fecha_operativa DATE NOT NULL,
  estado VARCHAR(24) NOT NULL DEFAULT 'BORRADOR'
    CHECK (estado IN ('BORRADOR', 'PENDIENTE', 'CONFIRMADA', 'RECHAZADA', 'ANULADA')),
  importe_obligacion NUMERIC(18,2) NOT NULL DEFAULT 0 CHECK (importe_obligacion >= 0),
  importe_liquidado NUMERIC(18,2) NOT NULL DEFAULT 0 CHECK (importe_liquidado >= 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  ledger_transaction_id UUID UNIQUE REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  confirmada_por_user_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  confirmada_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (repartidor_id, fecha_operativa),
  CHECK (importe_liquidado <= importe_obligacion),
  CHECK ((estado <> 'CONFIRMADA') OR (confirmada_por_user_id IS NOT NULL AND confirmada_at IS NOT NULL AND ledger_transaction_id IS NOT NULL))
);

CREATE INDEX idx_cash_settlements_courier_fecha
  ON public.cash_settlements (repartidor_id, fecha_operativa DESC);
CREATE INDEX idx_cash_settlements_estado_fecha
  ON public.cash_settlements (estado, fecha_operativa DESC);

CREATE TABLE public.cash_settlement_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cash_settlement_id UUID NOT NULL REFERENCES public.cash_settlements(id) ON DELETE RESTRICT,
  cash_collection_id UUID NOT NULL REFERENCES public.cash_collections(id) ON DELETE RESTRICT,
  comision_trovia NUMERIC(18,2) NOT NULL CHECK (comision_trovia >= 0),
  tarifa_servicio NUMERIC(18,2) NOT NULL CHECK (tarifa_servicio >= 0),
  importe_obligacion NUMERIC(18,2) NOT NULL CHECK (importe_obligacion >= 0),
  importe_aplicado NUMERIC(18,2) NOT NULL CHECK (importe_aplicado >= 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cash_settlement_id, cash_collection_id),
  CHECK (importe_obligacion = comision_trovia + tarifa_servicio),
  CHECK (importe_aplicado <= importe_obligacion)
);

CREATE INDEX idx_cash_settlement_details_collection ON public.cash_settlement_details (cash_collection_id);

CREATE TABLE public.shop_settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comercio_id UUID NOT NULL REFERENCES public.comercios(id) ON DELETE RESTRICT,
  estado VARCHAR(32) NOT NULL DEFAULT 'BORRADOR'
    CHECK (estado IN ('BORRADOR', 'PENDIENTE_AUTORIZACION', 'AUTORIZADA', 'RECHAZADA', 'PAGADA', 'ANULADA')),
  importe NUMERIC(18,2) NOT NULL CHECK (importe > 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  solicitada_por_user_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  autorizada_por_user_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  autorizada_at TIMESTAMPTZ,
  pagada_at TIMESTAMPTZ,
  referencia_pago TEXT,
  ledger_transaction_id UUID UNIQUE REFERENCES public.ledger_transactions(id) ON DELETE RESTRICT,
  clave_idempotencia VARCHAR(128) NOT NULL UNIQUE
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id, comercio_id),
  CHECK ((estado NOT IN ('AUTORIZADA', 'PAGADA')) OR (autorizada_por_user_id IS NOT NULL AND autorizada_at IS NOT NULL)),
  CHECK ((estado <> 'PAGADA') OR (pagada_at IS NOT NULL AND ledger_transaction_id IS NOT NULL))
);

CREATE INDEX idx_shop_settlements_comercio_estado_fecha
  ON public.shop_settlements (comercio_id, estado, created_at DESC);
CREATE INDEX idx_shop_settlements_pending
  ON public.shop_settlements (created_at) WHERE estado = 'PENDIENTE_AUTORIZACION';

CREATE TABLE public.shop_settlement_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_settlement_id UUID NOT NULL REFERENCES public.shop_settlements(id) ON DELETE RESTRICT,
  comercio_id UUID NOT NULL,
  payment_allocation_id UUID NOT NULL,
  importe NUMERIC(18,2) NOT NULL CHECK (importe > 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (shop_settlement_id, payment_allocation_id),
  CONSTRAINT fk_shop_settlement_detail_scope
    FOREIGN KEY (shop_settlement_id, comercio_id)
    REFERENCES public.shop_settlements(id, comercio_id) ON DELETE RESTRICT,
  CONSTRAINT fk_shop_settlement_allocation_scope
    FOREIGN KEY (payment_allocation_id, comercio_id)
    REFERENCES public.payment_allocations(id, comercio_id) ON DELETE RESTRICT
);

CREATE INDEX idx_shop_settlement_details_allocation
  ON public.shop_settlement_details (payment_allocation_id);

COMMIT;
