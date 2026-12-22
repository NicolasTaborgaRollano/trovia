import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Pencil,
  ShoppingBag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export interface OrderSummaryItem {
  id: string;

  nombre: string;

  comercio?: string | null;

  imagenUrl?: string | null;

  cantidad: number;

  precioUnitario: number;
}

interface OrderSummaryCardProps {
  items: OrderSummaryItem[];

  subtotal: number;

  envio?: number;

  total: number;

  onEdit?: () => void;

  totalLabel?: string;
}

function formatPrice(
  value: number
) {
  return `Bs ${value.toFixed(
    2
  )}`;
}

export function OrderSummaryCard({
  items,
  subtotal,
  envio = 0,
  total,
  onEdit,
  totalLabel = "Total",
}: OrderSummaryCardProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * =================================================
       * HEADER
       * =================================================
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
          Resumen del pedido
        </AppText>

        {onEdit && (
          <Pressable
            onPress={
              onEdit
            }
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Editar pedido"
            style={({
              pressed,
            }) => [
              styles.editButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <Pencil
              size={16}
              color={
                Theme.colors.primary
              }
              strokeWidth={2.2}
            />

            <AppText
              weight="bold"
              style={
                styles.editText
              }
            >
              Editar
            </AppText>
          </Pressable>
        )}
      </View>

      {/*
       * =================================================
       * PRODUCTOS
       * =================================================
       */}

      <View
        style={
          styles.items
        }
      >
        {items.map(
          (
            item,
            index
          ) => {
            const itemTotal =
              item.precioUnitario *
              item.cantidad;

            return (
              <View
                key={
                  item.id
                }
              >
                <View
                  style={
                    styles.productRow
                  }
                >
                  {/*
                   * IMAGEN
                   */}

                  <View
                    style={
                      styles.imageContainer
                    }
                  >
                    {item.imagenUrl ? (
                      <Image
                        source={{
                          uri:
                            item.imagenUrl,
                        }}
                        resizeMode="cover"
                        style={
                          styles.image
                        }
                      />
                    ) : (
                      <ShoppingBag
                        size={25}
                        color={
                          Theme.colors
                            .textMuted
                        }
                        strokeWidth={1.7}
                      />
                    )}
                  </View>

                  {/*
                   * INFORMACIÓN
                   */}

                  <View
                    style={
                      styles.productContent
                    }
                  >
                    <AppText
                      weight="bold"
                      numberOfLines={2}
                      style={
                        styles.productName
                      }
                    >
                      {
                        item.nombre
                      }
                    </AppText>

                    {!!item.comercio && (
                      <AppText
                        numberOfLines={
                          1
                        }
                        style={
                          styles.storeName
                        }
                      >
                        {
                          item.comercio
                        }
                      </AppText>
                    )}
                  </View>

                  {/*
                   * PRECIO
                   */}

                  <View
                    style={
                      styles.productPriceArea
                    }
                  >
                    <AppText
                      weight="medium"
                      style={
                        styles.productPrice
                      }
                    >
                      {formatPrice(
                        itemTotal
                      )}
                    </AppText>

                    <AppText
                      style={
                        styles.quantity
                      }
                    >
                      x
                      {
                        item.cantidad
                      }
                    </AppText>
                  </View>
                </View>

                {index <
                  items.length -
                    1 && (
                  <View
                    style={
                      styles.itemDivider
                    }
                  />
                )}
              </View>
            );
          }
        )}
      </View>

      {/*
       * =================================================
       * SEPARADOR
       * =================================================
       */}

      <View
        style={
          styles.divider
        }
      />

      {/*
       * =================================================
       * SUBTOTAL
       * =================================================
       */}

      <View
        style={
          styles.priceRow
        }
      >
        <AppText
          style={
            styles.priceLabel
          }
        >
          Subtotal
        </AppText>

        <AppText
          weight="medium"
          style={
            styles.priceValue
          }
        >
          {formatPrice(
            subtotal
          )}
        </AppText>
      </View>

      {/*
       * =================================================
       * ENVÍO
       * =================================================
       */}

      <View
        style={[
          styles.priceRow,
          styles.shippingRow,
        ]}
      >
        <AppText
          style={
            styles.priceLabel
          }
        >
          Envío
        </AppText>

        <AppText
          style={
            styles.shippingValue
          }
        >
          {formatPrice(
            envio
          )}
        </AppText>
      </View>

      {/*
       * =================================================
       * TOTAL
       * =================================================
       */}

      <View
        style={
          styles.totalContainer
        }
      >
        <AppText
          weight="bold"
          style={
            styles.totalLabel
          }
        >
          {totalLabel}
        </AppText>

        <AppText
          weight="bold"
          style={
            styles.totalValue
          }
        >
          {formatPrice(
            total
          )}
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingHorizontal: 16,
      paddingTop: 15,
      paddingBottom: 16,

      borderWidth: 1,
      borderColor:
        "#ECE9F2",

      borderRadius: 20,

      backgroundColor:
        Theme.colors.white,

      marginBottom: 14,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      width: "100%",

      marginBottom: 14,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    title: {
      fontSize: 17,
      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    editButton: {
      minHeight: 30,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 5,
    },

    editText: {
      fontSize: 12,
      lineHeight: 16,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * PRODUCTOS
     * ===================================================
     */

    items: {
      width: "100%",
    },

    productRow: {
      width: "100%",

      minHeight: 82,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    imageContainer: {
      width: 72,
      height: 72,

      borderRadius: 14,

      overflow:
        "hidden",

      backgroundColor:
        "#F5F3F8",

      alignItems:
        "center",

      justifyContent:
        "center",

      marginRight: 12,
    },

    image: {
      width: "100%",
      height: "100%",
    },

    productContent: {
      flex: 1,

      minWidth: 0,

      paddingRight: 8,
    },

    productName: {
      fontSize: 14,
      lineHeight: 19,

      color:
        Theme.colors.text,
    },

    storeName: {
      marginTop: 4,

      fontSize: 12,
      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    productPriceArea: {
      minWidth: 78,

      alignItems:
        "flex-end",

      justifyContent:
        "center",
    },

    productPrice: {
      fontSize: 13,
      lineHeight: 18,

      color:
        Theme.colors.text,
    },

    quantity: {
      marginTop: 4,

      fontSize: 11,
      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    itemDivider: {
      height: 1,

      marginVertical: 10,

      backgroundColor:
        "#EEEAF3",
    },

    /*
     * ===================================================
     * TOTALES
     * ===================================================
     */

    divider: {
      height: 1,

      marginTop: 14,
      marginBottom: 13,

      backgroundColor:
        "#EEEAF3",
    },

    priceRow: {
      width: "100%",

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    shippingRow: {
      marginTop: 8,
    },

    priceLabel: {
      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    priceValue: {
      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors.text,
    },

    shippingValue: {
      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * TOTAL
     * ===================================================
     */

    totalContainer: {
      width: "100%",

      minHeight: 52,

      marginTop: 13,

      paddingHorizontal: 13,

      borderRadius: 13,

      backgroundColor:
        Theme.colors.catback,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    totalLabel: {
      fontSize: 18,
      lineHeight: 23,

      color:
        Theme.colors.text,
    },

    totalValue: {
      fontSize: 18,
      lineHeight: 23,

      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity: 0.7,
    },
  });