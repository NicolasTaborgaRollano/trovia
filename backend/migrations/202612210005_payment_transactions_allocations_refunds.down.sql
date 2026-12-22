BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.payment_refunds)
     OR EXISTS (SELECT 1 FROM public.payment_allocations)
     OR EXISTS (SELECT 1 FROM public.payment_transactions)
     OR EXISTS (SELECT 1 FROM public.pagos WHERE payment_transaction_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Rollback detenido: hay pagos centralizados, asignaciones o reembolsos.';
  END IF;
END $$;

DROP INDEX public.idx_pagos_payment_transaction;
ALTER TABLE public.pagos
  DROP CONSTRAINT fk_pagos_payment_transaction,
  DROP COLUMN payment_transaction_id;
DROP INDEX public.idx_payment_refunds_allocation_fecha;
DROP INDEX public.uq_payment_refund_provider_reference;
DROP TABLE public.payment_refunds;
DROP TRIGGER trg_payment_allocation_total ON public.payment_allocations;
DROP TRIGGER trg_payment_tx_allocations_total ON public.payment_transactions;
DROP FUNCTION public.assert_payment_allocations_total();
DROP INDEX public.idx_payment_allocations_compra;
DROP INDEX public.idx_payment_allocations_pedido;
DROP TABLE public.payment_allocations;
DROP INDEX public.idx_payment_transactions_estado_fecha;
DROP INDEX public.idx_payment_transactions_compra_fecha;
DROP INDEX public.uq_payment_provider_reference;
DROP TABLE public.payment_transactions;

COMMIT;
