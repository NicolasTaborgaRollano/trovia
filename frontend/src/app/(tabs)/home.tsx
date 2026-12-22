import {
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  ArrowRight,
  Bike,
  Clock3,
  PackageCheck,
} from "lucide-react-native";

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
  CategorySection,
} from "@/features/home/components/CategorySection";

import {
  HeroBanner,
} from "@/features/home/components/HeroBanner";

import {
  HomeHeader,
} from "@/features/home/components/HomeHeader";

import {
  SearchBar,
} from "@/features/home/components/SearchBar";

import {
  StoreSection,
} from "@/features/home/components/StoreSection";

import {
  comercioService,
} from "@/features/home/services/comercio.services";

import {
  productoService,
  Producto,
} from "@/features/home/services/producto.services";

import {
  favoritoService,
} from "@/features/home/services/favorito.services";

import { addCatalogProductToCart } from "@/features/home/services/catalog-cart.services";

import {
  StoreCategoryGrid,
} from "@/features/comercios/components/StoreCategoryGrid";

import {
  Pedido,
  PedidoEstado,
  pedidoService,
} from "@/features/home/services/pedido.services";

const PEDIDO_REFRESH_MS =
  5000;

/*
 * =======================================================
 * NORMALIZAR TEXTO
 * =======================================================
 */

function normalizeText(
  value?: string | null
) {
  return (
    value ?? ""
  )
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .trim()
    .toLowerCase();
}

/*
 * =======================================================
 * CLAVE DE CATEGORÍA
 * =======================================================
 *
 * Esto permite que:
 *
 * Camisa   = Camisas
 * Short    = Shorts
 * Chamarra = Chamarras
 *
 * etc.
 * =======================================================
 */

function getCategoryKey(
  value?: string | null
) {
  const normalized =
    normalizeText(
      value
    );

  switch (
    normalized
  ) {
    /*
     * OFERTAS
     */

    case "oferta":
    case "ofertas":
      return "ofertas";

    /*
     * POLERAS
     */

    case "polera":
    case "poleras":
      return "poleras";

    /*
     * CAMISAS
     */

    case "camisa":
    case "camisas":
      return "camisas";

    /*
     * PANTALONES
     */

    case "pantalon":
    case "pantalones":
      return "pantalones";

    /*
     * SHORTS
     */

    case "short":
    case "shorts":
      return "shorts";

    /*
     * CHAMARRAS
     */

    case "chamarra":
    case "chamarras":
      return "chamarras";

    /*
     * ZAPATOS
     */

    case "zapato":
    case "zapatos":
    case "calzado":
      return "zapatos";

    /*
     * ACCESORIOS
     */

    case "accesorio":
    case "accesorios":
      return "accesorios";

    /*
     * CARTERAS
     */

    case "cartera":
    case "carteras":
      return "carteras";

    /*
     * MOCHILAS
     */

    case "mochila":
    case "mochilas":
      return "mochilas";

    /*
     * BELLEZA
     */

    case "belleza":
      return "belleza";

    /*
     * DEPORTES
     */

    case "deporte":
    case "deportes":
      return "deportes";

    /*
     * NIÑOS
     */

    case "nino":
    case "ninos":
      return "ninos";

    /*
     * RELOJES
     */

    case "reloj":
    case "relojes":
      return "relojes";

    /*
     * GAFAS
     */

    case "gafa":
    case "gafas":
    case "lente":
    case "lentes":
      return "gafas";

    /*
     * JOYERÍA
     *
     * La mantenemos reconocida aunque
     * actualmente no esté en el Home.
     */

    case "joyeria":
      return "joyeria";

    default:
      return normalized;
  }
}

/*
 * =======================================================
 * NOMBRE VISUAL
 * =======================================================
 */

function getCategoryLabel(
  categoria: string
) {
  const key =
    getCategoryKey(
      categoria
    );

  switch (
    key
  ) {
    case "ofertas":
      return "Ofertas";

    case "poleras":
      return "Poleras";

    case "camisas":
      return "Camisas";

    case "pantalones":
      return "Pantalones";

    case "shorts":
      return "Shorts";

    case "chamarras":
      return "Chamarras";

    case "zapatos":
      return "Zapatos";

    case "accesorios":
      return "Accesorios";

    case "carteras":
      return "Carteras";

    case "mochilas":
      return "Mochilas";

    case "belleza":
      return "Belleza";

    case "deportes":
      return "Deportes";

    case "ninos":
      return "Niños";

    case "relojes":
      return "Relojes";

    case "gafas":
      return "Gafas";

    case "joyeria":
      return "Joyería";

    default:
      return categoria;
  }
}

/*
 * =======================================================
 * HOME
 * =======================================================
 */

export default function HomeScreen() {
  const [
    categoria,
    setCategoria,
  ] = useState(
    "Todas"
  );

  const [
    search,
    setSearch,
  ] = useState(
    ""
  );

  const [
    pedidoActivo,
    setPedidoActivo,
  ] = useState<
    Pedido | null
  >(
    null
  );

  /*
   * =====================================================
   * PEDIDO ACTIVO
   * =====================================================
   */

  useFocusEffect(
    useCallback(() => {
      let activo =
        true;

      async function cargarPedidoActivo(
        limpiarEnError = false
      ) {
        try {
          const response =
            await pedidoService.getPedidos();

          if (
            !activo
          ) {
            return;
          }

          const pedido =
            response.pedidos.find(
              (
                item
              ) =>
                item.estado !==
                  "ENTREGADO" &&
                item.estado !==
                  "CANCELADO"
            ) ??
            null;

          setPedidoActivo(
            pedido
          );
        } catch (error) {
          console.warn(
            "No se pudo actualizar el pedido activo:",
            error
          );

          if (
            activo &&
            limpiarEnError
          ) {
            setPedidoActivo(
              null
            );
          }
        }
      }

      cargarPedidoActivo(
        true
      );

      const intervalId =
        setInterval(
          () => {
            cargarPedidoActivo(
              false
            );
          },
          PEDIDO_REFRESH_MS
        );

      return () => {
        activo =
          false;

        clearInterval(
          intervalId
        );
      };
    }, [])
  );

  /*
   * =====================================================
   * SEGUIMIENTO
   * =====================================================
   */

  function handleSeguimiento() {
    if (
      !pedidoActivo
    ) {
      return;
    }

    router.push({
      pathname:
        "/seguimiento/[id]",

      params: {
        id:
          pedidoActivo.id,
      },
    });
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        stickyHeaderIndices={[
          1,
        ]}
        stickyHeaderHiddenOnScroll={
          false
        }
        contentContainerStyle={
          styles.container
        }
      >
        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <HomeHeader />

        {/*
         * ===============================================
         * SEARCH
         * ===============================================
         */}

        <View
          style={
            styles.stickySearch
          }
        >
          <View
            style={
              styles.searchBackground
            }
          >
            <SearchBar
              value={
                search
              }
              onChange={
                setSearch
              }
            />
          </View>
        </View>

        {/*
         * ===============================================
         * PEDIDO ACTIVO
         * ===============================================
         */}

        {pedidoActivo ? (
          <ActiveOrderHero
            pedido={
              pedidoActivo
            }
            onPress={
              handleSeguimiento
            }
          />
        ) : null}

        {/*
         * ===============================================
         * HERO
         * ===============================================
         */}

        <View
          style={
            styles.heroWrapper
          }
        >
          <HeroBanner />
        </View>

        {/*
         * ===============================================
         * CATEGORÍAS
         * ===============================================
         */}

        <View
          style={
            styles.categoryWrapper
          }
        >
          <CategorySection
            selected={
              categoria
            }
            onSelect={
              setCategoria
            }
          />
        </View>

        {/*
         * ===============================================
         * RESULTADOS
         *
         * SIN FILTRO:
         * TIENDAS
         *
         * CON FILTRO:
         * PRODUCTOS
         * ===============================================
         */}

        <View
          style={
            styles.storeWrapper
          }
        >
          {categoria ===
          "Todas" ? (
            /*
             * ===========================================
             * SIN CATEGORÍA
             *
             * VUELVEN LAS TIENDAS
             * ===========================================
             */

            <StoreSection
              categoria="Todas"
              search={
                search
              }
            />
          ) : (
            /*
             * ===========================================
             * CATEGORÍA ACTIVA
             *
             * MOSTRAMOS PRODUCTOS
             * ===========================================
             */

            <HomeProductSection
              categoria={
                categoria
              }
              search={
                search
              }
            />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

/*
 * =======================================================
 * PRODUCTOS DEL HOME
 * =======================================================
 */

interface HomeProductSectionProps {
  categoria: string;

  search: string;
}

function HomeProductSection({
  categoria,
  search,
}: HomeProductSectionProps) {
  const [
    productos,
    setProductos,
  ] = useState<
    Producto[]
  >(
    []
  );

  const [
    favoritosIds,
    setFavoritosIds,
  ] = useState<
    Set<string>
  >(
    new Set()
  );

  const [
    loading,
    setLoading,
  ] = useState(
    true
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
   * =====================================================
   * CARGAR PRODUCTOS DE TODAS LAS TIENDAS
   * =====================================================
   *
   * Reutilizamos:
   *
   * comercioService.getComercios()
   *
   * +
   *
   * productoService.getProductosByComercio()
   *
   * Así no necesitamos modificar el backend.
   * =====================================================
   */

  useFocusEffect(
    useCallback(() => {
      let activo =
        true;

      async function loadProductos() {
        try {
          setLoading(
            true
          );

          setError(
            null
          );

          /*
           * ===========================================
           * 1. CARGAR COMERCIOS
           * ===========================================
           */

          const comerciosResponse =
            await comercioService.getComercios();

          if (
            !activo
          ) {
            return;
          }

          if (
            !comerciosResponse.success
          ) {
            setProductos(
              []
            );

            setError(
              "No se pudieron cargar los productos."
            );

            return;
          }

          /*
           * ===========================================
           * 2. PRODUCTOS DE CADA COMERCIO
           * ===========================================
           */

          const resultados =
            await Promise.all(
              comerciosResponse.comercios.map(
                async (
                  comercio
                ) => {
                  try {
                    const response =
                      await productoService.getProductosByComercio(
                        comercio.id
                      );

                    if (
                      response.success
                    ) {
                      return response.productos;
                    }

                    return [];
                  } catch (
                    error
                  ) {
                    console.warn(
                      `No se pudieron cargar productos de ${comercio.nombre}:`,
                      error
                    );

                    return [];
                  }
                }
              )
            );

          if (
            !activo
          ) {
            return;
          }

          /*
           * ===========================================
           * 3. UNIR TODOS
           * ===========================================
           */

          const todosLosProductos =
            resultados.flat();

          /*
           * ===========================================
           * 4. QUITAR DUPLICADOS
           * ===========================================
           */

          const productosUnicos =
            Array.from(
              new Map(
                todosLosProductos.map(
                  (
                    producto
                  ) => [
                    producto.id,
                    producto,
                  ]
                )
              ).values()
            );

          setProductos(
            productosUnicos
          );
        } catch (error) {
          console.error(
            "Error cargando productos del Home:",
            error
          );

          if (
            activo
          ) {
            setProductos(
              []
            );

            setError(
              "No se pudieron cargar los productos."
            );
          }
        } finally {
          if (
            activo
          ) {
            setLoading(
              false
            );
          }
        }
      }

      loadProductos();

      return () => {
        activo =
          false;
      };
    }, [])
  );

  /*
   * =====================================================
   * FAVORITOS
   * =====================================================
   */

  useFocusEffect(
    useCallback(() => {
      let activo =
        true;

      async function loadFavoritos() {
        try {
          const response =
            await favoritoService.getFavoritos();

          if (
            !activo ||
            !response.success
          ) {
            return;
          }

          setFavoritosIds(
            new Set(
              response.favoritos.map(
                (
                  producto
                ) =>
                  producto.id
              )
            )
          );
        } catch (error) {
          /*
           * Los productos pueden seguir cargando
           * aunque favoritos falle.
           */

          console.warn(
            "No se pudieron cargar favoritos en Home:",
            error
          );
        }
      }

      loadFavoritos();

      return () => {
        activo =
          false;
      };
    }, [])
  );

  /*
   * =====================================================
   * FILTRAR POR CATEGORÍA + BÚSQUEDA
   * =====================================================
   */

  const productosFiltrados =
    useMemo(
      () => {
        let resultado =
          [
            ...productos,
          ];

        const categoriaKey =
          getCategoryKey(
            categoria
          );

        /*
         * ===========================================
         * OFERTAS
         *
         * No busca una categoría llamada Ofertas.
         *
         * Busca cualquier producto con
         * precio_oferta.
         * ===========================================
         */

        if (
          categoriaKey ===
          "ofertas"
        ) {
          resultado =
            resultado.filter(
              (
                producto
              ) =>
                producto.precio_oferta !==
                  null &&
                producto.precio_oferta !==
                  undefined
            );
        } else {
          /*
           * ===========================================
           * CATEGORÍA NORMAL
           * ===========================================
           */

          resultado =
            resultado.filter(
              (
                producto
              ) =>
                getCategoryKey(
                  producto.categoria
                ) ===
                categoriaKey
            );
        }

        /*
         * ===========================================
         * BÚSQUEDA
         * ===========================================
         */

        const searchTerm =
          normalizeText(
            search
          );

        if (
          searchTerm
        ) {
          resultado =
            resultado.filter(
              (
                producto
              ) => {
                const nombre =
                  normalizeText(
                    producto.nombre
                  );

                const categoriaProducto =
                  normalizeText(
                    producto.categoria
                  );

                const comercio =
                  normalizeText(
                    producto.comercio
                  );

                return (
                  nombre.includes(
                    searchTerm
                  ) ||
                  categoriaProducto.includes(
                    searchTerm
                  ) ||
                  comercio.includes(
                    searchTerm
                  )
                );
              }
            );
        }

        return resultado;
      },
      [
        productos,
        categoria,
        search,
      ]
    );

  /*
   * =====================================================
   * ABRIR PRODUCTO
   * =====================================================
   */

  function handleProductoPress(
    productoId: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id:
          productoId,
      },
    });
  }

  /*
   * =====================================================
   * FAVORITO
   * =====================================================
   */

  async function handleFavorite(
    productoId: string
  ) {
    try {
      const esFavorito =
        favoritosIds.has(
          productoId
        );

      /*
       * QUITAR FAVORITO
       */

      if (
        esFavorito
      ) {
        const response =
          await favoritoService.quitarFavorito(
            productoId
          );

        if (
          response.success
        ) {
          setFavoritosIds(
            (
              actuales
            ) => {
              const nuevos =
                new Set(
                  actuales
                );

              nuevos.delete(
                productoId
              );

              return nuevos;
            }
          );
        }

        return;
      }

      /*
       * AGREGAR FAVORITO
       */

      const response =
        await favoritoService.agregarFavorito(
          productoId
        );

      if (
        response.success
      ) {
        setFavoritosIds(
          (
            actuales
          ) => {
            const nuevos =
              new Set(
                actuales
              );

            nuevos.add(
              productoId
            );

            return nuevos;
          }
        );
      }
    } catch (error) {
      console.error(
        "Error actualizando favorito:",
        error
      );
    }
  }

  /*
   * =====================================================
   * CARRITO
   * =====================================================
   */

  async function handleAddCart(
    productoId: string
  ) {
    const result = await addCatalogProductToCart(productoId);
    if (result.status === "select_variant") {
      handleProductoPress(productoId);
    } else if (result.status === "unavailable") {
      Alert.alert("Producto no disponible", result.message);
    } else if (result.status === "error") {
      Alert.alert("No se pudo agregar", "Inténtalo de nuevo más tarde.");
    } else if (result.status === "added") {
      Alert.alert("Listo", "Producto agregado al carrito.");
    }
  }

  /*
   * =====================================================
   * LABEL
   * =====================================================
   */

  const label =
    getCategoryLabel(
      categoria
    );

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.productsSection
      }
    >
      {/*
       * ===============================================
       * HEADER
       * ===============================================
       */}

      <View
        style={
          styles.productsHeader
        }
      >
        <View
          style={
            styles.productsHeaderText
          }
        >
          <AppText
            weight="bold"
            style={
              styles.productsTitle
            }
          >
            {label}
          </AppText>

          {!loading &&
            !error && (
              <AppText
                style={
                  styles.productsCount
                }
              >
                {
                  productosFiltrados.length
                }{" "}
                {productosFiltrados.length ===
                1
                  ? "producto"
                  : "productos"}
              </AppText>
            )}
        </View>
      </View>

      {/*
       * ===============================================
       * LOADING
       * ===============================================
       */}

      {loading && (
        <View
          style={
            styles.productsStatus
          }
        >
          <AppText
            style={
              styles.productsStatusText
            }
          >
            Cargando productos...
          </AppText>
        </View>
      )}

      {/*
       * ===============================================
       * ERROR
       * ===============================================
       */}

      {!loading &&
        error && (
          <View
            style={
              styles.productsStatus
            }
          >
            <AppText
              style={
                styles.productsErrorText
              }
            >
              {error}
            </AppText>
          </View>
        )}

      {/*
       * ===============================================
       * VACÍO
       * ===============================================
       */}

      {!loading &&
        !error &&
        productosFiltrados.length ===
          0 && (
          <View
            style={
              styles.productsEmpty
            }
          >
            <AppText
              weight="bold"
              style={
                styles.productsEmptyTitle
              }
            >
              No encontramos productos
            </AppText>

            <AppText
              style={
                styles.productsEmptyText
              }
            >
              No hay productos disponibles en{" "}
              {label}
              {search.trim()
                ? " con esta búsqueda."
                : "."}
            </AppText>
          </View>
        )}

      {/*
       * ===============================================
       * PRODUCTOS
       * ===============================================
       */}

      {!loading &&
        !error &&
        productosFiltrados.length >
          0 && (
          <StoreCategoryGrid
            productos={
              productosFiltrados
            }
            favoritosIds={
              favoritosIds
            }
            onProductoPress={
              handleProductoPress
            }
            onFavorite={
              handleFavorite
            }
            onAddCart={
              handleAddCart
            }
          />
        )}
    </View>
  );
}

/*
 * =======================================================
 * PEDIDO ACTIVO
 * =======================================================
 */

interface ActiveOrderHeroProps {
  pedido: Pedido;

  onPress: () => void;
}

function ActiveOrderHero({
  pedido,
  onPress,
}: ActiveOrderHeroProps) {
  const content =
    getPedidoHeroContent(
      pedido.estado
    );

  return (
    <Pressable
      onPress={
        onPress
      }
      style={({
        pressed,
      }) => [
        styles.orderHero,

        pressed &&
          styles.orderHeroPressed,
      ]}
    >
      {/*
       * ===============================================
       * ESTADO
       * ===============================================
       */}

      <View
        style={
          styles.orderHeroTop
        }
      >
        <View
          style={
            styles.orderHeroIcon
          }
        >
          {pedido.estado ===
          "EN_CAMINO" ? (
            <Bike
              size={22}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          ) : pedido.estado ===
            "EN_PREPARACION" ? (
            <Clock3
              size={21}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          ) : (
            <PackageCheck
              size={21}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          )}
        </View>

        <View
          style={
            styles.orderHeroContent
          }
        >
          <AppText
            weight="bold"
            style={
              styles.orderHeroTitle
            }
          >
            {content.title}
          </AppText>

          <AppText
            numberOfLines={2}
            style={
              styles.orderHeroDescription
            }
          >
            {
              content.description
            }
          </AppText>
        </View>
      </View>

      {/*
       * ===============================================
       * FOOTER
       * ===============================================
       */}

      <View
        style={
          styles.orderHeroFooter
        }
      >
        <View
          style={
            styles.orderHeroMeta
          }
        >
          <AppText
            weight="bold"
            numberOfLines={1}
            style={
              styles.orderHeroOrder
            }
          >
            Pedido #
            {pedido.id.slice(
              0,
              8
            )}
          </AppText>

          <AppText
            numberOfLines={1}
            style={
              styles.orderHeroAddress
            }
          >
            {
              pedido.direccion
            }
          </AppText>
        </View>

        <View
          style={
            styles.trackButton
          }
        >
          <AppText
            weight="bold"
            style={
              styles.trackButtonText
            }
          >
            Seguir pedido
          </AppText>

          <ArrowRight
            size={15}
            color={
              Theme.colors.white
            }
            strokeWidth={2.2}
          />
        </View>
      </View>
    </Pressable>
  );
}

/*
 * =======================================================
 * TEXTO SEGÚN ESTADO
 * =======================================================
 */

function getPedidoHeroContent(
  estado: PedidoEstado
) {
  switch (
    estado
  ) {
    case "PENDIENTE":
      return {
        title:
          "Pedido recibido",

        description:
          "Estamos esperando la confirmación de la tienda.",
      };

    case "CONFIRMADO":
      return {
        title:
          "Pedido confirmado",

        description:
          "La tienda ya confirmó tu pedido.",
      };

    case "EN_PREPARACION":
      return {
        title:
          "Preparando tu pedido",

        description:
          "La tienda está preparando tu compra.",
      };

    case "EN_CAMINO":
      return {
        title:
          "Tu pedido está en camino",

        description:
          "Sigue la ubicación de tu delivery en tiempo real.",
      };

    default:
      return {
        title:
          "Tu pedido",

        description:
          "Revisa el estado de tu pedido.",
      };
  }
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    container: {
      marginTop:
        -10,

      paddingBottom:
        40,
    },

    /*
     * ===================================================
     * SEARCH
     * ===================================================
     */

    stickySearch: {
      backgroundColor: "transparent",

      zIndex:
        20,

      marginTop:
        -20,

      paddingTop:
        0,

      overflow:
        "hidden",
    },

    searchBackground: {
      backgroundColor: "transparent",

      paddingTop:
        0,

      paddingBottom:
        10,
    },

    /*
     * ===================================================
     * HERO
     * ===================================================
     */

    heroWrapper: {
      marginTop:
        0,
    },

    /*
     * ===================================================
     * CATEGORÍAS
     * ===================================================
     */

    categoryWrapper: {
      marginTop:
        -16,
    },

    /*
     * ===================================================
     * RESULTADOS
     * ===================================================
     */

    storeWrapper: {
      marginTop:
        -22,
    },

    /*
     * ===================================================
     * PRODUCTOS DEL HOME
     * ===================================================
     */

    productsSection: {
      width:
        "100%",

      paddingTop:
        4,

      paddingBottom:
        24,

      backgroundColor:
        Theme.colors.white,
    },

    productsHeader: {
      width:
        "100%",

      paddingHorizontal:
        20,

      marginBottom:
        12,

      flexDirection:
        "row",

      justifyContent:
        "space-between",

      alignItems:
        "flex-end",
    },

    productsHeaderText: {
      flex:
        1,
    },

    productsTitle: {
      fontSize:
        20,

      lineHeight:
        25,

      color:
        Theme.colors.text,
    },

    productsCount: {
      marginTop:
        3,

      fontSize:
        11,

      lineHeight:
        15,

      color:
        Theme.colors
          .textSecondary,
    },

    productsStatus: {
      minHeight:
        140,

      paddingHorizontal:
        20,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    productsStatusText: {
      fontSize:
        13,

      color:
        Theme.colors
          .textSecondary,
    },

    productsErrorText: {
      fontSize:
        13,

      lineHeight:
        18,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    productsEmpty: {
      minHeight:
        150,

      paddingHorizontal:
        30,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    productsEmptyTitle: {
      fontSize:
        15,

      lineHeight:
        20,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    productsEmptyText: {
      maxWidth:
        280,

      marginTop:
        5,

      fontSize:
        11,

      lineHeight:
        16,

      textAlign:
        "center",

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * PEDIDO ACTIVO
     * ===================================================
     */

    orderHero: {
      marginHorizontal:
        18,

      marginTop:
        2,

      marginBottom:
        16,

      paddingHorizontal:
        14,

      paddingTop:
        14,

      paddingBottom:
        12,

      borderRadius:
        18,

      backgroundColor:
        Theme.colors.catback,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,
    },

    orderHeroPressed: {
      opacity:
        0.88,
    },

    /*
     * ===================================================
     * TOP
     * ===================================================
     */

    orderHeroTop: {
      width:
        "100%",

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    orderHeroIcon: {
      width:
        42,

      height:
        42,

      marginRight:
        11,

      borderRadius:
        13,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    orderHeroContent: {
      flex:
        1,

      minWidth:
        0,
    },

    orderHeroTitle: {
      fontSize:
        14,

      lineHeight:
        18,

      color:
        Theme.colors.text,
    },

    orderHeroDescription: {
      marginTop:
        2,

      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * FOOTER
     * ===================================================
     */

    orderHeroFooter: {
      width:
        "100%",

      marginTop:
        12,

      paddingTop:
        11,

      borderTopWidth:
        1,

      borderTopColor:
        Theme.colors.border,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap:
        10,
    },

    orderHeroMeta: {
      flex:
        1,

      minWidth:
        0,
    },

    orderHeroOrder: {
      fontSize:
        10.5,

      lineHeight:
        14,

      color:
        Theme.colors.text,
    },

    orderHeroAddress: {
      marginTop:
        2,

      fontSize:
        9,

      lineHeight:
        13,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * BOTÓN SEGUIMIENTO
     * ===================================================
     */

    trackButton: {
      height:
        36,

      paddingHorizontal:
        12,

      borderRadius:
        12,

      backgroundColor:
        Theme.colors.primary,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        5,
    },

    trackButtonText: {
      fontSize:
        10.5,

      lineHeight:
        14,

      color:
        Theme.colors.white,
    },
  });
