BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.ledger_entries)
     OR EXISTS (SELECT 1 FROM public.ledger_transactions)
     OR EXISTS (SELECT 1 FROM public.financial_accounts)
     OR EXISTS (SELECT 1 FROM public.financial_fee_rules) THEN
    RAISE EXCEPTION 'Rollback detenido: hay reglas, cuentas o movimientos financieros.';
  END IF;
END $$;

DROP TRIGGER trg_ledger_entry_balanced ON public.ledger_entries;
DROP TRIGGER trg_ledger_tx_balanced ON public.ledger_transactions;
DROP TRIGGER trg_ledger_entries_immutable ON public.ledger_entries;
DROP TRIGGER trg_ledger_transactions_immutable ON public.ledger_transactions;
DROP FUNCTION public.assert_ledger_transaction_balanced();
DROP FUNCTION public.reject_ledger_mutation();
DROP TABLE public.ledger_entries;
DROP TABLE public.ledger_transactions;
DROP INDEX public.uq_financial_account_single_efectivo;
DROP INDEX public.uq_financial_account_single_trovia;
DROP INDEX public.uq_financial_account_proveedor;
DROP INDEX public.uq_financial_account_repartidor;
DROP INDEX public.uq_financial_account_comercio;
DROP TABLE public.financial_accounts;
DROP INDEX public.idx_financial_fee_rules_lookup;
DROP TABLE public.financial_fee_rules;

COMMIT;
