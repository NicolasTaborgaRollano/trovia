import {
  Animated,
  Dimensions,
  Image,
  PanResponder,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  useMemo,
  useRef,
} from "react";

import {
  Bike,
  ChevronRight,
  Info,
  MapPin,
  Package,
  Store,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  ProductInfoItem,
} from "@/features/seguimiento/components/ProductInfo";

interface TrackingBottomSheetProps {
  repartidorNombre?:
    | string
    | null;

  repartidorTelefono?:
    | string
    | null;

  direccion: string;

  referencia?:
    | string
    | null;

  productos?:
    ProductInfoItem[];
}

/*
 * =======================================================
 * HELPERS
 * =======================================================
 */

function clamp(
  value: number,
  min: number,
  max: number
) {
  return Math.min(
    Math.max(
      value,
      min
    ),
    max
  );
}

function getNearestSnapIndex(
  value: number,
  points: number[]
) {
  let nearestIndex = 0;

  let nearestDistance =
    Math.abs(
      points[0] -
        value
    );

  for (
    let index = 1;
    index <
    points.length;
    index++
  ) {
    const distance =
      Math.abs(
        points[index] -
          value
      );

    if (
      distance <
      nearestDistance
    ) {
      nearestDistance =
        distance;

      nearestIndex =
        index;
    }
  }

  return nearestIndex;
}

function formatPrice(
  value: number
) {
  return value.toFixed(
    2
  );
}

/*
 * =======================================================
 * COMPONENT
 * =======================================================
 */

export function TrackingBottomSheet({
  repartidorNombre,
  direccion,
  referencia,
  productos = [],
}: TrackingBottomSheetProps) {
  const screenHeight =
    Dimensions.get(
      "window"
    ).height;

  /*
   * =====================================================
   * ALTURAS
   * =====================================================
   */

  const EXPANDED_HEIGHT =
    Math.min(
      screenHeight *
        0.8,
      470
    );

  const MID_HEIGHT =
    Math.min(
      screenHeight *
        0.31,
      260
    );

  const COLLAPSED_HEIGHT =
    42;

  const snapHeights =
    useMemo(
      () => [
        COLLAPSED_HEIGHT,
        MID_HEIGHT,
        EXPANDED_HEIGHT,
      ],
      [
        COLLAPSED_HEIGHT,
        MID_HEIGHT,
        EXPANDED_HEIGHT,
      ]
    );

  /*
   * =====================================================
   * ANIMACIÓN
   * =====================================================
   */

  const sheetHeight =
    useRef(
      new Animated.Value(
        MID_HEIGHT
      )
    ).current;

  const lastHeight =
    useRef(
      MID_HEIGHT
    );

  function animateTo(
    height: number
  ) {
    lastHeight.current =
      height;

    Animated.spring(
      sheetHeight,
      {
        toValue:
          height,

        useNativeDriver:
          false,

        damping:
          22,

        stiffness:
          180,

        mass:
          0.9,
      }
    ).start();
  }

  /*
   * =====================================================
   * GESTOS
   * =====================================================
   */

  const panResponder =
    useRef(
      PanResponder.create({
        onMoveShouldSetPanResponder:
          (
            _,
            gesture
          ) => {
            return (
              Math.abs(
                gesture.dy
              ) > 4
            );
          },

        onPanResponderGrant:
          () => {
            sheetHeight.stopAnimation(
              (
                value: number
              ) => {
                lastHeight.current =
                  value;
              }
            );
          },

        onPanResponderMove:
          (
            _,
            gesture
          ) => {
            const nextHeight =
              clamp(
                lastHeight.current -
                  gesture.dy,

                COLLAPSED_HEIGHT,

                EXPANDED_HEIGHT
              );

            sheetHeight.setValue(
              nextHeight
            );
          },

        onPanResponderRelease:
          (
            _,
            gesture
          ) => {
            const finalHeight =
              clamp(
                lastHeight.current -
                  gesture.dy,

                COLLAPSED_HEIGHT,

                EXPANDED_HEIGHT
              );

            const currentIndex =
              getNearestSnapIndex(
                lastHeight.current,
                snapHeights
              );

            if (
              gesture.dy >
                160 ||
              gesture.vy >
                1.4
            ) {
              animateTo(
                COLLAPSED_HEIGHT
              );

              return;
            }

            if (
              gesture.dy >
                35 ||
              gesture.vy >
                0.35
            ) {
              const nextIndex =
                Math.max(
                  currentIndex -
                    1,
                  0
                );

              animateTo(
                snapHeights[
                  nextIndex
                ]
              );

              return;
            }

            if (
              gesture.dy <
                -160 ||
              gesture.vy <
                -1.4
            ) {
              animateTo(
                EXPANDED_HEIGHT
              );

              return;
            }

            if (
              gesture.dy <
                -35 ||
              gesture.vy <
                -0.35
            ) {
              const nextIndex =
                Math.min(
                  currentIndex +
                    1,

                  snapHeights.length -
                    1
                );

              animateTo(
                snapHeights[
                  nextIndex
                ]
              );

              return;
            }

            const nearestIndex =
              getNearestSnapIndex(
                finalHeight,
                snapHeights
              );

            animateTo(
              snapHeights[
                nearestIndex
              ]
            );
          },

        onPanResponderTerminate:
          (
            _,
            gesture
          ) => {
            const finalHeight =
              clamp(
                lastHeight.current -
                  gesture.dy,

                COLLAPSED_HEIGHT,

                EXPANDED_HEIGHT
              );

            const nearestIndex =
              getNearestSnapIndex(
                finalHeight,
                snapHeights
              );

            animateTo(
              snapHeights[
                nearestIndex
              ]
            );
          },
      })
    ).current;

  /*
   * =====================================================
   * PRODUCTOS
   * =====================================================
   */

  const productoPrincipal =
    productos[0];

  const productosExtra =
    Math.max(
      productos.length -
        1,
      0
    );

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          height:
            sheetHeight,
        },
      ]}
    >
      <View
        style={
          styles.dragArea
        }
        {...panResponder.panHandlers}
      >
        <View
          style={
            styles.handle
          }
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        bounces={
          false
        }
        contentContainerStyle={
          styles.content
        }
      >
        {/*
         * =============================================
         * HEADER
         * =============================================
         */}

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
            Delivery
          </AppText>

          <View
            style={
              styles.statusBadge
            }
          >
            <Bike
              size={18}
              color={
                Theme.colors.primary
              }
            />

            <AppText
              weight="bold"
              style={
                styles.statusText
              }
            >
              {repartidorNombre
                ? "Repartidor asignado"
                : "Pendiente de repartidor"}
            </AppText>
          </View>
        </View>

        {/*
         * =============================================
         * REPARTIDOR
         * =============================================
         */}

        {!repartidorNombre ? (
          <View
            style={
              styles.infoCard
            }
          >
            <View
              style={
                styles.infoIcon
              }
            >
              <Info
                size={21}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <View
              style={
                styles.infoContent
              }
            >
              <AppText
                weight="bold"
                style={
                  styles.infoTitle
                }
              >
                Todavía no se asignó un repartidor.
              </AppText>

              <AppText
                style={
                  styles.infoDescription
                }
              >
                Te avisaremos cuando tu pedido esté en camino.
              </AppText>
            </View>
          </View>
        ) : (
          <View
            style={
              styles.infoCard
            }
          >
            <View
              style={
                styles.infoIcon
              }
            >
              <Bike
                size={21}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <View
              style={
                styles.infoContent
              }
            >
              <AppText
                weight="bold"
                style={
                  styles.infoTitle
                }
              >
                {
                  repartidorNombre
                }
              </AppText>

              <AppText
                style={
                  styles.infoDescription
                }
              >
                Repartidor asignado a tu pedido.
              </AppText>
            </View>
          </View>
        )}

        {/*
         * =============================================
         * DIRECCIÓN
         * =============================================
         */}

        <View
          style={
            styles.detailRow
          }
        >
          <View
            style={
              styles.detailIcon
            }
          >
            <MapPin
              size={23}
              color={
                Theme.colors.primary
              }
            />
          </View>

          <View
            style={
              styles.detailContent
            }
          >
            <AppText
              style={
                styles.detailLabel
              }
            >
              Entrega en
            </AppText>

            <AppText
              numberOfLines={1}
              weight="bold"
              style={
                styles.detailTitle
              }
            >
              {
                direccion
              }
            </AppText>

            {referencia ? (
              <AppText
                numberOfLines={1}
                style={
                  styles.detailSubtitle
                }
              >
                {
                  referencia
                }
              </AppText>
            ) : null}
          </View>

          <ChevronRight
            size={21}
            color={
              Theme.colors.textMuted
            }
          />
        </View>

        {/*
         * =============================================
         * PRODUCTO
         * =============================================
         */}

        {productoPrincipal ? (
          <View
            style={
              styles.productRow
            }
          >
            <View
              style={
                styles.mediaContainer
              }
            >
              {productoPrincipal.imagenUrl ? (
                <Image
                  source={{
                    uri:
                      productoPrincipal.imagenUrl,
                  }}
                  resizeMode="cover"
                  style={
                    styles.mediaImage
                  }
                />
              ) : (
                <Package
                  size={23}
                  color={
                    Theme.colors.primary
                  }
                  strokeWidth={1.8}
                />
              )}
            </View>

            <View
              style={
                styles.productContent
              }
            >
              <AppText
                style={
                  styles.mediaLabel
                }
              >
                Producto
              </AppText>

              <AppText
                numberOfLines={1}
                weight="bold"
                style={
                  styles.mediaTitle
                }
              >
                {
                  productoPrincipal.nombre
                }
              </AppText>

              <View
                style={
                  styles.productMeta
                }
              >
                <View
                  style={
                    styles.quantityBadge
                  }
                >
                  <AppText
                    weight="bold"
                    style={
                      styles.quantityText
                    }
                  >
                    {
                      productoPrincipal.cantidad
                    }
                    {" ×"}
                  </AppText>
                </View>

                {productoPrincipal.precioUnitario !==
                  null &&
                productoPrincipal.precioUnitario !==
                  undefined ? (
                  <AppText
                    weight="bold"
                    style={
                      styles.productPrice
                    }
                  >
                    Bs{" "}
                    {formatPrice(
                      productoPrincipal.precioUnitario
                    )}
                  </AppText>
                ) : null}
              </View>

              {productosExtra >
              0 ? (
                <AppText
                  style={
                    styles.extraProducts
                  }
                >
                  +
                  {
                    productosExtra
                  }{" "}
                  producto
                  {productosExtra >
                  1
                    ? "s"
                    : ""}{" "}
                  más
                </AppText>
              ) : null}
            </View>

            <View
              style={
                styles.chevronContainer
              }
            >
              <ChevronRight
                size={21}
                color={
                  Theme.colors.textMuted
                }
              />
            </View>
          </View>
        ) : null}

        {/*
         * =============================================
         * TIENDA
         * =============================================
         */}

        {productoPrincipal?.comercio ? (
          <View
            style={
              styles.storeRow
            }
          >
            <View
              style={
                styles.mediaContainer
              }
            >
              {productoPrincipal.comercioImagenUrl ? (
                <Image
                  source={{
                    uri:
                      productoPrincipal.comercioImagenUrl,
                  }}
                  resizeMode="cover"
                  style={
                    styles.mediaImage
                  }
                />
              ) : (
                <Store
                  size={23}
                  color={
                    Theme.colors.primary
                  }
                  strokeWidth={1.8}
                />
              )}
            </View>

            <View
              style={
                styles.storeContent
              }
            >
              <AppText
                style={
                  styles.mediaLabel
                }
              >
                Tienda
              </AppText>

              <AppText
                numberOfLines={1}
                weight="bold"
                style={
                  styles.mediaTitle
                }
              >
                {
                  productoPrincipal.comercio
                }
              </AppText>

              <AppText
                numberOfLines={1}
                style={
                  styles.storeSubtitle
                }
              >
                Tienda de tu pedido
              </AppText>
            </View>

            <View
              style={
                styles.chevronContainer
              }
            >
              <ChevronRight
                size={21}
                color={
                  Theme.colors.textMuted
                }
              />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </Animated.View>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    sheet: {
      position:
        "absolute",

      left: 0,

      right: 0,

      bottom: 0,

      zIndex: 2000,

      backgroundColor:
        Theme.colors.white,

      borderTopLeftRadius:
        26,

      borderTopRightRadius:
        26,

      shadowColor:
        "#000000",

      shadowOffset: {
        width: 0,
        height: -4,
      },

      shadowOpacity:
        0.12,

      shadowRadius:
        14,

      elevation: 14,

      overflow:
        "hidden",
    },

    /*
     * ===================================================
     * DRAG
     * ===================================================
     */

    dragArea: {
      height: 42,

      flexShrink: 0,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Theme.colors.white,
    },

    handle: {
      width: 54,

      height: 5,

      borderRadius:
        999,

      backgroundColor:
        "#B9BBC6",
    },

    /*
     * ===================================================
     * CONTENT
     * ===================================================
     */

    content: {
      paddingHorizontal:
        18,

      paddingBottom:
        38,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      marginBottom:
        16,
    },

    title: {
      fontSize: 22,

      lineHeight: 27,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * STATUS
     * ===================================================
     */

    statusBadge: {
      minHeight: 38,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 7,

      paddingHorizontal:
        13,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,
    },

    statusText: {
      fontSize: 11,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * INFO
     * ===================================================
     */

    infoCard: {
      flexDirection:
        "row",

      alignItems:
        "center",

      padding: 14,

      borderRadius:
        16,

      marginBottom: 8,

      backgroundColor:
        Theme.colors.catback,
    },

    infoIcon: {
      width: 42,

      height: 42,

      borderRadius:
        12,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Theme.colors.white,

      marginRight: 12,
    },

    infoContent: {
      flex: 1,

      minWidth: 0,
    },

    infoTitle: {
      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.text,
    },

    infoDescription: {
      marginTop: 3,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * DIRECCIÓN
     * ===================================================
     */

    detailRow: {
      minHeight: 82,

      flexDirection:
        "row",

      alignItems:
        "center",

      borderBottomWidth:
        1,

      borderBottomColor:
        Theme.colors.border,
    },

    detailIcon: {
      width: 50,

      height: 50,

      borderRadius:
        15,

      alignItems:
        "center",

      justifyContent:
        "center",

      marginRight: 12,

      backgroundColor:
        Theme.colors.catback,
    },

    detailContent: {
      flex: 1,

      minWidth: 0,

      paddingRight: 8,
    },

    detailLabel: {
      marginBottom: 2,

      fontSize: 10,

      lineHeight: 14,

      color:
        Theme.colors
          .textMuted,
    },

    detailTitle: {
      fontSize: 14,

      lineHeight: 19,

      color:
        Theme.colors.text,
    },

    detailSubtitle: {
      marginTop: 2,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * PRODUCTO
     * MISMA ALTURA QUE DIRECCIÓN
     * ===================================================
     */

    productRow: {
      width: "100%",

      minHeight: 82,

      paddingVertical: 8,

      flexDirection:
        "row",

      alignItems:
        "center",

      borderBottomWidth:
        1,

      borderBottomColor:
        Theme.colors.border,
    },

    /*
     * ===================================================
     * TIENDA
     * MISMA ALTURA QUE DIRECCIÓN
     * ===================================================
     */

    storeRow: {
      width: "100%",

      minHeight: 82,

      paddingVertical: 8,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    /*
     * ===================================================
     * IMAGEN PRODUCTO / TIENDA
     * IGUAL QUE ICONO DE DIRECCIÓN
     * ===================================================
     */

    mediaContainer: {
      width: 50,

      height: 50,

      marginRight: 12,

      borderRadius: 15,

      overflow:
        "hidden",

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    mediaImage: {
      width: "100%",

      height: "100%",
    },

    productContent: {
      flex: 1,

      minWidth: 0,

      paddingRight: 8,
    },

    storeContent: {
      flex: 1,

      minWidth: 0,

      paddingRight: 8,
    },

    /*
     * ===================================================
     * TEXTOS
     * MISMO TAMAÑO QUE DIRECCIÓN
     * ===================================================
     */

    mediaLabel: {
      marginBottom: 2,

      fontSize: 10,

      lineHeight: 14,

      color:
        Theme.colors.textMuted,
    },

    mediaTitle: {
      fontSize: 14,

      lineHeight: 19,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * PRODUCT META
     * ===================================================
     */

    productMeta: {
      marginTop: 4,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 9,
    },

    quantityBadge: {
      minWidth: 38,

      height: 24,

      paddingHorizontal:
        8,

      borderRadius: 8,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    quantityText: {
      fontSize: 10,

      lineHeight: 13,

      color:
        Theme.colors.primary,
    },

    productPrice: {
      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors.text,
    },

    extraProducts: {
      marginTop: 4,

      fontSize: 10,

      lineHeight: 14,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * TIENDA
     * ===================================================
     */

    storeSubtitle: {
      marginTop: 2,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * CHEVRON
     * ===================================================
     */

    chevronContainer: {
      width: 28,

      alignItems:
        "flex-end",

      justifyContent:
        "center",
    },
  });