import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import { router } from "expo-router";

import {
  MapPin,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import { FeaturedStore } from "./FeaturedStore";

import { comercioService } from "@/features/home/services/comercio.services";
import { productoService } from "@/features/home/services/producto.services";

interface ComercioExplore {
  id: string;

  nombre: string;

  descripcion: string | null;

  direccion: string | null;

  ciudad: string | null;

  imagen_url: string | null;

  calificacion: number | null;

  horario_cierre: string | null;
}

interface FeaturedStoreSectionProps {
  categoria?: string;

  search?: string;
}

export function FeaturedStoreSection({
  categoria = "Todas",
  search = "",
}: FeaturedStoreSectionProps) {
  const [
    comercios,
    setComercios,
  ] = useState<
    ComercioExplore[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  useEffect(() => {
    loadComercios();
  }, [
    categoria,
    search,
  ]);

  async function loadComercios() {
    try {
      setLoading(true);

      setError(null);

      const comerciosResponse =
        await comercioService.getComercios();

      if (
        !comerciosResponse.success
      ) {
        setError(
          "No se pudieron cargar las tiendas."
        );

        return;
      }

      let tiendas =
        comerciosResponse.comercios;

      const searchValue =
        search
          .trim()
          .toLowerCase();

      /*
       * FILTRO POR CATEGORÍA
       */
      if (
        categoria === "Ofertas"
      ) {
        const productosResponse =
          await productoService.getProductosFiltrados(
            {
              soloOfertas: true,
            }
          );

        if (
          !productosResponse.success
        ) {
          setComercios([]);

          return;
        }

        const comercioIds =
          new Set(
            productosResponse.productos.map(
              (
                producto
              ) =>
                producto.comercio_id
            )
          );

        tiendas =
          tiendas.filter(
            (
              comercio
            ) =>
              comercioIds.has(
                comercio.id
              )
          );
      } else if (
        categoria !== "Todas"
      ) {
        const productosResponse =
          await productoService.getProductosFiltrados(
            {
              categoria,
            }
          );

        if (
          !productosResponse.success
        ) {
          setComercios([]);

          return;
        }

        const comercioIds =
          new Set(
            productosResponse.productos.map(
              (
                producto
              ) =>
                producto.comercio_id
            )
          );

        tiendas =
          tiendas.filter(
            (
              comercio
            ) =>
              comercioIds.has(
                comercio.id
              )
          );
      }

      /*
       * FILTRO POR BÚSQUEDA
       */
      if (searchValue) {
        const productosResponse =
          await productoService.getProductosFiltrados(
            {
              search:
                searchValue,
            }
          );

        const comercioIdsProductos =
          new Set<string>();

        if (
          productosResponse.success
        ) {
          productosResponse.productos.forEach(
            (
              producto
            ) => {
              comercioIdsProductos.add(
                producto.comercio_id
              );
            }
          );
        }

        tiendas =
          tiendas.filter(
            (
              comercio
            ) => {
              const nombre =
                comercio.nombre.toLowerCase();

              const descripcion =
                comercio.descripcion
                  ?.toLowerCase() ??
                "";

              const coincideTienda =
                nombre.includes(
                  searchValue
                ) ||
                descripcion.includes(
                  searchValue
                );

              const coincideProducto =
                comercioIdsProductos.has(
                  comercio.id
                );

              return (
                coincideTienda ||
                coincideProducto
              );
            }
          );
      }

      setComercios(
        tiendas
      );
    } catch (error) {
      console.error(
        "Error cargando tiendas:",
        error
      );

      setError(
        "No se pudieron cargar las tiendas."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleComercioPress(
    comercioId: string
  ) {
    router.push({
      pathname:
        "/comercio/[id]",

      params: {
        id:
          comercioId,
      },
    });
  }

  function getLocation(
    comercio: ComercioExplore
  ) {
    const partes = [
      comercio.direccion,
      comercio.ciudad,
    ].filter(Boolean);

    if (
      partes.length === 0
    ) {
      return "Ubicación no disponible";
    }

    return partes.join(
      ", "
    );
  }

  function getImage(
    comercio: ComercioExplore
  ) {
    return (
      comercio.imagen_url ??
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80"
    );
  }

  /*
   * CIUDAD REAL DE LOS COMERCIOS
   */
  const ciudad =
    comercios.find(
      (
        comercio
      ) =>
        comercio.ciudad
          ?.trim()
    )?.ciudad ?? null;

  return (
    <View
      style={
        styles.container
      }
    >
      {/* ENCABEZADO */}
      <View
        style={
          styles.heading
        }
      >
        <AppText
          weight="bold"
          style={
            styles.headingLabel
          }
        >
          Tiendas destacadas
          {ciudad
            ? " en"
            : ""}
        </AppText>

        {ciudad ? (
          <View
            style={
              styles.cityRow
            }
          >
            <AppText
              weight="bold"
              style={
                styles.city
              }
            >
              {ciudad}
            </AppText>

            <MapPin
              size={21}
              color={
                Theme.colors.primary
              }
              strokeWidth={2.2}
            />
          </View>
        ) : null}

        <AppText
          style={
            styles.subtitle
          }
        >
          Encuentra las mejores tiendas cerca de ti.
        </AppText>
      </View>

      {/* LOADING */}
      {loading && (
        <View
          style={
            styles.center
          }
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
            Cargando tiendas...
          </AppText>
        </View>
      )}

      {/* ERROR */}
      {!loading &&
        error && (
          <View
            style={
              styles.center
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
        )}

      {/* VACÍO */}
      {!loading &&
        !error &&
        comercios.length ===
          0 && (
          <View
            style={
              styles.empty
            }
          >
            <AppText
              weight="bold"
              style={
                styles.emptyTitle
              }
            >
              No encontramos tiendas
            </AppText>

            <AppText
              style={
                styles.emptyText
              }
            >
              Prueba con otra búsqueda o categoría.
            </AppText>
          </View>
        )}

      {/* TIENDAS */}
      {!loading &&
        !error &&
        comercios.length >
          0 && (
          <View
            style={
              styles.list
            }
          >
            {comercios.map(
              (
                comercio
              ) => (
                <FeaturedStore
                  key={
                    comercio.id
                  }
                  name={
                    comercio.nombre
                  }
                  description={
                    comercio.descripcion
                  }
                  location={
                    getLocation(
                      comercio
                    )
                  }
                  image={
                    getImage(
                      comercio
                    )
                  }
                  rating={
                    comercio.calificacion
                  }
                  openUntil={
                    comercio.horario_cierre
                  }
                  onPress={() =>
                    handleComercioPress(
                      comercio.id
                    )
                  }
                />
              )
            )}
          </View>
        )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      marginTop: 0,

      marginBottom: 24,
    },

    /*
     * ENCABEZADO
     */
    heading: {
      marginBottom: 18,
    },

    headingLabel: {
      fontSize: 18,

      lineHeight: 23,

      color:
        Theme.colors.text,
    },

    cityRow: {
      marginTop: 1,

      flexDirection: "row",

      alignItems: "center",

      gap: 6,
    },

    city: {
      fontSize: 22,

      lineHeight: 28,

      color:
        Theme.colors.primary,
    },

    subtitle: {
      marginTop: 5,

      fontSize: 13,

      lineHeight: 18,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * LISTA
     */
    list: {
      gap: 2,
    },

    /*
     * ESTADOS
     */
    center: {
      alignItems:
        "center",

      justifyContent:
        "center",

      paddingVertical: 40,
    },

    loadingText: {
      marginTop: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    errorText: {
      textAlign:
        "center",

      color:
        Theme.colors
          .textSecondary,
    },

    empty: {
      alignItems:
        "center",

      paddingVertical: 40,
    },

    emptyTitle: {
      marginBottom: 6,

      fontSize: 17,

      color:
        Theme.colors.text,
    },

    emptyText: {
      color:
        Theme.colors
          .textSecondary,

      textAlign:
        "center",
    },
  });