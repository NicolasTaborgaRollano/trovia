import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  ChevronRight,
  Plus,
  ShoppingBag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  Producto,
} from "@/features/home/services/producto.services";

interface CartRecommendationsProps {
  productos: Producto[];

  titulo?: string;

  productoAgregando?: string | null;

  onAgregarProducto?: (
    productoId: string
  ) => void;
}

export function CartRecommendations({
  productos,
  titulo = "También te puede gustar",
  productoAgregando = null,
  onAgregarProducto,
}: CartRecommendationsProps) {
  /*
   * =====================================================
   * SIN PRODUCTOS
   * =====================================================
   */

  if (
    productos.length ===
    0
  ) {
    return null;
  }

  /*
   * =====================================================
   * NAVEGACIÓN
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

  function handleVerMas() {
    router.push(
      "/(tabs)/explore"
    );
  }

  /*
   * =====================================================
   * PRECIO
   * =====================================================
   */

  function getPrecio(
    producto: Producto
  ) {
    if (
      producto.precio_oferta !==
        null &&
      producto.precio_oferta !==
        undefined
    ) {
      return Number(
        producto.precio_oferta
      );
    }

    return Number(
      producto.precio ?? 0
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * HEADER
       * =============================================== */}

      <View
        style={
          styles.header
        }
      >
        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          {titulo}
        </AppText>

        <Pressable
          onPress={
            handleVerMas
          }
          style={({
            pressed,
          }) => [
            styles.moreButton,

            pressed &&
              styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Ver más productos"
        >
          <AppText
            weight="medium"
            style={
              styles.moreText
            }
          >
            Ver más
          </AppText>

          <ChevronRight
            size={18}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </Pressable>
      </View>

      {/* ===============================================
       * PRODUCTOS
       * =============================================== */}

      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.products
        }
      >
        {productos.map(
          (
            producto
          ) => {
            const precio =
              getPrecio(
                producto
              );

            const agregando =
              productoAgregando ===
              producto.id;

            return (
              <Pressable
                key={
                  producto.id
                }
                onPress={() =>
                  handleProductoPress(
                    producto.id
                  )
                }
                style={({
                  pressed,
                }) => [
                  styles.card,

                  pressed &&
                    styles.cardPressed,
                ]}
              >
                {/* =====================================
                 * IMAGEN
                 * ===================================== */}

                <View
                  style={
                    styles.imageContainer
                  }
                >
                  {producto.imagen_url ? (
                    <Image
                      source={{
                        uri:
                          producto.imagen_url,
                      }}
                      resizeMode="cover"
                      style={
                        styles.image
                      }
                    />
                  ) : (
                    <View
                      style={
                        styles.imagePlaceholder
                      }
                    >
                      <ShoppingBag
                        size={28}
                        color={
                          Theme.colors
                            .textMuted
                        }
                        strokeWidth={
                          1.7
                        }
                      />
                    </View>
                  )}
                </View>

                {/* =====================================
                 * INFORMACIÓN
                 * ===================================== */}

                <View
                  style={
                    styles.content
                  }
                >
                  <AppText
                    weight="bold"
                    numberOfLines={
                      1
                    }
                    style={
                      styles.productName
                    }
                  >
                    {
                      producto.nombre
                    }
                  </AppText>

                  <AppText
                    numberOfLines={
                      1
                    }
                    style={
                      styles.storeName
                    }
                  >
                    {
                      producto.comercio
                    }
                  </AppText>

                  <View
                    style={
                      styles.bottomRow
                    }
                  >
                    <View
                      style={
                        styles.priceArea
                      }
                    >
                      <AppText
                        weight="bold"
                        numberOfLines={
                          1
                        }
                        style={
                          styles.price
                        }
                      >
                        Bs{" "}
                        {precio.toFixed(
                          2
                        )}
                      </AppText>

                      {producto.precio_oferta !==
                        null &&
                      producto.precio_oferta !==
                        undefined &&
                      producto.precio !==
                        null ? (
                        <AppText
                          numberOfLines={
                            1
                          }
                          style={
                            styles.oldPrice
                          }
                        >
                          Bs{" "}
                          {Number(
                            producto.precio
                          ).toFixed(
                            2
                          )}
                        </AppText>
                      ) : null}
                    </View>

                    {/* =================================
                     * AGREGAR
                     * ================================= */}

                    {onAgregarProducto ? (
                      <Pressable
                        disabled={
                          agregando
                        }
                        onPress={(
                          event
                        ) => {
                          event.stopPropagation();

                          onAgregarProducto(
                            producto.id
                          );
                        }}
                        style={({
                          pressed,
                        }) => [
                          styles.addButton,

                          pressed &&
                            !agregando &&
                            styles.addButtonPressed,

                          agregando &&
                            styles.addButtonDisabled,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Agregar ${producto.nombre} al carrito`}
                      >
                        <Plus
                          size={20}
                          color={
                            Theme.colors
                              .primary
                          }
                          strokeWidth={
                            2.4
                          }
                        />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            );
          }
        )}
      </ScrollView>
    </View>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      marginTop:
        20,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      minHeight:
        32,

      marginBottom:
        10,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    title: {
      flex:
        1,

      minWidth:
        0,

      fontSize:
        17,

      lineHeight:
        22,

      color:
        Theme.colors.text,
    },

    moreButton: {
      minHeight:
        32,

      paddingLeft:
        12,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        2,
    },

    moreText: {
      fontSize:
        12,

      lineHeight:
        16,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * LISTA
     * ===================================================
     */

    products: {
      paddingRight:
        4,

      gap:
        10,
    },

    /*
     * ===================================================
     * CARD
     * ===================================================
     */

    card: {
      width:
        162,

      overflow:
        "hidden",

      borderWidth:
        1,

      borderColor:
        "#EEEAF4",

      borderRadius:
        17,

      backgroundColor:
        Theme.colors.white,
    },

    cardPressed: {
      opacity:
        0.82,
    },

    /*
     * ===================================================
     * IMAGEN
     * ===================================================
     */

    imageContainer: {
      width:
        "100%",

      height:
        142,

      overflow:
        "hidden",

      backgroundColor:
        "#F4F3F6",
    },

    image: {
      width:
        "100%",

      height:
        "100%",
    },

    imagePlaceholder: {
      flex:
        1,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * CONTENIDO
     * ===================================================
     */

    content: {
      minHeight:
        91,

      paddingHorizontal:
        10,

      paddingTop:
        9,

      paddingBottom:
        9,
    },

    productName: {
      fontSize:
        12.5,

      lineHeight:
        16,

      color:
        Theme.colors.text,
    },

    storeName: {
      marginTop:
        2,

      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * PRECIO
     * ===================================================
     */

    bottomRow: {
      flex:
        1,

      marginTop:
        8,

      flexDirection:
        "row",

      alignItems:
        "flex-end",

      justifyContent:
        "space-between",

      gap:
        6,
    },

    priceArea: {
      flex:
        1,

      minWidth:
        0,
    },

    price: {
      fontSize:
        12,

      lineHeight:
        16,

      color:
        Theme.colors.text,
    },

    oldPrice: {
      marginTop:
        1,

      fontSize:
        9,

      lineHeight:
        12,

      color:
        Theme.colors.textMuted,

      textDecorationLine:
        "line-through",
    },

    /*
     * ===================================================
     * AGREGAR
     * ===================================================
     */

    addButton: {
      width:
        34,

      height:
        34,

      borderWidth:
        1,

      borderColor:
        "#DED5FF",

      borderRadius:
        17,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    addButtonPressed: {
      backgroundColor:
        Theme.colors.catback,
    },

    addButtonDisabled: {
      opacity:
        0.45,
    },

    pressed: {
      opacity:
        0.65,
    },
  });