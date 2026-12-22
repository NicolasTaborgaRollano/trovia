BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'pedidos'
      AND column_name = 'clave_idempotencia'
  ) THEN
    RAISE EXCEPTION
      'Reversión detenida: revierta primero la migración 202611060002_pedido_idempotency.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.producto_resenas) THEN
    RAISE EXCEPTION
      'Reversión detenida: producto_resenas contiene datos; archívelos antes de revertir.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.producto_caracteristicas) THEN
    RAISE EXCEPTION
      'Reversión detenida: producto_caracteristicas contiene datos; archívelos antes de revertir.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.productos WHERE stock <> 0) THEN
    RAISE EXCEPTION
      'Reversión detenida: hay existencias distintas de cero; exporte y concilie el inventario antes de revertir.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.pedidos
    WHERE inventario_descontado = TRUE
  ) THEN
    RAISE EXCEPTION
      'Reversión detenida: hay pedidos que registran descuentos activos de inventario.';
  END IF;
END
$$;

DROP TABLE public.producto_caracteristicas;
DROP TABLE public.producto_resenas;

ALTER TABLE public.pedidos
  DROP COLUMN inventario_descontado;

ALTER TABLE public.productos
  DROP CONSTRAINT chk_productos_stock_no_negativo,
  DROP COLUMN stock;

COMMIT;
