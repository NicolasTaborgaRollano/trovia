BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.pedidos WHERE compra_id IS NOT NULL OR comercio_id IS NOT NULL OR tarifa_delivery IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.compras) THEN
    RAISE EXCEPTION 'Rollback detenido: ya existen compras o pedidos migrados.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.pedido_detalles WHERE producto_nombre_snapshot IS NOT NULL OR comercio_nombre_snapshot IS NOT NULL) THEN
    RAISE EXCEPTION 'Rollback detenido: hay snapshots de catálogo en detalles de pedido.';
  END IF;
END $$;

ALTER TABLE public.pedido_detalles
  DROP COLUMN comercio_nombre_snapshot,
  DROP COLUMN producto_nombre_snapshot;
DROP INDEX public.uq_pedidos_compra_comercio;
DROP INDEX public.idx_pedidos_comercio_estado;
DROP INDEX public.idx_pedidos_compra;
ALTER TABLE public.pedidos
  DROP CONSTRAINT uq_pedidos_id_compra,
  DROP CONSTRAINT uq_pedidos_id_compra_comercio,
  DROP CONSTRAINT uq_pedidos_id_comercio,
  DROP CONSTRAINT chk_pedidos_tarifa_delivery,
  DROP CONSTRAINT fk_pedidos_comercio,
  DROP CONSTRAINT fk_pedidos_compra,
  DROP COLUMN tarifa_delivery,
  DROP COLUMN comercio_id,
  DROP COLUMN compra_id;
DROP INDEX public.idx_compras_estado_fecha;
DROP INDEX public.idx_compras_usuario_fecha;
DROP TABLE public.compras;

COMMIT;
