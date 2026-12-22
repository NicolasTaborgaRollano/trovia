import {
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  ArrowLeft,
  SlidersHorizontal,
} from "lucide-react-native";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  productoService,
  Producto,
} from "@/features/home/services/producto.services";

import { ProductCard } from "@/features/home/components/ProductCard";

type Orden =
  | "relevancia"
  | "precio_asc"
  | "precio_desc";

export default function ProductosScreen() {
  const {
    search,
    categoria,
    comercio_id,
    precio_min,
    precio_max,
    ofertas,
    orden,
  } = useLocalSearchParams<{
    search?: string;
    categoria?: string;
    comercio_id?: string;
    precio_min?: string;
    precio_max?: string;
    ofertas?: string;
    orden?: string;
  }>();

  const [
    productos,
    setProductos,
  ] = useState<Producto[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  const searchValue =
    typeof search === "string"
      ? search.trim()
      : "";

  const categoriaValue =
    typeof categoria === "string"
      ? categoria.trim()
      : "";

  const comercioIdValue =
    typeof comercio_id === "string"
      ? comercio_id.trim()
      : "";

  const precioMinValue =
    typeof precio_min === "string" &&
    precio_min.trim() !== "" &&
    Number.isFinite(
      Number(precio_min)
    )
      ? Number(precio_min)
      : undefined;

  const precioMaxValue =
    typeof precio_max === "string" &&
    precio_max.trim() !== "" &&
    Number.isFinite(
      Number(precio_max)
    )
      ? Number(precio_max)
      : undefined;

  const soloOfertas =
    ofertas === "true";

  const ordenValue:
    | Orden
    | undefined =
    orden === "relevancia" ||
    orden === "precio_asc" ||
    orden === "precio_desc"
      ? orden
      : undefined;

  const hayFiltros =
    Boolean(categoriaValue) ||
    Boolean(comercioIdValue) ||
    precioMinValue !== undefined ||
    precioMaxValue !== undefined ||
    soloOfertas ||
    ordenValue !== undefined;

  const comercioNombre =
    comercioIdValue &&
    productos.length > 0
      ? productos[0].comercio
      : null;

  useEffect(() => {
    async function loadProductos() {
      setLoading(true);
      setError(null);

      try {
        const response =
          await productoService
            .getProductosFiltrados({
              search:
                searchValue ||
                undefined,

              categoria:
                categoriaValue ||
                undefined,

              comercioId:
                comercioIdValue ||
                undefined,

              precioMin:
                precioMinValue,

              precioMax:
                precioMaxValue,

              soloOfertas,

              orden:
                ordenValue,
            });

        if (response.success) {
          setProductos(
            response.productos
          );

          return;
        }

        setError(
          "No se pudieron cargar los productos."
        );
      } catch (error) {
        console.error(
          "Error cargando productos:",
          error
        );

        setError(
          "No se pudieron cargar los productos."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProductos();
  }, [
    searchValue,
    categoriaValue,
    comercioIdValue,
    precioMinValue,
    precioMaxValue,
    soloOfertas,
    ordenValue,
  ]);

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  function handleProductoPress(
    id: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id,
      },
    });
  }

  function handleOpenFilters() {
    router.push("/filtros");
  }

  function getResultText() {
    if (productos.length === 1) {
      return "1 producto";
    }

    return `${productos.length} productos`;
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.container
        }
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={handleGoBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <ArrowLeft
              size={22}
              color={
                Theme.colors.text
              }
            />
          </Pressable>

          <AppText
            style={styles.title}
          >
            {searchValue ||
            hayFiltros
              ? "Resultados"
              : "Productos"}
          </AppText>

          <Pressable
            style={({
              pressed,
            }) => [
              styles.filtersButton,

              pressed &&
                styles.pressed,
            ]}
            onPress={
              handleOpenFilters
            }
            accessibilityRole="button"
            accessibilityLabel="Abrir filtros"
          >
            <SlidersHorizontal
              size={19}
              color={
                Theme.colors.primary
              }
            />
          </Pressable>
        </View>

        {!loading && !error && (
          <View
            style={
              styles.resultsHeader
            }
          >
            <View
              style={
                styles.resultsText
              }
            >
              {Boolean(
                searchValue
              ) && (
                <AppText
                  style={
                    styles.searchText
                  }
                >
                  Resultados para
                  {" "}
                  <AppText
                    weight="bold"
                    style={
                      styles.searchValue
                    }
                  >
                    "{searchValue}"
                  </AppText>
                </AppText>
              )}

              <AppText
                style={
                  styles.resultCount
                }
              >
                {getResultText()}
              </AppText>
            </View>
          </View>
        )}

        {hayFiltros &&
          !loading &&
          !error && (
            <View
              style={
                styles.filtersSection
              }
            >
              <AppText
                style={
                  styles.filtersLabel
                }
              >
                Filtros aplicados
              </AppText>

              <View
                style={
                  styles.chips
                }
              >
                {Boolean(
                  categoriaValue
                ) && (
                  <FilterChip
                    label={
                      categoriaValue
                    }
                  />
                )}

                {Boolean(
                  comercioIdValue
                ) && (
                  <FilterChip
                    label={
                      comercioNombre ??
                      "Tienda"
                    }
                  />
                )}

                {precioMinValue !==
                  undefined && (
                  <FilterChip
                    label={`Desde Bs ${precioMinValue.toFixed(
                      0
                    )}`}
                  />
                )}

                {precioMaxValue !==
                  undefined && (
                  <FilterChip
                    label={`Hasta Bs ${precioMaxValue.toFixed(
                      0
                    )}`}
                  />
                )}

                {soloOfertas && (
                  <FilterChip
                    label="Solo ofertas"
                  />
                )}

                {ordenValue ===
                  "precio_asc" && (
                  <FilterChip
                    label="Menor precio"
                  />
                )}

                {ordenValue ===
                  "precio_desc" && (
                  <FilterChip
                    label="Mayor precio"
                  />
                )}
              </View>
            </View>
          )}

        {loading && (
          <View
            style={styles.center}
          >
            <ActivityIndicator
              size="large"
              color={
                Theme.colors.primary
              }
            />

            <AppText
              style={
                styles.loadingText
              }
            >
              Buscando productos...
            </AppText>
          </View>
        )}

        {!loading &&
          error && (
            <View
              style={styles.center}
            >
              <AppText
                style={
                  styles.errorText
                }
              >
                {error}
              </AppText>
            </View>
          )}

        {!loading &&
          !error &&
          productos.length ===
            0 && (
            <View
              style={styles.center}
            >
              <AppText
                style={
                  styles.emptyTitle
                }
              >
                No encontramos
                productos
              </AppText>

              <AppText
                style={
                  styles.emptyText
                }
              >
                Intenta cambiar la
                búsqueda o los filtros
                aplicados.
              </AppText>
            </View>
          )}

        {!loading &&
          !error &&
          productos.map(
            (producto) => (
              <ProductCard
                key={producto.id}
                name={
                  producto.nombre
                }
                store={
                  producto.comercio
                }
                category={
                  producto.categoria
                }
                image={
                  producto.imagen_url ??
                  ""
                }
                price={
                  producto.precio
                }
                offerPrice={
                  producto.precio_oferta
                }
                onPress={() =>
                  handleProductoPress(
                    producto.id
                  )
                }
              />
            )
          )}
      </ScrollView>
    </Screen>
  );
}

interface FilterChipProps {
  label: string;
}

function FilterChip({
  label,
}: FilterChipProps) {
  return (
    <View style={styles.chip}>
      <AppText
        numberOfLines={1}
        style={styles.chipText}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      padding: 20,
      paddingBottom: 40,
    },

    header: {
      flexDirection: "row",

      alignItems: "center",

      justifyContent:
        "space-between",

      marginBottom: 22,
    },

    backButton: {
      width: 44,
      height: 44,

      borderRadius: 22,

      justifyContent:
        "center",

      alignItems: "center",

      backgroundColor:
        Theme.colors.white,
    },

    title: {
      fontSize: 24,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    filtersButton: {
      width: 44,
      height: 44,

      borderRadius: 22,

      justifyContent:
        "center",

      alignItems: "center",

      backgroundColor:
        Theme.colors.catback,
    },

    pressed: {
      opacity: 0.7,
    },

    resultsHeader: {
      marginBottom: 14,
    },

    resultsText: {
      gap: 3,
    },

    searchText: {
      fontSize: 14,

      color:
        Theme.colors
          .textSecondary,
    },

    searchValue: {
      color:
        Theme.colors.text,
    },

    resultCount: {
      fontSize: 12,

      color:
        Theme.colors.textMuted,
    },

    filtersSection: {
      marginBottom: 20,
    },

    filtersLabel: {
      fontSize: 11,

      fontWeight: "600",

      color:
        Theme.colors
          .textSecondary,

      marginBottom: 8,
    },

    chips: {
      flexDirection: "row",

      flexWrap: "wrap",

      gap: 7,
    },

    chip: {
      minHeight: 30,

      maxWidth: "100%",

      paddingHorizontal: 10,

      borderRadius: 15,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",
    },

    chipText: {
      fontSize: 11,

      fontWeight: "600",

      color:
        Theme.colors.primary,
    },

    center: {
      alignItems: "center",

      justifyContent:
        "center",

      paddingVertical: 50,

      paddingHorizontal: 20,
    },

    loadingText: {
      marginTop: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    errorText: {
      color:
        Theme.colors.text,

      textAlign: "center",
    },

    emptyTitle: {
      fontSize: 18,

      fontWeight: "700",

      color:
        Theme.colors.text,

      marginBottom: 6,
    },

    emptyText: {
      maxWidth: 260,

      color:
        Theme.colors
          .textSecondary,

      textAlign: "center",
    },
  });