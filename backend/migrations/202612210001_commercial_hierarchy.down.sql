BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.marca_usuarios)
     OR EXISTS (SELECT 1 FROM public.comercio_usuarios)
     OR EXISTS (SELECT 1 FROM public.marcas)
     OR EXISTS (SELECT 1 FROM public.comercios WHERE marca_id IS NOT NULL OR estado_aprobacion IS NOT NULL) THEN
    RAISE EXCEPTION 'Rollback detenido: la jerarquía comercial contiene datos; exporte/reconcilie primero.';
  END IF;
END $$;

DROP TABLE public.comercio_usuarios;
DROP TABLE public.marca_usuarios;
DROP INDEX public.idx_comercios_estado_aprobacion;
DROP INDEX public.idx_comercios_marca;
ALTER TABLE public.comercios
  DROP CONSTRAINT chk_comercios_aprobada_at,
  DROP CONSTRAINT chk_comercios_estado_aprobacion,
  DROP CONSTRAINT fk_comercios_aprobada_por,
  DROP CONSTRAINT fk_comercios_marca,
  DROP COLUMN aprobada_at,
  DROP COLUMN enviada_revision_at,
  DROP COLUMN aprobada_por_user_id,
  DROP COLUMN estado_aprobacion,
  DROP COLUMN marca_id;
DROP TABLE public.marcas;

COMMIT;
