BEGIN;

CREATE TABLE public.compras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  clave_idempotencia TEXT NOT NULL
    CHECK (char_length(clave_idempotencia) BETWEEN 16 AND 128
      AND clave_idempotencia ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'),
  estado VARCHAR(32) NOT NULL DEFAULT 'PENDIENTE'
    CHECK (estado IN ('PENDIENTE', 'CONFIRMADA', 'PARCIALMENTE_CANCELADA', 'CANCELADA', 'COMPLETADA')),
  subtotal_productos NUMERIC(18,2) NOT NULL CHECK (subtotal_productos >= 0),
  total_delivery NUMERIC(18,2) NOT NULL CHECK (total_delivery >= 0),
  tarifa_servicio NUMERIC(18,2) NOT NULL CHECK (tarifa_servicio >= 0),
  tarifa_proveedor NUMERIC(18,2) NOT NULL CHECK (tarifa_proveedor >= 0),
  total_cliente NUMERIC(18,2) NOT NULL CHECK (total_cliente >= 0),
  moneda CHAR(3) NOT NULL DEFAULT 'BOB' CHECK (moneda = 'BOB'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, clave_idempotencia),
  CHECK (total_cliente = subtotal_productos + total_delivery + tarifa_servicio + tarifa_proveedor)
);

CREATE INDEX idx_compras_usuario_fecha ON public.compras (usuario_id, created_at DESC);
CREATE INDEX idx_compras_estado_fecha ON public.compras (estado, created_at DESC);

ALTER TABLE public.pedidos
  ADD COLUMN compra_id UUID,
  ADD COLUMN comercio_id UUID,
  ADD COLUMN tarifa_delivery NUMERIC(18,2),
  ADD CONSTRAINT fk_pedidos_compra
    FOREIGN KEY (compra_id) REFERENCES public.compras(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_pedidos_comercio
    FOREIGN KEY (comercio_id) REFERENCES public.comercios(id) ON DELETE RESTRICT,
  ADD CONSTRAINT chk_pedidos_tarifa_delivery
    CHECK (tarifa_delivery IS NULL OR tarifa_delivery >= 0),
  ADD CONSTRAINT uq_pedidos_id_compra UNIQUE (id, compra_id),
  ADD CONSTRAINT uq_pedidos_id_comercio UNIQUE (id, comercio_id),
  ADD CONSTRAINT uq_pedidos_id_compra_comercio UNIQUE (id, compra_id, comercio_id);

-- Snapshot values are populated only for new checkout rows. Historical
-- product/shop names cannot safely be reconstructed from mutable catalog rows.
ALTER TABLE public.pedido_detalles
  ADD COLUMN producto_nombre_snapshot TEXT,
  ADD COLUMN comercio_nombre_snapshot TEXT;

CREATE INDEX idx_pedidos_compra ON public.pedidos (compra_id) WHERE compra_id IS NOT NULL;
CREATE INDEX idx_pedidos_comercio_estado ON public.pedidos (comercio_id, estado) WHERE comercio_id IS NOT NULL;
CREATE UNIQUE INDEX uq_pedidos_compra_comercio
  ON public.pedidos (compra_id, comercio_id)
  WHERE compra_id IS NOT NULL AND comercio_id IS NOT NULL;

COMMIT;
