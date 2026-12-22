BEGIN;

ALTER TABLE public.productos
  ADD COLUMN stock INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT chk_productos_stock_no_negativo
    CHECK (stock >= 0);

-- Marca si el pedido llegó a descontar stock. Los pedidos existentes
-- quedan en FALSE y nunca provocarán una restitución accidental.
ALTER TABLE public.pedidos
  ADD COLUMN inventario_descontado BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE public.producto_resenas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES public.productos(id),
  usuario_id UUID NOT NULL REFERENCES public.users(id),
  puntuacion SMALLINT NOT NULL
    CHECK (puntuacion BETWEEN 1 AND 5),
  comentario TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_producto_resenas_usuario
    UNIQUE (producto_id, usuario_id)
);

CREATE TABLE public.producto_caracteristicas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES public.productos(id),
  nombre TEXT NOT NULL CHECK (btrim(nombre) <> ''),
  valor TEXT,
  orden INTEGER NOT NULL DEFAULT 0 CHECK (orden >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_producto_caracteristicas_producto_orden
  ON public.producto_caracteristicas (producto_id, orden, created_at, id);

COMMIT;
