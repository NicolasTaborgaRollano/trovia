BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.pedidos
    WHERE clave_idempotencia IS NOT NULL
  ) THEN
    RAISE EXCEPTION
      'Reversión detenida: hay pedidos que ya usan claves de idempotencia; conserve la columna y el índice.';
  END IF;
END
$$;

DROP INDEX public.uq_pedidos_usuario_clave_idempotencia;
ALTER TABLE public.pedidos
  DROP CONSTRAINT chk_pedidos_clave_idempotencia_formato,
  DROP COLUMN clave_idempotencia;

COMMIT;
