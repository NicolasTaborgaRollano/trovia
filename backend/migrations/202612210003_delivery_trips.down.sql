BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.viajes_entrega)
     OR EXISTS (SELECT 1 FROM public.entregas WHERE viaje_entrega_id IS NOT NULL OR estado IS NOT NULL) THEN
    RAISE EXCEPTION 'Rollback detenido: hay viajes o datos nuevos de entrega.';
  END IF;
END $$;

DROP INDEX public.idx_entregas_estado;
DROP INDEX public.idx_entregas_viaje;
ALTER TABLE public.entregas
  DROP CONSTRAINT chk_entregas_estado,
  DROP CONSTRAINT fk_entregas_viaje,
  DROP COLUMN estado,
  DROP COLUMN viaje_entrega_id;
DROP INDEX public.idx_viajes_repartidor_estado_fecha;
DROP TABLE public.viajes_entrega;

COMMIT;
