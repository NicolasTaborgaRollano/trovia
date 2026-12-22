import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Banknote,
  Check,
  ChevronRight,
  FileText,
  Info,
  MapPin,
  Package,
  ShoppingBag,
  Store,
} from "lucide-react-native";

import {
  LinearGradient,
} from "expo-linear-gradient";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  PagoPedido,
} from "@/features/home/services/pedido.services";

/*
 * =======================================================
 * ITEM
 * =======================================================
 */

export interface PaymentSuccessItem {
  id: string;

  nombre: string;

  comercio?: string | null;

  imagenUrl?: string | null;

  cantidad: number;

  precioUnitario: number;
}

/*
 * =======================================================
 * PROPS
 * =======================================================
 */

interface PaymentSuccessProps {
  pedidoId: string;

  total: string;

  pago: PagoPedido;

  subtotal?: number | null;

  envio?: number | null;

  items?: PaymentSuccessItem[];

  fecha?: string | null;

  direccionNombre?: string | null;

  direccionTexto?: string | null;

  direccionReferencia?: string | null;

  tiendaNombre?: string | null;

  tiendaUbicacion?: string | null;

  onTrackOrder: () => void;

  onGoHome: () => void;

  onEditAddress?: () => void;

  onStorePress?: () => void;

  onReceiptPress?: () => void;
}

/*
 * =======================================================
 * PRECIO
 * =======================================================
 */

function formatPrice(
  value: number | string
) {
  const formatted =
    typeof value === "string"
      ? value
      : value.toFixed(2);

  return `Bs ${formatted}`;
}

/*
 * =======================================================
 * COMPONENTE
 * =======================================================
 */

export function PaymentSuccess({
  pedidoId,

  total,

  pago,

  subtotal = null,

  envio = null,

  items = [],

  fecha = null,

  direccionNombre = null,

  direccionTexto = null,

  direccionReferencia = null,

  tiendaNombre = null,

  tiendaUbicacion = null,

  onTrackOrder,

  onGoHome,

  onEditAddress,

  onStorePress,

  onReceiptPress,
}: PaymentSuccessProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * =================================================
       * IR AL INICIO
       * =================================================
       */}

      <View
        style={
          styles.homeRow
        }
      >
        <Pressable
          onPress={
            onGoHome
          }
          hitSlop={10}
          style={({
            pressed,
          }) => [
            styles.homeButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <AppText
            weight="medium"
            style={
              styles.homeText
            }
          >
            Ir al inicio
          </AppText>
        </Pressable>
      </View>

      {/*
       * =================================================
       * PAGO CONFIRMADO
       * =================================================
       */}

      <View
        style={
          styles.successHeader
        }
      >
        <View
          style={
            styles.successOuter
          }
        >
          <View
            style={
              styles.successInner
            }
          >
            <Check
              size={35}
              color="#12A866"
              strokeWidth={3}
            />
          </View>
        </View>

        <AppText
          weight="bold"
          style={
            styles.successTitle
          }
        >
          ¡Pedido confirmado!
        </AppText>

        <AppText
          style={
            styles.successDescription
          }
        >
          Tu pedido ha sido procesado correctamente.
          {"\n"}
          Te avisaremos cuando esté en camino.
        </AppText>
      </View>

      {/*
       * =================================================
       * PROGRESO
       * =================================================
       */}

      <View
        style={
          styles.progressContainer
        }
      >
        <View
          style={
            styles.progressLine
          }
        />

        <View
          style={
            styles.progressActiveLine
          }
        />

        <View
          style={
            styles.progressSteps
          }
        >
          <View
            style={
              styles.progressItem
            }
          >
            <View
              style={
                styles.progressCircleActive
              }
            >
              <Check
                size={13}
                color="#FFFFFF"
                strokeWidth={3}
              />
            </View>

            <AppText
              weight="bold"
              style={
                styles.progressActiveText
              }
            >
              Pedido
              {"\n"}
              recibido
            </AppText>

            <AppText
              style={
                styles.progressTime
              }
            >
              Hoy
            </AppText>
          </View>

          <View
            style={
              styles.progressItem
            }
          >
            <View
              style={
                styles.progressCircle
              }
            />

            <AppText
              style={
                styles.progressText
              }
            >
              En preparación
            </AppText>
          </View>

          <View
            style={
              styles.progressItem
            }
          >
            <View
              style={
                styles.progressCircle
              }
            />

            <AppText
              style={
                styles.progressText
              }
            >
              En camino
            </AppText>
          </View>

          <View
            style={
              styles.progressItem
            }
          >
            <View
              style={
                styles.progressCircle
              }
            />

            <AppText
              style={
                styles.progressText
              }
            >
              Entregado
            </AppText>
          </View>
        </View>
      </View>

      {/*
       * =================================================
       * PEDIDO
       * =================================================
       */}

      <View
        style={
          styles.orderCard
        }
      >
        <View
          style={
            styles.orderIcon
          }
        >
          <Package
            size={23}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.orderContent
          }
        >
          <AppText
            weight="bold"
            numberOfLines={1}
            style={
              styles.orderTitle
            }
          >
            Pedido #{pedidoId}
          </AppText>

          {!!fecha && (
            <AppText
              numberOfLines={1}
              style={
                styles.orderDate
              }
            >
              Realizado el {fecha}
            </AppText>
          )}
        </View>

        <View
          style={
            styles.confirmedBadge
          }
        >
          <AppText
            weight="medium"
            style={
              styles.confirmedText
            }
          >
            Pedido confirmado
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * RESUMEN
       * =================================================
       */}

      {items.length >
        0 && (
        <View
          style={
            styles.summaryCard
          }
        >
          <View
            style={
              styles.summaryHeader
            }
          >
            <AppText
              weight="bold"
              style={
                styles.sectionTitle
              }
            >
              Resumen del pedido
            </AppText>
          </View>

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
                    <View
                      style={
                        styles.productImageContainer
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
                            styles.productImage
                          }
                        />
                      ) : (
                        <ShoppingBag
                          size={24}
                          color={
                            Theme.colors
                              .textMuted
                          }
                          strokeWidth={1.7}
                        />
                      )}
                    </View>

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
                            styles.productStore
                          }
                        >
                          {
                            item.comercio
                          }
                        </AppText>
                      )}
                    </View>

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
                          styles.productQuantity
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
                        styles.productDivider
                      }
                    />
                  )}
                </View>
              );
            }
          )}

          <View
            style={
              styles.summaryDivider
            }
          />

          {subtotal !==
            null && (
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
          )}

          {envio !==
            null && (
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
          )}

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
              Pagarás con
            </AppText>

            <AppText
              style={
                styles.priceValue
              }
            >
              {formatPrice(
                pago.monto_efectivo_cliente
              )}
            </AppText>
          </View>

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
              Cambio
            </AppText>

            <AppText
              style={
                styles.priceValue
              }
            >
              {formatPrice(
                pago.cambio_a_entregar
              )}
            </AppText>
          </View>

          {total !== null && (
            <View
              style={
                styles.totalRow
              }
            >
              <AppText
                weight="bold"
                style={
                  styles.totalLabel
                }
              >
                Total del pedido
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
          )}
        </View>
      )}

      {/*
       * =================================================
       * DIRECCIÓN
       * =================================================
       */}

      {(direccionNombre ||
        direccionTexto ||
        direccionReferencia) && (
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
            <MapPin
              size={21}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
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
                styles.infoLabel
              }
            >
              Información de entrega
            </AppText>

            {!!direccionNombre && (
              <AppText
                weight="medium"
                numberOfLines={1}
                style={
                  styles.infoPrimary
                }
              >
                {
                  direccionNombre
                }
              </AppText>
            )}

            {!!direccionTexto && (
              <AppText
                numberOfLines={1}
                style={
                  styles.infoSecondary
                }
              >
                {
                  direccionTexto
                }
              </AppText>
            )}

            {!!direccionReferencia && (
              <AppText
                numberOfLines={1}
                style={
                  styles.infoSecondary
                }
              >
                {
                  direccionReferencia
                }
              </AppText>
            )}
          </View>

          {!!onEditAddress && (
            <Pressable
              onPress={
                onEditAddress
              }
              style={
                styles.action
              }
            >
              <AppText
                weight="medium"
                style={
                  styles.actionText
                }
              >
                Editar
              </AppText>

              <ChevronRight
                size={17}
                color={
                  Theme.colors.primary
                }
              />
            </Pressable>
          )}
        </View>
      )}

      {/*
       * =================================================
       * MÉTODO DE PAGO
       * =================================================
       */}

      {!!pago && (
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
            <Banknote
              size={22}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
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
                styles.infoLabel
              }
            >
              Método de pago
            </AppText>

            <AppText
              weight="medium"
              style={
                styles.infoPrimary
              }
            >
              Efectivo contra entrega
            </AppText>

            <AppText
              style={
                styles.infoSecondary
              }
            >
              Estado del pago
            </AppText>

            <AppText
              weight="medium"
              style={
                styles.infoPrimary
              }
            >
              {pago.estado_pago === "PENDIENTE"
                ? "Pendiente"
                : pago.estado_pago === "PAGADO"
                  ? "Pagado"
                  : "Anulado"}
            </AppText>
          </View>

          <View
            style={
              styles.cashBadge
            }
          >
            <Banknote
              size={13}
              color="#159A59"
              strokeWidth={2}
            />

            <AppText
              weight="medium"
              style={
                styles.cashBadgeText
              }
            >
              Pago pendiente
            </AppText>
          </View>
        </View>
      )}

      {/*
       * =================================================
       * TIENDA
       * =================================================
       */}

      {!!tiendaNombre && (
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
            <Store
              size={22}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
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
                styles.infoLabel
              }
            >
              Tienda
            </AppText>

            <AppText
              weight="medium"
              numberOfLines={1}
              style={
                styles.infoPrimary
              }
            >
              {tiendaNombre}
            </AppText>

            {!!tiendaUbicacion && (
              <AppText
                numberOfLines={1}
                style={
                  styles.infoSecondary
                }
              >
                {
                  tiendaUbicacion
                }
              </AppText>
            )}
          </View>

          {!!onStorePress && (
            <Pressable
              onPress={
                onStorePress
              }
              style={
                styles.action
              }
            >
              <AppText
                weight="medium"
                style={
                  styles.actionText
                }
              >
                Ver tienda
              </AppText>

              <ChevronRight
                size={17}
                color={
                  Theme.colors.primary
                }
              />
            </Pressable>
          )}
        </View>
      )}

      {/*
       * =================================================
       * AVISO
       * =================================================
       */}

      <View
        style={
          styles.notice
        }
      >
        <Info
          size={22}
          color={
            Theme.colors.primary
          }
          strokeWidth={2}
        />

        <AppText
          style={
            styles.noticeText
          }
        >
          Te notificaremos cuando tu pedido cambie de estado.
        </AppText>
      </View>

      {/*
       * =================================================
       * VER PEDIDO
       * =================================================
       */}

      <Pressable
        onPress={
          onTrackOrder
        }
        style={({
          pressed,
        }) => [
          styles.trackButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <LinearGradient
          colors={[
            "#6714F5",
            "#5600DF",
          ]}
          start={{
            x: 0,
            y: 0.5,
          }}
          end={{
            x: 1,
            y: 0.5,
          }}
          style={
            styles.trackGradient
          }
        >
          <FileText
            size={18}
            color="#FFFFFF"
            strokeWidth={2}
          />

          <AppText
            weight="medium"
            style={
              styles.trackText
            }
          >
            Ver estado del pedido
          </AppText>
        </LinearGradient>
      </Pressable>

      {/*
       * =================================================
       * COMPROBANTE
       * =================================================
       */}

      {!!onReceiptPress && (
        <Pressable
          onPress={
            onReceiptPress
          }
          style={({
            pressed,
          }) => [
            styles.receiptButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <FileText
            size={18}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />

          <AppText
            weight="medium"
            style={
              styles.receiptText
            }
          >
            Descargar comprobante
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",
    },

    /*
     * ===================================================
     * HOME
     * ===================================================
     */

    homeRow: {
      width: "100%",

      minHeight: 30,

      alignItems:
        "flex-end",
    },

    homeButton: {
      paddingVertical: 4,

      paddingHorizontal: 3,
    },

    homeText: {
      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * SUCCESS
     * ===================================================
     */

    successHeader: {
      width: "100%",

      marginTop: -2,

      marginBottom: 17,

      alignItems:
        "center",
    },

    successOuter: {
      width: 72,

      height: 72,

      marginBottom: 8,

      borderRadius: 36,

      backgroundColor:
        "#DDF9EC",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    successInner: {
      width: 53,

      height: 53,

      borderRadius: 27,

      borderWidth: 2,

      borderColor:
        "#BDEED5",

      backgroundColor:
        "#EEFFF7",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    successTitle: {
      fontSize: 22,

      lineHeight: 28,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    successDescription: {
      marginTop: 3,

      fontSize: 10.5,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * PROGRESS
     * ===================================================
     */

    progressContainer: {
      width: "100%",

      minHeight: 91,

      marginBottom: 11,

      position:
        "relative",
    },

    progressLine: {
      position:
        "absolute",

      top: 13,

      left: "12.5%",

      right: "12.5%",

      height: 2,

      backgroundColor:
        "#D9D5E3",
    },

    progressActiveLine: {
      position:
        "absolute",

      top: 13,

      left: "12.5%",

      width: "12%",

      height: 2,

      backgroundColor:
        Theme.colors.primary,
    },

    progressSteps: {
      width: "100%",

      flexDirection:
        "row",
    },

    progressItem: {
      width: "25%",

      alignItems:
        "center",

      zIndex: 2,
    },

    progressCircleActive: {
      width: 28,

      height: 28,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.primary,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    progressCircle: {
      width: 27,

      height: 27,

      borderRadius: 14,

      borderWidth: 2,

      borderColor:
        "#CEC9D9",

      backgroundColor:
        Theme.colors.white,
    },

    progressActiveText: {
      marginTop: 4,

      fontSize: 9,

      lineHeight: 12,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    progressText: {
      marginTop: 6,

      fontSize: 8.5,

      lineHeight: 12,

      textAlign:
        "center",

      color:
        Theme.colors
          .textSecondary,
    },

    progressTime: {
      marginTop: 2,

      fontSize: 8,

      color:
        Theme.colors.textMuted,
    },

    /*
     * ===================================================
     * ORDER
     * ===================================================
     */

    orderCard: {
      width: "100%",

      minHeight: 66,

      marginBottom: 9,

      paddingHorizontal: 11,

      paddingVertical: 9,

      borderWidth: 1,

      borderColor:
        "#ECE9F2",

      borderRadius: 14,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    orderIcon: {
      width: 40,

      height: 40,

      marginRight: 9,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    orderContent: {
      flex: 1,

      minWidth: 0,
    },

    orderTitle: {
      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.text,
    },

    orderDate: {
      marginTop: 2,

      fontSize: 8.5,

      lineHeight: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    confirmedBadge: {
      marginLeft: 6,

      paddingHorizontal: 8,

      paddingVertical: 6,

      borderRadius: 9,

      backgroundColor:
        Theme.colors.catback,
    },

    confirmedText: {
      fontSize: 8.5,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * SUMMARY
     * ===================================================
     */

    summaryCard: {
      width: "100%",

      marginBottom: 9,

      paddingHorizontal: 12,

      paddingTop: 11,

      paddingBottom: 11,

      borderWidth: 1,

      borderColor:
        "#ECE9F2",

      borderRadius: 14,

      backgroundColor:
        Theme.colors.white,
    },

    summaryHeader: {
      marginBottom: 9,
    },

    sectionTitle: {
      fontSize: 13,

      lineHeight: 17,

      color:
        Theme.colors.text,
    },

    productRow: {
      width: "100%",

      minHeight: 67,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    productImageContainer: {
      width: 60,

      height: 60,

      marginRight: 9,

      borderRadius: 11,

      overflow:
        "hidden",

      backgroundColor:
        "#F3F1F6",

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

      paddingRight: 7,
    },

    productName: {
      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.text,
    },

    productStore: {
      marginTop: 2,

      fontSize: 9,

      lineHeight: 13,

      color:
        Theme.colors
          .textSecondary,
    },

    productPriceArea: {
      minWidth: 66,

      alignItems:
        "flex-end",
    },

    productPrice: {
      fontSize: 10,

      lineHeight: 14,

      color:
        Theme.colors.text,
    },

    productQuantity: {
      marginTop: 2,

      fontSize: 8.5,

      lineHeight: 12,

      color:
        Theme.colors.textMuted,
    },

    productDivider: {
      height: 1,

      marginVertical: 8,

      backgroundColor:
        "#EEEAF3",
    },

    summaryDivider: {
      height: 1,

      marginTop: 8,

      marginBottom: 8,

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
      marginTop: 5,
    },

    priceLabel: {
      fontSize: 9.5,

      lineHeight: 13,

      color:
        Theme.colors
          .textSecondary,
    },

    priceValue: {
      fontSize: 9.5,

      lineHeight: 13,

      color:
        Theme.colors.text,
    },

    shippingValue: {
      fontSize: 9.5,

      lineHeight: 13,

      color:
        Theme.colors
          .textSecondary,
    },

    totalRow: {
      minHeight: 36,

      marginTop: 8,

      paddingHorizontal: 9,

      borderRadius: 9,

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
      fontSize: 13,

      color:
        Theme.colors.text,
    },

    totalValue: {
      fontSize: 15,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * INFO
     * ===================================================
     */

    infoCard: {
      width: "100%",

      minHeight: 66,

      marginBottom: 8,

      paddingHorizontal: 10,

      paddingVertical: 9,

      borderWidth: 1,

      borderColor:
        "#ECE9F2",

      borderRadius: 13,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    infoIcon: {
      width: 40,

      height: 40,

      marginRight: 9,

      borderRadius: 11,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    infoContent: {
      flex: 1,

      minWidth: 0,
    },

    infoLabel: {
      fontSize: 9.5,

      lineHeight: 13,

      color:
        Theme.colors.text,
    },

    infoPrimary: {
      marginTop: 1,

      fontSize: 10.5,

      lineHeight: 14,

      color:
        Theme.colors.text,
    },

    infoSecondary: {
      marginTop: 1,

      fontSize: 8.5,

      lineHeight: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    action: {
      marginLeft: 7,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    actionText: {
      fontSize: 9,

      color:
        Theme.colors.primary,
    },

    cashBadge: {
      marginLeft: 6,

      paddingHorizontal: 7,

      paddingVertical: 5,

      borderRadius: 8,

      backgroundColor:
        "#E4F9EE",

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 4,
    },

    cashBadgeText: {
      fontSize: 8,

      color: "#159A59",
    },

    /*
     * ===================================================
     * NOTICE
     * ===================================================
     */

    notice: {
      width: "100%",

      minHeight: 54,

      marginTop: 2,

      marginBottom: 10,

      paddingHorizontal: 11,

      paddingVertical: 9,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.catback,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 9,
    },

    noticeText: {
      flex: 1,

      fontSize: 9,

      lineHeight: 13,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * BUTTONS
     * ===================================================
     */

    trackButton: {
      width: "100%",

      height: 50,

      borderRadius: 12,

      overflow:
        "hidden",
    },

    trackGradient: {
      flex: 1,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 8,
    },

    trackText: {
      fontSize: 12.5,

      color: "#FFFFFF",
    },

    receiptButton: {
      width: "100%",

      height: 46,

      marginTop: 8,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.catback,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 8,
    },

    receiptText: {
      fontSize: 11.5,

      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity: 0.75,
    },
  });
