BEGIN;

CREATE TABLE public.viajes_entrega (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  repartidor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  estado VARCHAR(24) NOT NULL DEFAULT 'ASIGNADO'
    CHECK (estado IN ('ASIGNADO', 'EN_CURSO', 'COMPLETADO', 'CANCELADO')),
  iniciado_at TIMESTAMPTZ,
  completado_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (completado_at IS NULL OR iniciado_at IS NOT NULL)
);

CREATE INDEX idx_viajes_repartidor_estado_fecha
  ON public.viajes_entrega (repartidor_id, estado, created_at DESC);

ALTER TABLE public.entregas
  ADD COLUMN viaje_entrega_id UUID,
  ADD COLUMN estado VARCHAR(24),
  ADD CONSTRAINT fk_entregas_viaje
    FOREIGN KEY (viaje_entrega_id) REFERENCES public.viajes_entrega(id) ON DELETE RESTRICT,
  ADD CONSTRAINT chk_entregas_estado
    CHECK (estado IS NULL OR estado IN ('PENDIENTE', 'ASIGNADA', 'EN_RECOJO', 'EN_CAMINO', 'ENTREGADA', 'INCIDENCIA', 'CANCELADA'));

CREATE INDEX idx_entregas_viaje ON public.entregas (viaje_entrega_id) WHERE viaje_entrega_id IS NOT NULL;
CREATE INDEX idx_entregas_estado ON public.entregas (estado) WHERE estado IS NOT NULL;

COMMIT;
