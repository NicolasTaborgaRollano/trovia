import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  CarritoProducto,
} from "@/features/home/services/carrito.services";

interface CartProductCardProps {
  producto: CarritoProducto;

  actualizando: boolean;

  onPress: (
    productoId: string
  ) => void;

  onCambiarCantidad: (
    producto: CarritoProducto,
    nuevaCantidad: number
  ) => void;

  onEliminar: (
    varianteId: string
  ) => void;
}

export function CartProductCard({
  producto,
  actualizando,
  onPress,
  onCambiarCantidad,
  onEliminar,
}: CartProductCardProps) {
  /*
   * =====================================================
   * PRECIO
   * =====================================================
   */

  const tieneOferta =
    producto.precio_oferta !==
    null;

  const precioUnitario =
    tieneOferta
      ? Number(
          producto.precio_oferta
        )
      : Number(
          producto.precio ??
            0
        );

  const precioTotal =
    precioUnitario *
    producto.cantidad;
  const stockLimitReached =
    producto.inventario_controlado &&
    producto.cantidad >= producto.stock;

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.card
      }
    >
      {/* ===============================================
       * IMAGEN
       * =============================================== */}

      <Pressable
        onPress={() =>
          onPress(
            producto.id
          )
        }
        style={({
          pressed,
        }) => [
          styles.imagePressable,

          pressed &&
            styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Ver ${producto.nombre}`}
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
                Theme.colors.textMuted
              }
              strokeWidth={1.7}
            />
          </View>
        )}
      </Pressable>

      {/* ===============================================
       * INFORMACIÓN
       * =============================================== */}

      <View
        style={
          styles.info
        }
      >
        {/* =============================================
         * TOP
         * ============================================= */}

        <View
          style={
            styles.top
          }
        >
          <Pressable
            onPress={() =>
              onPress(
                producto.id
              )
            }
            style={({
              pressed,
            }) => [
              styles.titleArea,

              pressed &&
                styles.textPressed,
            ]}
          >
            <AppText
              weight="bold"
              numberOfLines={2}
              style={
                styles.name
              }
            >
              {
                producto.nombre
              }
            </AppText>

            <AppText
              numberOfLines={1}
              style={
                styles.store
              }
            >
              {
                producto.comercio
              }
            </AppText>
          </Pressable>

          {/* ===========================================
           * ELIMINAR
           * =========================================== */}

          <Pressable
            disabled={
              actualizando
            }
            onPress={() =>
              onEliminar(
                producto.variante_id
              )
            }
            accessibilityRole="button"
            accessibilityLabel={`Eliminar ${producto.nombre}`}
            style={({
              pressed,
            }) => [
              styles.deleteButton,

              pressed &&
                !actualizando &&
                styles.deletePressed,

              actualizando &&
                styles.disabled,
            ]}
          >
            <Trash2
              size={18}
              color="#697087"
              strokeWidth={2}
            />
          </Pressable>
        </View>

        {/* =============================================
         * OFERTA
         * ============================================= */}

        {tieneOferta ? (
          <View
            style={
              styles.offerBadge
            }
          >
            <AppText
              weight="medium"
              style={
                styles.offerText
              }
            >
              Oferta
            </AppText>
          </View>
        ) : null}

        {/* =============================================
         * CANTIDAD + PRECIO
         * ============================================= */}

        <View
          style={
            styles.bottom
          }
        >
          {/* ===========================================
           * CANTIDAD
           * =========================================== */}

          <View
            style={
              styles.quantityContainer
            }
          >
            <Pressable
              disabled={
                actualizando ||
                producto.cantidad <=
                  1
              }
              onPress={() =>
                onCambiarCantidad(
                  producto,
                  producto.cantidad -
                    1
                )
              }
              style={[
                styles.quantityButton,

                producto.cantidad <=
                  1 &&
                  styles.quantityButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Disminuir cantidad"
            >
              <Minus
                size={17}
                color={
                  producto.cantidad <=
                  1
                    ? "#B4B5C0"
                    : Theme.colors.primary
                }
                strokeWidth={2.2}
              />
            </Pressable>

            {/* =========================================
             * VALOR
             * ========================================= */}

            <View
              style={
                styles.quantityValue
              }
            >
              {actualizando ? (
                <ActivityIndicator
                  size="small"
                  color={
                    Theme.colors.primary
                  }
                />
              ) : (
                <AppText
                  weight="bold"
                  style={
                    styles.quantityText
                  }
                >
                  {
                    producto.cantidad
                  }
                </AppText>
              )}
            </View>

            {/* =========================================
             * SUMAR
             * ========================================= */}

            <Pressable
              disabled={
                actualizando || stockLimitReached
              }
              onPress={() =>
                onCambiarCantidad(
                  producto,
                  producto.cantidad +
                    1
                )
              }
              style={
                [
                  styles.quantityButton,
                  stockLimitReached && styles.quantityButtonDisabled,
                ]
              }
              accessibilityRole="button"
              accessibilityLabel={
                stockLimitReached
                  ? "Se alcanzó el stock disponible"
                  : "Aumentar cantidad"
              }
            >
              <Plus
                size={19}
                color={
                  stockLimitReached
                    ? "#B4B5C0"
                    : Theme.colors.primary
                }
                strokeWidth={2.3}
              />
            </Pressable>
          </View>

          {/* ===========================================
           * PRECIO
           * =========================================== */}

          <View
            style={
              styles.priceArea
            }
          >
            {tieneOferta &&
            producto.precio !==
              null ? (
              <AppText
                numberOfLines={1}
                style={
                  styles.originalPrice
                }
              >
                Bs{" "}
                {(
                  Number(
                    producto.precio
                  ) *
                  producto.cantidad
                ).toFixed(
                  2
                )}
              </AppText>
            ) : null}

            <AppText
              weight="bold"
              numberOfLines={1}
              style={
                styles.price
              }
            >
              Bs{" "}
              {precioTotal.toFixed(
                2
              )}
            </AppText>
          </View>
        </View>
      </View>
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
    card: {
      width:
        "100%",

      minHeight:
        154,

      marginBottom:
        10,

      padding:
        10,

      flexDirection:
        "row",

      borderWidth:
        1,

      borderColor:
        "#F0EDF8",

      borderRadius:
        23,

      backgroundColor:
        Theme.colors.white,

      shadowColor:
        "#1E123A",

      shadowOffset: {
        width:
          0,

        height:
          5,
      },

      shadowOpacity:
        0.045,

      shadowRadius:
        14,

      elevation:
        2,
    },

    /*
     * ===================================================
     * IMAGEN
     * ===================================================
     */

    imagePressable: {
      width:
        112,

      minHeight:
        134,

      borderRadius:
        17,

      overflow:
        "hidden",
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

      backgroundColor:
        "#F4F3F6",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * INFORMACIÓN
     * ===================================================
     */

    info: {
      flex:
        1,

      minWidth:
        0,

      paddingLeft:
        14,

      paddingTop:
        1,

      paddingBottom:
        2,

      justifyContent:
        "space-between",
    },

    /*
     * ===================================================
     * TOP
     * ===================================================
     */

    top: {
      flexDirection:
        "row",

      alignItems:
        "flex-start",
    },

    titleArea: {
      flex:
        1,

      minWidth:
        0,

      paddingRight:
        4,
    },

    name: {
      fontSize:
        16,

      lineHeight:
        20,

      color:
        Theme.colors.text,
    },

    store: {
      marginTop:
        4,

      fontSize:
        12.5,

      lineHeight:
        17,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * ELIMINAR
     * ===================================================
     */

    deleteButton: {
      width:
        32,

      height:
        32,

      borderRadius:
        9,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    deletePressed: {
      backgroundColor:
        "#F5F3FA",
    },

    /*
     * ===================================================
     * OFERTA
     * ===================================================
     */

    offerBadge: {
      alignSelf:
        "flex-start",

      minHeight:
        28,

      marginTop:
        7,

      paddingHorizontal:
        11,

      borderRadius:
        14,

      backgroundColor:
        "#FDEBED",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    offerText: {
      fontSize:
        11,

      lineHeight:
        14,

      color:
        "#E34E61",
    },

    /*
     * ===================================================
     * BOTTOM
     * ===================================================
     */

    bottom: {
      width:
        "100%",

      marginTop:
        8,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        8,
    },

    /*
     * ===================================================
     * CANTIDAD
     * ===================================================
     */

    quantityContainer: {
      height:
        38,

      overflow:
        "hidden",

      flexDirection:
        "row",

      alignItems:
        "center",

      borderWidth:
        1,

      borderColor:
        "#EEEAFB",

      borderRadius:
        12,

      backgroundColor:
        "#F8F6FF",
    },

    quantityButton: {
      width:
        36,

      height:
        38,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    quantityButtonDisabled: {
      opacity:
        0.65,
    },

    quantityValue: {
      width:
        38,

      height:
        38,

      borderLeftWidth:
        1,

      borderRightWidth:
        1,

      borderColor:
        "#EEEAFB",

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    quantityText: {
      fontSize:
        15,

      lineHeight:
        18,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * PRECIO
     * ===================================================
     */

    priceArea: {
      flexShrink:
        0,

      alignItems:
        "flex-end",
    },

    originalPrice: {
      marginBottom:
        1,

      fontSize:
        10,

      lineHeight:
        13,

      color:
        Theme.colors.textMuted,

      textDecorationLine:
        "line-through",
    },

    price: {
      fontSize:
        14,

      lineHeight:
        21,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * STATES
     * ===================================================
     */

    pressed: {
      opacity:
        0.85,
    },

    textPressed: {
      opacity:
        0.7,
    },

    disabled: {
      opacity:
        0.5,
    },
  });
