import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  categoriaService,
  Categoria,
} from "@/features/home/services/categoria.services";

import {
  comercioService,
  Comercio,
} from "@/features/home/services/comercio.services";

import {
  Orden,
  ProductosFilterParams,
} from "../types";

/*
 * =====================================================
 * ORDEN EXACTO DE CATEGORÍAS
 * =====================================================
 */

const CATEGORY_ORDER = [
  "ofertas",
  "poleras",
  "camisas",

  "blusas",
  "tops",
  "vestidos",

  "pantalones",
  "shorts",
  "faldas",

  "chamarras",
  "hoodies",
  "blazers",

  "conjuntos",
  "trajes",
  "ninos",

  "zapatos",
  "zapatillas",
  "mocasines",

  "sandalias",
  "botas",
  "tacos",

  "accesorios",
  "carteras",
  "mochilas",

  "anillos",
  "cadenas",
  "aros",

  "manillas",
  "relojes",
  "gafas",

  "maquillaje",
  "perfumes",
  "cuidado personal",

  "ropa interior",
  "trajes de bano",
  "ropa deportiva",
];

/*
 * =====================================================
 * NORMALIZAR
 * =====================================================
 */

function normalizeCategory(
  value: string
) {
  return value
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .trim()
    .toLowerCase();
}

/*
 * =====================================================
 * HOOK
 * =====================================================
 */

export function useFiltros(
  initialParams?: ProductosFilterParams
) {
  /*
   * ===================================================
   * DATOS
   * ===================================================
   */

  const [
    categorias,
    setCategorias,
  ] = useState<
    Categoria[]
  >([]);

  const [
    comercios,
    setComercios,
  ] = useState<
    Comercio[]
  >([]);

  /*
   * ===================================================
   * LOADING
   * ===================================================
   */

  const [
    loadingCategorias,
    setLoadingCategorias,
  ] = useState(
    true
  );

  const [
    loadingComercios,
    setLoadingComercios,
  ] = useState(
    true
  );

  /*
   * ===================================================
   * FILTROS
   * ===================================================
   */

  const [
    categoriaSeleccionada,
    setCategoriaSeleccionada,
  ] = useState<
    string | null
  >(
    initialParams?.categoria?.trim() ||
      null
  );

  const [
    comercioSeleccionado,
    setComercioSeleccionado,
  ] = useState<
    string | null
  >(
    initialParams?.comercio_id?.trim() ||
      null
  );

  const [
    precioMin,
    setPrecioMin,
  ] = useState(
    initialParams?.precio_min ??
      ""
  );

  const [
    precioMax,
    setPrecioMax,
  ] = useState(
    initialParams?.precio_max ??
      ""
  );

  const [
    soloOfertas,
    setSoloOfertas,
  ] = useState(
    initialParams?.ofertas ===
      "true"
  );

  const [
    orden,
    setOrden,
  ] = useState<Orden>(
    initialParams?.orden === "precio_asc"
      ? "precio_asc"
      : initialParams?.orden === "precio_desc"
        ? "precio_desc"
        : "relevancia"
  );

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(
    null
  );

  /*
   * ===================================================
   * CARGAR CATEGORÍAS
   * ===================================================
   */

  useEffect(() => {
    let mounted =
      true;

    async function loadCategorias() {
      try {
        setLoadingCategorias(
          true
        );

        const response =
          await categoriaService.getCategorias();

        if (
          !mounted
        ) {
          return;
        }

        if (
          response.success
        ) {
          const activas =
            (
              response.categorias ??
              []
            ).filter(
              (
                categoria
              ) =>
                categoria.activo
            );

          setCategorias(
            activas
          );
        }
      } catch (error) {
        console.error(
          "Error cargando categorías:",
          error
        );
      } finally {
        if (
          mounted
        ) {
          setLoadingCategorias(
            false
          );
        }
      }
    }

    loadCategorias();

    return () => {
      mounted =
        false;
    };
  }, []);

  /*
   * ===================================================
   * CARGAR COMERCIOS
   * ===================================================
   */

  useEffect(() => {
    let mounted =
      true;

    async function loadComercios() {
      try {
        setLoadingComercios(
          true
        );

        const response =
          await comercioService.getComercios();

        if (
          !mounted
        ) {
          return;
        }

        if (
          response.success
        ) {
          const activos =
            (
              response.comercios ??
              []
            ).filter(
              (
                comercio
              ) =>
                comercio.activo !==
                false
            );

          setComercios(
            activos
          );
        }
      } catch (error) {
        console.error(
          "Error cargando comercios:",
          error
        );
      } finally {
        if (
          mounted
        ) {
          setLoadingComercios(
            false
          );
        }
      }
    }

    loadComercios();

    return () => {
      mounted =
        false;
    };
  }, []);

  /*
   * ===================================================
   * ORDENAR CATEGORÍAS
   * ===================================================
   */

  const categoriasOrdenadas =
    useMemo(
      () => {
        return [
          ...categorias,
        ].sort(
          (
            categoriaA,
            categoriaB
          ) => {
            const keyA =
              normalizeCategory(
                categoriaA.nombre
              );

            const keyB =
              normalizeCategory(
                categoriaB.nombre
              );

            const indexA =
              CATEGORY_ORDER.indexOf(
                keyA
              );

            const indexB =
              CATEGORY_ORDER.indexOf(
                keyB
              );

            const orderA =
              indexA === -1
                ? 999
                : indexA;

            const orderB =
              indexB === -1
                ? 999
                : indexB;

            return (
              orderA -
              orderB
            );
          }
        );
      },
      [
        categorias,
      ]
    );

  /*
   * ===================================================
   * CATEGORÍA
   * ===================================================
   */

  function handleCategoriaPress(
    categoria: string
  ) {
    setCategoriaSeleccionada(
      (
        actual
      ) =>
        actual ===
        categoria
          ? null
          : categoria
    );

    setError(
      null
    );
  }

  /*
   * ===================================================
   * COMERCIO
   * ===================================================
   */

  function handleComercioPress(
    comercioId: string
  ) {
    setComercioSeleccionado(
      (
        actual
      ) =>
        actual ===
        comercioId
          ? null
          : comercioId
    );

    setError(
      null
    );
  }

  /*
   * ===================================================
   * PRECIOS
   * ===================================================
   */

  function handlePrecioMinChange(
    value: string
  ) {
    setPrecioMin(
      value
    );

    setError(
      null
    );
  }

  function handlePrecioMaxChange(
    value: string
  ) {
    setPrecioMax(
      value
    );

    setError(
      null
    );
  }

  /*
   * ===================================================
   * OFERTAS
   * ===================================================
   */

  function toggleSoloOfertas() {
    setSoloOfertas(
      (
        actual
      ) =>
        !actual
    );

    setError(
      null
    );
  }

  /*
   * ===================================================
   * ORDEN
   * ===================================================
   */

  function handleOrdenChange(
    nuevoOrden: Orden
  ) {
    setOrden(
      nuevoOrden
    );

    setError(
      null
    );
  }

  /*
   * ===================================================
   * LIMPIAR
   * ===================================================
   */

  function clearFilters() {
    setCategoriaSeleccionada(
      null
    );

    setComercioSeleccionado(
      null
    );

    setPrecioMin(
      ""
    );

    setPrecioMax(
      ""
    );

    setSoloOfertas(
      false
    );

    setOrden(
      "relevancia"
    );

    setError(
      null
    );
  }

  /*
   * ===================================================
   * CONSTRUIR FILTROS
   * ===================================================
   */

  function buildParams():
    | ProductosFilterParams
    | null {
    const min =
      precioMin.trim()
        ? Number(
            precioMin.replace(
              ",",
              "."
            )
          )
        : null;

    const max =
      precioMax.trim()
        ? Number(
            precioMax.replace(
              ",",
              "."
            )
          )
        : null;

    /*
     * PRECIO MÍNIMO
     */

    if (
      min !== null &&
      (
        Number.isNaN(
          min
        ) ||
        min < 0
      )
    ) {
      setError(
        "El precio mínimo no es válido."
      );

      return null;
    }

    /*
     * PRECIO MÁXIMO
     */

    if (
      max !== null &&
      (
        Number.isNaN(
          max
        ) ||
        max < 0
      )
    ) {
      setError(
        "El precio máximo no es válido."
      );

      return null;
    }

    /*
     * MIN > MAX
     */

    if (
      min !== null &&
      max !== null &&
      min > max
    ) {
      setError(
        "El precio mínimo no puede ser mayor que el máximo."
      );

      return null;
    }

    setError(
      null
    );

    return {
      categoria:
        categoriaSeleccionada ??
        undefined,

      comercio_id:
        comercioSeleccionado ??
        undefined,

      precio_min:
        min !== null
          ? String(
              min
            )
          : undefined,

      precio_max:
        max !== null
          ? String(
              max
            )
          : undefined,

      ofertas:
        soloOfertas
          ? "true"
          : undefined,

      orden:
        orden !==
        "relevancia"
          ? orden
          : undefined,
    };
  }

  return {
    categorias:
      categoriasOrdenadas,

    comercios,

    loadingCategorias,

    loadingComercios,

    categoriaSeleccionada,

    comercioSeleccionado,

    precioMin,

    precioMax,

    soloOfertas,

    orden,

    error,

    handleCategoriaPress,

    handleComercioPress,

    handlePrecioMinChange,

    handlePrecioMaxChange,

    toggleSoloOfertas,

    handleOrdenChange,

    clearFilters,

    buildParams,
  };
}
