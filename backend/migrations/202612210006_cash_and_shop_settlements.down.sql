BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.shop_settlement_details)
     OR EXISTS (SELECT 1 FROM public.shop_settlements)
     OR EXISTS (SELECT 1 FROM public.cash_settlement_details)
     OR EXISTS (SELECT 1 FROM public.cash_settlements)
     OR EXISTS (SELECT 1 FROM public.cash_collections)
     OR EXISTS (SELECT 1 FROM public.delivery_cash_advances) THEN
    RAISE EXCEPTION 'Rollback detenido: hay adelantos, recaudos o liquidaciones registrados.';
  END IF;
END $$;

DROP INDEX public.idx_shop_settlement_details_allocation;
DROP TABLE public.shop_settlement_details;
DROP INDEX public.idx_shop_settlements_pending;
DROP INDEX public.idx_shop_settlements_comercio_estado_fecha;
DROP TABLE public.shop_settlements;
DROP INDEX public.idx_cash_settlement_details_collection;
DROP TABLE public.cash_settlement_details;
DROP INDEX public.idx_cash_settlements_estado_fecha;
DROP INDEX public.idx_cash_settlements_courier_fecha;
DROP TABLE public.cash_settlements;
DROP INDEX public.idx_cash_collections_trip;
DROP INDEX public.idx_cash_collections_courier_fecha;
DROP TABLE public.cash_collections;
DROP INDEX public.idx_delivery_cash_advances_pedido;
DROP INDEX public.idx_delivery_cash_advances_courier_fecha;
DROP TABLE public.delivery_cash_advances;

COMMIT;
