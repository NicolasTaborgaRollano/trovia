import {
  ActivityIndicator,
  Image,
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
  MapPin,
  Package,
  Phone,
  XCircle,
} from "lucide-react-native";

import {
  useEffect,
  useState,
} from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  Pedido,
  PedidoDetalle,
  pedidoService,
} from "@/features/home/services/pedido.services";

export default function PedidoDetailScreen() {
  const { id } =
    useLocalSearchParams<{
      id: string;
    }>();

  const [
    pedido,
    setPedido,
  ] = useState<Pedido | null>(
    null
  );

  const [
    detalles,
    setDetalles,
  ] = useState<
    PedidoDetalle[]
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

  const [
    showCancelConfirm,
    setShowCancelConfirm,
  ] = useState(false);

  const [
    cancelling,
    setCancelling,
  ] = useState(false);

  const [
    cancelError,
    setCancelError,
  ] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!id) {
      setError(
        "No se encontró el pedido."
      );

      setLoading(false);

      return;
    }

    loadPedido();
  }, [id]);

  async function loadPedido() {
    try {
      setLoading(true);

      setError(null);

      setCancelError(null);

      setShowCancelConfirm(
        false
      );

      const response =
        await pedidoService.getPedido(
          id
        );

      if (response.success) {
        setPedido(
          response.pedido
        );

        setDetalles(
          response.detalles
        );
      } else {
        setError(
          "No se pudo cargar el pedido."
        );
      }
    } catch (error) {
      console.error(
        "Error cargando pedido:",
        error
      );

      setError(
        "No se pudo cargar el pedido."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(
        "/pedidos"
      );
    }
  }

  function handleOpenCancel() {
    setCancelError(null);

    setShowCancelConfirm(
      true
    );
  }

  function handleCloseCancel() {
    if (cancelling) {
      return;
    }

    setCancelError(null);

    setShowCancelConfirm(
      false
    );
  }

  async function handleCancelPedido() {
    if (
      !pedido ||
      cancelling
    ) {
      return;
    }

    try {
      setCancelling(true);

      setCancelError(null);

      const response =
        await pedidoService.cancelarPedido(
          pedido.id
        );

      if (!response.success) {
        setCancelError(
          response.message ||
            "No se pudo cancelar el pedido."
        );

        return;
      }

      /*
       * Actualizamos el pedido
       * inmediatamente en pantalla.
       *
       * No hace falta volver a cargar
       * toda la página.
       */
      setPedido(
        response.pedido
      );

      setShowCancelConfirm(
        false
      );
    } catch (error) {
      console.error(
        "Error cancelando pedido:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo cancelar el pedido.";

      setCancelError(
        message
      );
    } finally {
      setCancelling(false);
    }
  }

  function formatEstado(
    estado: Pedido["estado"]
  ) {
    switch (estado) {
      case "PENDIENTE":
        return "Pendiente";

      case "CONFIRMADO":
        return "Confirmado";

      case "EN_PREPARACION":
        return "En preparación";

      case "EN_CAMINO":
        return "En camino";

      case "ENTREGADO":
        return "Entregado";

      case "CANCELADO":
        return "Cancelado";

      default:
        return estado;
    }
  }

  function formatFecha(
    fecha: string
  ) {
    return new Date(
      fecha
    ).toLocaleString(
      "es-BO",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  if (loading) {
    return (
      <Screen>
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
            Cargando pedido...
          </AppText>
        </View>
      </Screen>
    );
  }

  if (
    error ||
    !pedido
  ) {
    return (
      <Screen>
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
            {error ??
              "Pedido no encontrado."}
          </AppText>

          <Pressable
            style={
              styles.errorButton
            }
            onPress={
              handleGoBack
            }
          >
            <AppText
              style={
                styles.errorButtonText
              }
            >
              Volver
            </AppText>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const canCancel =
    pedido.estado ===
      "PENDIENTE" ||
    pedido.estado ===
      "CONFIRMADO";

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
        <View
          style={
            styles.header
          }
        >
          <Pressable
            style={
              styles.backButton
            }
            onPress={
              handleGoBack
            }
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
            style={
              styles.title
            }
          >
            Detalle del pedido
          </AppText>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        <View
          style={
            styles.orderHeader
          }
        >
          <View
            style={
              styles.orderIcon
            }
          >
            <Package
              size={26}
              color={
                Theme.colors.primary
              }
            />
          </View>

          <View
            style={
              styles.orderInfo
            }
          >
            <AppText
              style={
                styles.orderNumber
              }
            >
              Pedido #
              {pedido.id.slice(
                0,
                8
              )}
            </AppText>

            <AppText
              style={
                styles.orderDate
              }
            >
              {formatFecha(
                pedido.created_at
              )}
            </AppText>
          </View>
        </View>

        <View
          style={
            styles.statusCard
          }
        >
          <AppText
            style={
              styles.statusLabel
            }
          >
            Estado del pedido
          </AppText>

          <AppText
            style={[
              styles.statusValue,

              pedido.estado ===
                "CANCELADO" &&
                styles.statusCancelled,
            ]}
          >
            {formatEstado(
              pedido.estado
            )}
          </AppText>
        </View>

        <AppText
          style={
            styles.sectionTitle
          }
        >
          Productos
        </AppText>

        <View
          style={
            styles.products
          }
        >
          {detalles.map(
            (detalle) => {
              const image =
                detalle.imagen_url ??
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&auto=format&fit=crop";

              return (
                <View
                  key={
                    detalle.id
                  }
                  style={
                    styles.productCard
                  }
                >
                  <Image
                    source={{
                      uri: image,
                    }}
                    style={
                      styles.productImage
                    }
                  />

                  <View
                    style={
                      styles.productInfo
                    }
                  >
                    <AppText
                      style={
                        styles.productName
                      }
                    >
                      {detalle.producto ??
                        "Producto"}
                    </AppText>

                    <AppText
                      style={
                        styles.storeName
                      }
                    >
                      {detalle.comercio ??
                        ""}
                    </AppText>

                    <AppText
                      style={
                        styles.quantityText
                      }
                    >
                      Cantidad:{" "}
                      {
                        detalle.cantidad
                      }
                    </AppText>

                    <View
                      style={
                        styles.priceRow
                      }
                    >
                      <AppText
                        style={
                          styles.unitPrice
                        }
                      >
                        Bs{" "}
                        {Number(
                          detalle.precio_unitario
                        ).toFixed(
                          2
                        )}
                      </AppText>

                      <AppText
                        style={
                          styles.subtotal
                        }
                      >
                        Bs{" "}
                        {Number(
                          detalle.subtotal
                        ).toFixed(
                          2
                        )}
                      </AppText>
                    </View>
                  </View>
                </View>
              );
            }
          )}
        </View>

        <AppText
          style={
            styles.sectionTitle
          }
        >
          Entrega
        </AppText>

        <View
          style={
            styles.deliveryCard
          }
        >
          <AppText
            style={
              styles.deliveryName
            }
          >
            {pedido.nombre}
          </AppText>

          <View
            style={
              styles.deliveryRow
            }
          >
            <Phone
              size={17}
              color={
                Theme.colors
                  .textSecondary
              }
            />

            <AppText
              style={
                styles.deliveryText
              }
            >
              {pedido.telefono}
            </AppText>
          </View>

          <View
            style={
              styles.deliveryRow
            }
          >
            <MapPin
              size={17}
              color={
                Theme.colors
                  .textSecondary
              }
            />

            <AppText
              style={
                styles.deliveryText
              }
            >
              {pedido.direccion}
            </AppText>
          </View>

          {pedido.referencia && (
            <AppText
              style={
                styles.referenceText
              }
            >
              Referencia:{" "}
              {
                pedido.referencia
              }
            </AppText>
          )}
        </View>

        <View
          style={
            styles.summary
          }
        >
          <View
            style={
              styles.totalRow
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
              style={
                styles.totalValue
              }
            >
              Bs{" "}
              {Number(
                pedido.total
              ).toFixed(2)}
            </AppText>
          </View>
        </View>

        {canCancel && (
          <View
            style={
              styles.cancelSection
            }
          >
            {!showCancelConfirm ? (
              <Pressable
                style={({
                  pressed,
                }) => [
                  styles.cancelButton,

                  pressed &&
                    styles.buttonPressed,
                ]}
                onPress={
                  handleOpenCancel
                }
              >
                <XCircle
                  size={19}
                  color="#DC2626"
                />

                <AppText
                  style={
                    styles.cancelButtonText
                  }
                >
                  Cancelar pedido
                </AppText>
              </Pressable>
            ) : (
              <View
                style={
                  styles.cancelConfirmCard
                }
              >
                <View
                  style={
                    styles.cancelConfirmHeader
                  }
                >
                  <View
                    style={
                      styles.cancelConfirmIcon
                    }
                  >
                    <XCircle
                      size={22}
                      color="#DC2626"
                    />
                  </View>

                  <View
                    style={
                      styles.cancelConfirmContent
                    }
                  >
                    <AppText
                      style={
                        styles.cancelConfirmTitle
                      }
                    >
                      ¿Cancelar pedido?
                    </AppText>

                    <AppText
                      style={
                        styles.cancelConfirmDescription
                      }
                    >
                      Esta acción marcará el
                      pedido como cancelado.
                    </AppText>
                  </View>
                </View>

                {cancelError && (
                  <View
                    style={
                      styles.cancelErrorBox
                    }
                  >
                    <AppText
                      style={
                        styles.cancelErrorText
                      }
                    >
                      {cancelError}
                    </AppText>
                  </View>
                )}

                <View
                  style={
                    styles.cancelActions
                  }
                >
                  <Pressable
                    disabled={
                      cancelling
                    }
                    style={({
                      pressed,
                    }) => [
                      styles.keepOrderButton,

                      pressed &&
                        !cancelling &&
                        styles.buttonPressed,
                    ]}
                    onPress={
                      handleCloseCancel
                    }
                  >
                    <AppText
                      style={
                        styles.keepOrderButtonText
                      }
                    >
                      No, volver
                    </AppText>
                  </Pressable>

                  <Pressable
                    disabled={
                      cancelling
                    }
                    style={({
                      pressed,
                    }) => [
                      styles.confirmCancelButton,

                      pressed &&
                        !cancelling &&
                        styles.buttonPressed,

                      cancelling &&
                        styles.buttonDisabled,
                    ]}
                    onPress={
                      handleCancelPedido
                    }
                  >
                    {cancelling ? (
                      <ActivityIndicator
                        size="small"
                        color="#FFFFFF"
                      />
                    ) : (
                      <AppText
                        style={
                          styles.confirmCancelButtonText
                        }
                      >
                        Sí, cancelar
                      </AppText>
                    )}
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}

        {pedido.estado ===
          "CANCELADO" && (
          <View
            style={
              styles.cancelledCard
            }
          >
            <XCircle
              size={20}
              color="#DC2626"
            />

            <View
              style={
                styles.cancelledContent
              }
            >
              <AppText
                style={
                  styles.cancelledTitle
                }
              >
                Pedido cancelado
              </AppText>

              <AppText
                style={
                  styles.cancelledDescription
                }
              >
                Este pedido ya no continuará
                con el proceso de entrega.
              </AppText>
            </View>
          </View>
        )}
      </ScrollView>
    </Screen>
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
      marginBottom: 24,
    },

    backButton: {
      width: 44,
      height: 44,
      borderRadius: 22,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    title: {
      fontSize: 21,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    headerSpacer: {
      width: 44,
    },

    orderHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 18,
    },

    orderIcon: {
      width: 52,
      height: 52,
      borderRadius: 26,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 12,
    },

    orderInfo: {
      flex: 1,
    },

    orderNumber: {
      fontSize: 18,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    orderDate: {
      fontSize: 12,

      color:
        Theme.colors.textMuted,

      marginTop: 4,
    },

    statusCard: {
      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 18,

      padding: 16,

      marginBottom: 28,

      flexDirection: "row",

      justifyContent:
        "space-between",

      alignItems: "center",
    },

    statusLabel: {
      fontSize: 14,

      color:
        Theme.colors
          .textSecondary,
    },

    statusValue: {
      fontSize: 14,

      fontWeight:
        "700",

      color:
        Theme.colors.primary,
    },

    statusCancelled: {
      color: "#DC2626",
    },

    sectionTitle: {
      fontSize: 18,

      fontWeight:
        "700",

      color:
        Theme.colors.text,

      marginBottom: 14,
    },

    products: {
      gap: 12,
      marginBottom: 28,
    },

    productCard: {
      flexDirection: "row",

      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 18,

      padding: 10,
    },

    productImage: {
      width: 88,
      height: 96,

      borderRadius: 14,
    },

    productInfo: {
      flex: 1,

      paddingLeft: 12,
    },

    productName: {
      fontSize: 15,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    storeName: {
      fontSize: 12,

      color:
        Theme.colors.primary,

      marginTop: 3,
    },

    quantityText: {
      fontSize: 12,

      color:
        Theme.colors
          .textSecondary,

      marginTop: 8,
    },

    priceRow: {
      flexDirection: "row",

      justifyContent:
        "space-between",

      alignItems: "center",

      marginTop: 8,
    },

    unitPrice: {
      fontSize: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    subtotal: {
      fontSize: 15,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    deliveryCard: {
      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 18,

      padding: 16,

      marginBottom: 20,
    },

    deliveryName: {
      fontSize: 16,

      fontWeight:
        "700",

      color:
        Theme.colors.text,

      marginBottom: 14,
    },

    deliveryRow: {
      flexDirection: "row",

      alignItems:
        "flex-start",

      gap: 9,

      marginBottom: 10,
    },

    deliveryText: {
      flex: 1,

      fontSize: 14,

      lineHeight: 20,

      color:
        Theme.colors
          .textSecondary,
    },

    referenceText: {
      fontSize: 13,

      lineHeight: 19,

      color:
        Theme.colors.textMuted,

      marginTop: 4,
    },

    summary: {
      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 18,

      padding: 18,
    },

    totalRow: {
      flexDirection: "row",

      justifyContent:
        "space-between",

      alignItems: "center",
    },

    totalLabel: {
      fontSize: 18,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    totalValue: {
      fontSize: 21,

      fontWeight:
        "700",

      color:
        Theme.colors.primary,
    },

    cancelSection: {
      marginTop: 18,
    },

    cancelButton: {
      minHeight: 50,

      borderRadius: 16,

      borderWidth: 1,

      borderColor:
        "#FECACA",

      backgroundColor:
        "#FEF2F2",

      flexDirection: "row",

      justifyContent:
        "center",

      alignItems:
        "center",

      gap: 8,
    },

    cancelButtonText: {
      fontSize: 14,

      fontWeight:
        "700",

      color:
        "#DC2626",
    },

    cancelConfirmCard: {
      borderWidth: 1,

      borderColor:
        "#FECACA",

      borderRadius: 18,

      backgroundColor:
        "#FEF2F2",

      padding: 16,
    },

    cancelConfirmHeader: {
      flexDirection: "row",

      alignItems:
        "flex-start",
    },

    cancelConfirmIcon: {
      width: 42,
      height: 42,

      borderRadius: 13,

      backgroundColor:
        "#FFFFFF",

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 11,
    },

    cancelConfirmContent: {
      flex: 1,
    },

    cancelConfirmTitle: {
      fontSize: 15,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    cancelConfirmDescription: {
      marginTop: 3,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    cancelActions: {
      flexDirection: "row",

      gap: 10,

      marginTop: 16,
    },

    keepOrderButton: {
      flex: 1,

      minHeight: 44,

      borderRadius: 13,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",

      paddingHorizontal: 12,
    },

    keepOrderButtonText: {
      fontSize: 12,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    confirmCancelButton: {
      flex: 1,

      minHeight: 44,

      borderRadius: 13,

      backgroundColor:
        "#DC2626",

      justifyContent:
        "center",

      alignItems:
        "center",

      paddingHorizontal: 12,
    },

    confirmCancelButtonText: {
      fontSize: 12,

      fontWeight:
        "700",

      color:
        "#FFFFFF",
    },

    cancelErrorBox: {
      marginTop: 14,

      padding: 11,

      borderRadius: 12,

      backgroundColor:
        "#FFFFFF",
    },

    cancelErrorText: {
      fontSize: 12,

      lineHeight: 17,

      color:
        "#B91C1C",
    },

    cancelledCard: {
      flexDirection: "row",

      alignItems:
        "flex-start",

      marginTop: 18,

      padding: 15,

      borderRadius: 16,

      borderWidth: 1,

      borderColor:
        "#FECACA",

      backgroundColor:
        "#FEF2F2",
    },

    cancelledContent: {
      flex: 1,

      marginLeft: 10,
    },

    cancelledTitle: {
      fontSize: 14,

      fontWeight:
        "700",

      color:
        "#DC2626",
    },

    cancelledDescription: {
      marginTop: 3,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    buttonPressed: {
      opacity: 0.75,
    },

    buttonDisabled: {
      opacity: 0.6,
    },

    center: {
      flex: 1,

      justifyContent:
        "center",

      alignItems:
        "center",

      padding: 30,
    },

    loadingText: {
      marginTop: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    errorText: {
      fontSize: 14,

      textAlign: "center",

      color:
        Theme.colors.text,
    },

    errorButton: {
      marginTop: 20,

      height: 48,

      paddingHorizontal: 30,

      borderRadius: 15,

      backgroundColor:
        Theme.colors.primary,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    errorButtonText: {
      fontSize: 15,

      fontWeight:
        "700",

      color:
        Theme.colors.white,
    },
  });