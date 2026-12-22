import {
  useState,
} from "react";

import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  FilterHeader,
} from "@/features/filtros/components/FilterHeader";

import {
  FilterSelectionSection,
} from "@/features/filtros/components/FilterSelectionSection";

import {
  FilterPickerModal,
} from "@/features/filtros/components/FilterPickerModal";

import {
  GenderFilterSection,
} from "@/features/filtros/components/GenderFilterSection";

import {
  SizeFilterSection,
} from "@/features/filtros/components/SizeFilterSection";

import {
  ColorFilterSection,
} from "@/features/filtros/components/ColorFilterSection";

import {
  PriceFilterSection,
} from "@/features/filtros/components/PriceFilterSection";

import {
  OfferFilterSection,
} from "@/features/filtros/components/OfferFilterSection";

import {
  OrderFilterSection,
} from "@/features/filtros/components/OrderFilterSection";

import {
  FilterActions,
} from "@/features/filtros/components/FilterActions";

import {
  useFiltros,
} from "@/features/filtros/hooks/useFiltros";

import type {
  FilterOption,
  ProductosFilterParams,
} from "@/features/filtros/types";

type FiltrosRouteParams = {
  contexto_comercio_id?: string;
  contexto_categoria?: string;
  categoria?: string;
  comercio_id?: string;
  precio_min?: string;
  precio_max?: string;
  ofertas?: string;
  orden?: string;
};

/*
 * =====================================================
 * TIPOS
 * =====================================================
 */

type ActivePicker =
  | "categoria"
  | "tienda"
  | null;

/*
 * =====================================================
 * PANTALLA
 * =====================================================
 */

export default function FiltrosScreen() {
  const insets = useSafeAreaInsets();
  const routeParams =
    useLocalSearchParams<FiltrosRouteParams>();

  const contextoComercioId =
    routeParams.contexto_comercio_id?.trim() ?? "";

  const contextoCategoria =
    routeParams.contexto_categoria?.trim() ?? "";

  const isStoreCategoryContext =
    Boolean(contextoComercioId && contextoCategoria);

  const initialFilterParams: ProductosFilterParams = {
    categoria:
      routeParams.categoria ||
      undefined,
    comercio_id:
      routeParams.comercio_id ||
      undefined,
    precio_min:
      routeParams.precio_min ||
      undefined,
    precio_max:
      routeParams.precio_max ||
      undefined,
    ofertas:
      routeParams.ofertas ||
      undefined,
    orden:
      routeParams.orden ||
      undefined,
  };

  /*
   * ===================================================
   * HOOK ORIGINAL
   * ===================================================
   */

  const {
    categorias,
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
  } = useFiltros(initialFilterParams);

  /*
   * ===================================================
   * MODAL ACTIVO
   * ===================================================
   */

  const [
    activePicker,
    setActivePicker,
  ] = useState<ActivePicker>(
    null
  );

  /*
   * ===================================================
   * OPCIONES DE CATEGORÍAS
   * ===================================================
   *
   * Provienen de la API.
   * ===================================================
   */

  const categoryOptions: FilterOption[] =
    categorias.map(
      (categoria) => ({
        id: categoria.nombre,

        label: categoria.nombre,
      })
    );

  /*
   * ===================================================
   * OPCIONES DE TIENDAS
   * ===================================================
   *
   * Provienen de la API.
   * ===================================================
   */

  const storeOptions: FilterOption[] =
    comercios.map(
      (comercio) => ({
        id: comercio.id,

        label: comercio.nombre,
      })
    );

  /*
   * ===================================================
   * CATEGORÍA SELECCIONADA
   * ===================================================
   */

  const selectedCategory =
    categoryOptions.find(
      (option) =>
        option.id ===
        categoriaSeleccionada
    );

  /*
   * ===================================================
   * TIENDA SELECCIONADA
   * ===================================================
   */

  const selectedStore =
    storeOptions.find(
      (option) =>
        option.id ===
        comercioSeleccionado
    );

  /*
   * ===================================================
   * CONFIGURACIÓN DEL MODAL
   * ===================================================
   */

  const isCategoryPicker =
    activePicker === "categoria";

  const pickerItems =
    isCategoryPicker
      ? categoryOptions
      : storeOptions;

  const pickerSelectedId =
    isCategoryPicker
      ? categoriaSeleccionada
      : comercioSeleccionado;

  const pickerLoading =
    isCategoryPicker
      ? loadingCategorias
      : loadingComercios;

  /*
   * ===================================================
   * VOLVER
   * ===================================================
   */

  function handleGoBack() {
    if (
      router.canGoBack()
    ) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  /*
   * ===================================================
   * APLICAR FILTROS
   * ===================================================
   *
   * Mantiene la validación del hook.
   * ===================================================
   */

  function handleApplyFilters() {
    const params =
      buildParams();

    if (
      !params
    ) {
      return;
    }

    if (isStoreCategoryContext) {
      router.dismissTo({
        pathname:
          "/comercio/categoria/[categoria]",

        params: {
          id: contextoComercioId,
          categoria: contextoCategoria,
          categoria_filtro: params.categoria ?? "",
          comercio_id: params.comercio_id ?? "",
          precio_min: params.precio_min ?? "",
          precio_max: params.precio_max ?? "",
          ofertas: params.ofertas ?? "false",
          orden: params.orden ?? "relevancia",
        },
      });

      return;
    }

    router.push({
      pathname:
        "/productos",

      params,
    });
  }

  /*
   * ===================================================
   * ABRIR MODAL
   * ===================================================
   */

  function openCategoryPicker() {
    setActivePicker(
      "categoria"
    );
  }

  function openStorePicker() {
    setActivePicker(
      "tienda"
    );
  }

  /*
   * ===================================================
   * CERRAR MODAL
   * ===================================================
   */

  function closePicker() {
    setActivePicker(
      null
    );
  }

  /*
   * ===================================================
   * SELECCIONAR OPCIÓN
   * ===================================================
   *
   * El modal evita seleccionar otra vez una opción
   * que ya está activa.
   * ===================================================
   */

  function handlePickerSelect(
    id: string
  ) {
    if (
      activePicker === "categoria"
    ) {
      if (
        id !== categoriaSeleccionada
      ) {
        handleCategoriaPress(
          id
        );
      }

      return;
    }

    if (
      activePicker === "tienda"
    ) {
      if (
        id !== comercioSeleccionado
      ) {
        handleComercioPress(
          id
        );
      }
    }
  }

  /*
   * ===================================================
   * QUITAR SELECCIÓN DEL MODAL
   * ===================================================
   *
   * El hook actual utiliza alternancia:
   *
   * Pulsar el ID seleccionado vuelve a null.
   *
   * No limpiamos los demás filtros.
   * ===================================================
   */

  function handlePickerClear() {
    if (
      activePicker === "categoria" &&
      categoriaSeleccionada
    ) {
      handleCategoriaPress(
        categoriaSeleccionada
      );

      return;
    }

    if (
      activePicker === "tienda" &&
      comercioSeleccionado
    ) {
      handleComercioPress(
        comercioSeleccionado
      );
    }
  }

  /*
   * ===================================================
   * UI
   * ===================================================
   */

  return (
    <Screen>
      <View
        style={
          styles.screen
        }
      >
        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <View
          style={
            styles.headerContainer
          }
        >
          <FilterHeader
            onBack={
              handleGoBack
            }
            onClear={
              clearFilters
            }
          />
        </View>

        {/*
         * ===============================================
         * CONTENIDO DESPLAZABLE
         * ===============================================
         */}

        <ScrollView
          style={
            styles.scroll
          }
          showsVerticalScrollIndicator={
            false
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={
            styles.scrollContent
          }
        >
          {/*
           * =============================================
           * CATEGORÍA
           * =============================================
           */}

          <FilterSelectionSection
            type="categoria"
            title="Categoría"
            selectedLabel={
              selectedCategory?.label ??
              null
            }
            placeholder="Todas las categorías"
            loading={
              loadingCategorias
            }
            onPress={
              openCategoryPicker
            }
          />

          {/*
           * =============================================
           * GÉNERO
           * =============================================
           *
           * Visual, pendiente de integración.
           * =============================================
           */}

          <GenderFilterSection />

          {/*
           * =============================================
           * TALLA
           * =============================================
           *
           * Visual, pendiente de integración.
           * =============================================
           */}

          <SizeFilterSection />

          {/*
           * =============================================
           * COLOR
           * =============================================
           *
           * Visual, pendiente de integración.
           * =============================================
           */}

          <ColorFilterSection />

          {/*
           * =============================================
           * TIENDA
           * =============================================
           */}

          <FilterSelectionSection
            type="tienda"
            title="Tienda"
            selectedLabel={
              selectedStore?.label ??
              null
            }
            placeholder="Todas las tiendas"
            loading={
              loadingComercios
            }
            onPress={
              openStorePicker
            }
          />

          {/*
           * =============================================
           * PRECIO
           * =============================================
           */}

          <PriceFilterSection
            minValue={
              precioMin
            }
            maxValue={
              precioMax
            }
            onMinChange={
              handlePrecioMinChange
            }
            onMaxChange={
              handlePrecioMaxChange
            }
          />

          {/*
           * =============================================
           * OFERTAS
           * =============================================
           */}

          <OfferFilterSection
            selected={
              soloOfertas
            }
            onToggle={
              toggleSoloOfertas
            }
          />

          {/*
           * =============================================
           * ORDENAMIENTO
           * =============================================
           */}

          <OrderFilterSection
            selected={
              orden
            }
            onSelect={
              handleOrdenChange
            }
          />

          {/*
           * =============================================
           * ERRORES DEL HOOK
           * =============================================
           */}

          {error ? (
            <View
              style={
                styles.errorBox
              }
            >
              <AppText
                style={
                  styles.errorText
                }
              >
                {error}
              </AppText>
            </View>
          ) : null}
        </ScrollView>

        {/*
         * ===============================================
         * ACCIONES FIJAS
         * ===============================================
         *
         * Fuera del ScrollView para mantener
         * los botones visibles.
         * ===============================================
         */}

        <View
          style={[
            styles.footer,

            {
              paddingBottom:
                Math.max(
                  insets.bottom,
                  12
                ),
            },
          ]}
        >
          <FilterActions
            onClear={
              clearFilters
            }
            onApply={
              handleApplyFilters
            }
          />
        </View>
      </View>

      {/*
       * ===============================================
       * MODAL REUTILIZABLE
       * ===============================================
       *
       * Categoría y Tienda utilizan el mismo modal.
       * ===============================================
       */}

      <FilterPickerModal
        visible={
          activePicker !== null
        }
        title={
          isCategoryPicker
            ? "Categorías"
            : "Tiendas"
        }
        items={
          pickerItems
        }
        selectedId={
          pickerSelectedId
        }
        loading={
          pickerLoading
        }
        allLabel={
          isCategoryPicker
            ? "Todas las categorías"
            : "Todas las tiendas"
        }
        onSelect={
          handlePickerSelect
        }
        onClear={
          handlePickerClear
        }
        onClose={
          closePicker
        }
      />
    </Screen>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 *
 * Aquí solamente organizamos la pantalla.
 *
 * Cada componente mantiene sus propios estilos.
 * =====================================================
 */

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * PANTALLA
     * ===================================================
     */

    screen: {
      flex: 1,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    headerContainer: {
      paddingHorizontal:
        20,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * SCROLL
     * ===================================================
     */

    scroll: {
      flex: 1,
    },

    scrollContent: {
      paddingHorizontal:
        20,

      paddingTop:
        10,

      paddingBottom:
        24,
    },

    /*
     * ===================================================
     * FOOTER
     * ===================================================
     */

    footer: {
      backgroundColor:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * ERROR
     * ===================================================
     */

    errorBox: {
      marginBottom:
        18,

      paddingHorizontal:
        14,

      paddingVertical:
        11,

      borderRadius:
        12,

      backgroundColor:
        "#FEF2F2",

      borderWidth:
        1,

      borderColor:
        "#FECACA",
    },

    errorText: {
      fontSize:
        12,

      color:
        Theme.colors.error,
    },
  });
