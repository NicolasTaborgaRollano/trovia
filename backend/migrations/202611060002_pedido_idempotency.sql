BEGIN;

ALTER TABLE public.pedidos
  ADD COLUMN clave_idempotencia TEXT,
  ADD CONSTRAINT chk_pedidos_clave_idempotencia_formato
    CHECK (
      clave_idempotencia IS NULL
      OR (
        char_length(clave_idempotencia) BETWEEN 16 AND 128
        AND clave_idempotencia ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'
      )
    );

-- Las filas históricas conservan NULL. Los pedidos creados por el checkout
-- nuevo quedan protegidos por usuario y clave, sin limitar nuevas compras.
CREATE UNIQUE INDEX uq_pedidos_usuario_clave_idempotencia
  ON public.pedidos (usuario_id, clave_idempotencia)
  WHERE clave_idempotencia IS NOT NULL;

COMMIT;
