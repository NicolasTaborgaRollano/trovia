import {
  Image,
  StyleSheet,
  View,
} from "react-native";

import {
  Package,
  Store,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export interface ProductInfoItem {
  id: string;

  nombre: string;

  cantidad: number;

  imagenUrl?:
    | string
    | null;

  comercio?:
    | string
    | null;

  comercioImagenUrl?:
    | string
    | null;

  precioUnitario?:
    | number
    | null;
}

interface ProductInfoProps {
  productos:
    ProductInfoItem[];
}

export function ProductInfo({
  productos,
}: ProductInfoProps) {
  if (
    productos.length === 0
  ) {
    return null;
  }

  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * =================================================
       * TÍTULO
       * =================================================
       */}

      <AppText
        weight="bold"
        style={
          styles.sectionTitle
        }
      >
        Productos
      </AppText>

      {/*
       * =================================================
       * PRODUCTOS
       * =================================================
       */}

      <View
        style={
          styles.productsList
        }
      >
        {productos.map(
          (
            producto
          ) => {
            const totalProducto =
              producto.precioUnitario !==
                null &&
              producto.precioUnitario !==
                undefined
                ? producto.precioUnitario *
                  producto.cantidad
                : null;

            return (
              <View
                key={
                  producto.id
                }
                style={
                  styles.productCard
                }
              >
                {/*
                 * =======================================
                 * PRODUCTO
                 * =======================================
                 */}

                <View
                  style={
                    styles.productTop
                  }
                >
                  {/*
                   * FOTO PRODUCTO
                   */}

                  <View
                    style={
                      styles.productImageContainer
                    }
                  >
                    {producto.imagenUrl ? (
                      <Image
                        source={{
                          uri:
                            producto.imagenUrl,
                        }}
                        resizeMode="cover"
                        style={
                          styles.productImage
                        }
                      />
                    ) : (
                      <Package
                        size={29}
                        color={
                          Theme.colors
                            .primary
                        }
                        strokeWidth={
                          1.8
                        }
                      />
                    )}
                  </View>

                  {/*
                   * INFORMACIÓN PRODUCTO
                   */}

                  <View
                    style={
                      styles.productContent
                    }
                  >
                    <AppText
                      weight="bold"
                      numberOfLines={
                        2
                      }
                      style={
                        styles.productName
                      }
                    >
                      {
                        producto.nombre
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
                            producto.cantidad
                          }
                          {" ×"}
                        </AppText>
                      </View>

                      {producto.precioUnitario !==
                        null &&
                      producto.precioUnitario !==
                        undefined ? (
                        <View
                          style={
                            styles.unitPriceBox
                          }
                        >
                          <AppText
                            style={
                              styles.unitPriceLabel
                            }
                          >
                            Precio
                          </AppText>

                          <AppText
                            weight="bold"
                            style={
                              styles.unitPrice
                            }
                          >
                            Bs{" "}
                            {formatPrice(
                              producto.precioUnitario
                            )}
                          </AppText>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>

                {/*
                 * =======================================
                 * TIENDA
                 * =======================================
                 */}

                {producto.comercio ? (
                  <>
                    <View
                      style={
                        styles.divider
                      }
                    />

                    <View
                      style={
                        styles.storeRow
                      }
                    >
                      <View
                        style={
                          styles.storeImageContainer
                        }
                      >
                        {producto.comercioImagenUrl ? (
                          <Image
                            source={{
                              uri:
                                producto.comercioImagenUrl,
                            }}
                            resizeMode="cover"
                            style={
                              styles.storeImage
                            }
                          />
                        ) : (
                          <Store
                            size={18}
                            color={
                              Theme.colors
                                .primary
                            }
                            strokeWidth={
                              1.8
                            }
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
                            styles.storeLabel
                          }
                        >
                          Tienda
                        </AppText>

                        <AppText
                          weight="bold"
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
                      </View>

                      {totalProducto !==
                        null && (
                        <View
                          style={
                            styles.totalArea
                          }
                        >
                          <AppText
                            style={
                              styles.totalLabel
                            }
                          >
                            Total
                          </AppText>

                          <AppText
                            weight="bold"
                            style={
                              styles.totalPrice
                            }
                          >
                            Bs{" "}
                            {formatPrice(
                              totalProducto
                            )}
                          </AppText>
                        </View>
                      )}
                    </View>
                  </>
                ) : totalProducto !==
                  null ? (
                  <>
                    <View
                      style={
                        styles.divider
                      }
                    />

                    <View
                      style={
                        styles.totalOnlyRow
                      }
                    >
                      <AppText
                        style={
                          styles.totalLabel
                        }
                      >
                        Total
                      </AppText>

                      <AppText
                        weight="bold"
                        style={
                          styles.totalPrice
                        }
                      >
                        Bs{" "}
                        {formatPrice(
                          totalProducto
                        )}
                      </AppText>
                    </View>
                  </>
                ) : null}
              </View>
            );
          }
        )}
      </View>
    </View>
  );
}

/*
 * =======================================================
 * PRECIO
 * =======================================================
 */

function formatPrice(
  price: number
) {
  return price.toFixed(
    2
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
      width: "100%",
    },

    /*
     * ===================================================
     * TITLE
     * ===================================================
     */

    sectionTitle: {
      marginBottom: 12,

      fontSize: 17,

      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    productsList: {
      width: "100%",

      gap: 11,
    },

    /*
     * ===================================================
     * CARD
     * ===================================================
     */

    productCard: {
      width: "100%",

      padding: 12,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 18,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * PRODUCT
     * ===================================================
     */

    productTop: {
      width: "100%",

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    productImageContainer: {
      width: 78,

      height: 78,

      marginRight: 13,

      borderRadius: 16,

      overflow:
        "hidden",

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    productImage: {
      width: "100%",

      height: "100%",
    },

    productContent: {
      flex: 1,

      minWidth: 0,
    },

    productName: {
      fontSize: 14,

      lineHeight: 19,

      color:
        Theme.colors.text,
    },

    productMeta: {
      marginTop: 10,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap: 10,
    },

    /*
     * ===================================================
     * QUANTITY
     * ===================================================
     */

    quantityBadge: {
      minWidth: 42,

      height: 28,

      paddingHorizontal: 10,

      borderRadius: 9,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    quantityText: {
      fontSize: 10.5,

      lineHeight: 14,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * UNIT PRICE
     * ===================================================
     */

    unitPriceBox: {
      flex: 1,

      alignItems:
        "flex-end",
    },

    unitPriceLabel: {
      fontSize: 8.5,

      lineHeight: 11,

      color:
        Theme.colors
          .textMuted,
    },

    unitPrice: {
      marginTop: 1,

      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * DIVIDER
     * ===================================================
     */

    divider: {
      width: "100%",

      height: 1,

      marginVertical: 11,

      backgroundColor:
        Theme.colors.border,
    },

    /*
     * ===================================================
     * STORE
     * ===================================================
     */

    storeRow: {
      width: "100%",

      minHeight: 42,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    storeImageContainer: {
      width: 38,

      height: 38,

      marginRight: 9,

      borderRadius: 11,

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

    storeImage: {
      width: "100%",

      height: "100%",
    },

    storeContent: {
      flex: 1,

      minWidth: 0,
    },

    storeLabel: {
      fontSize: 8.5,

      lineHeight: 11,

      color:
        Theme.colors
          .textMuted,
    },

    storeName: {
      marginTop: 1,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * TOTAL
     * ===================================================
     */

    totalArea: {
      marginLeft: 10,

      alignItems:
        "flex-end",
    },

    totalLabel: {
      fontSize: 8.5,

      lineHeight: 11,

      color:
        Theme.colors
          .textMuted,
    },

    totalPrice: {
      marginTop: 1,

      fontSize: 13,

      lineHeight: 17,

      color:
        Theme.colors.primary,
    },

    totalOnlyRow: {
      width: "100%",

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },
  });