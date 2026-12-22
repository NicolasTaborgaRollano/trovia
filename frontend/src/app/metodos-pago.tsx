import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  useCallback,
  useState,
} from "react";

import {
  MetodoPago,
  metodoPagoService,
} from "@/features/profile/services/metodo-pago.services";

export default function MetodosPagoScreen() {
  const [
    metodosPago,
    setMetodosPago,
  ] = useState<MetodoPago[]>([]);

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

  const [
    updatingId,
    setUpdatingId,
  ] = useState<string | null>(
    null
  );

  const [
    deletingId,
    setDeletingId,
  ] = useState<string | null>(
    null
  );

  const [
    confirmDeleteId,
    setConfirmDeleteId,
  ] = useState<string | null>(
    null
  );

  const loadMetodosPago =
    useCallback(async () => {
      try {
        setLoading(true);
        setError(null);

        const data =
          await metodoPagoService.getMetodosPago();

        setMetodosPago(data);
      } catch (err) {
        console.error(
          "Error cargando métodos de pago:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar los métodos de pago."
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useFocusEffect(
    useCallback(() => {
      loadMetodosPago();
    }, [loadMetodosPago])
  );

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(
      "/(tabs)/profile"
    );
  }

  async function handlePrincipal(
    metodoPago: MetodoPago
  ) {
    if (
      metodoPago.principal ||
      updatingId !== null
    ) {
      return;
    }

    try {
      setUpdatingId(
        metodoPago.id
      );

      setError(null);

      await metodoPagoService.marcarPrincipal(
        metodoPago.id
      );

      const data =
        await metodoPagoService.getMetodosPago();

      setMetodosPago(data);
    } catch (err) {
      console.error(
        "Error marcando método principal:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar el método principal."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(
    metodoPagoId: string
  ) {
    if (
      deletingId !== null
    ) {
      return;
    }

    try {
      setDeletingId(
        metodoPagoId
      );

      setError(null);

      await metodoPagoService.eliminarMetodoPago(
        metodoPagoId
      );

      const data =
        await metodoPagoService.getMetodosPago();

      setMetodosPago(data);

      setConfirmDeleteId(
        null
      );
    } catch (err) {
      console.error(
        "Error eliminando método de pago:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el método de pago."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function getMarca(
    metodoPago: MetodoPago
  ) {
    return (
      metodoPago.marca?.trim() ||
      "Tarjeta"
    );
  }

  function getNumero(
    metodoPago: MetodoPago
  ) {
    if (
      metodoPago.ultimos4
    ) {
      return `•••• ${metodoPago.ultimos4}`;
    }

    return "Terminación no disponible";
  }

  function getVencimiento(
    metodoPago: MetodoPago
  ) {
    if (
      metodoPago.exp_mes ===
        null ||
      metodoPago.exp_anio ===
        null
    ) {
      return null;
    }

    const month =
      String(
        metodoPago.exp_mes
      ).padStart(
        2,
        "0"
      );

    const year =
      String(
        metodoPago.exp_anio
      ).slice(-2);

    return `${month}/${year}`;
  }

  if (loading) {
    return (
      <View
        style={
          styles.loadingScreen
        }
      >
        <ActivityIndicator
          size="large"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Cargando métodos de pago...
        </Text>
      </View>
    );
  }

  return (
    <View
      style={
        styles.screen
      }
    >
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
            onPress={
              handleGoBack
            }
            style={({
              pressed,
            }) => [
              styles.backButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <Text
              style={
                styles.backText
              }
            >
              ←
            </Text>
          </Pressable>

          <View
            style={
              styles.headerContent
            }
          >
            <Text
              style={
                styles.title
              }
            >
              Métodos de pago
            </Text>

            <Text
              style={
                styles.subtitle
              }
            >
              Administra los métodos vinculados a tu cuenta
            </Text>
          </View>
        </View>

        <View
          style={
            styles.securityCard
          }
        >
          <Text
            style={
              styles.securityTitle
            }
          >
            Pagos seguros
          </Text>

          <Text
            style={
              styles.securityText
            }
          >
            Trovia no almacena el número completo de tu tarjeta ni el CVV.
          </Text>
        </View>

        {error ? (
          <View
            style={
              styles.errorCard
            }
          >
            <Text
              style={
                styles.errorText
              }
            >
              {error}
            </Text>
          </View>
        ) : null}

        <View
          style={
            styles.sectionHeader
          }
        >
          <Text
            style={
              styles.sectionTitle
            }
          >
            Métodos guardados
          </Text>

          <View
            style={
              styles.countBadge
            }
          >
            <Text
              style={
                styles.countText
              }
            >
              {metodosPago.length}
            </Text>
          </View>
        </View>

        {metodosPago.length ===
        0 ? (
          <View
            style={
              styles.emptyCard
            }
          >
            <Text
              style={
                styles.emptyIcon
              }
            >
              💳
            </Text>

            <Text
              style={
                styles.emptyTitle
              }
            >
              No tienes métodos guardados
            </Text>

            <Text
              style={
                styles.emptyDescription
              }
            >
              Cuando Trovia conecte una pasarela de pago podrás vincular tus tarjetas de forma segura.
            </Text>
          </View>
        ) : (
          <View
            style={
              styles.list
            }
          >
            {metodosPago.map(
              (metodoPago) => {
                const updating =
                  updatingId ===
                  metodoPago.id;

                const deleting =
                  deletingId ===
                  metodoPago.id;

                const confirming =
                  confirmDeleteId ===
                  metodoPago.id;

                const expiration =
                  getVencimiento(
                    metodoPago
                  );

                return (
                  <View
                    key={
                      metodoPago.id
                    }
                    style={[
                      styles.card,

                      metodoPago.principal &&
                        styles.cardPrincipal,
                    ]}
                  >
                    <View
                      style={
                        styles.cardHeader
                      }
                    >
                      <View
                        style={
                          styles.cardIcon
                        }
                      >
                        <Text
                          style={
                            styles.cardIconText
                          }
                        >
                          💳
                        </Text>
                      </View>

                      <View
                        style={
                          styles.cardContent
                        }
                      >
                        <View
                          style={
                            styles.cardTitleRow
                          }
                        >
                          <Text
                            style={
                              styles.cardTitle
                            }
                          >
                            {getMarca(
                              metodoPago
                            )}
                          </Text>

                          {metodoPago.principal ? (
                            <View
                              style={
                                styles.principalBadge
                              }
                            >
                              <Text
                                style={
                                  styles.principalText
                                }
                              >
                                Principal
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        <Text
                          style={
                            styles.cardNumber
                          }
                        >
                          {getNumero(
                            metodoPago
                          )}
                        </Text>

                        {expiration ? (
                          <Text
                            style={
                              styles.cardDetail
                            }
                          >
                            Vence{" "}
                            {
                              expiration
                            }
                          </Text>
                        ) : null}

                        {metodoPago.titular ? (
                          <Text
                            style={
                              styles.cardDetail
                            }
                          >
                            {
                              metodoPago.titular
                            }
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    {!confirming ? (
                      <View
                        style={
                          styles.actions
                        }
                      >
                        {!metodoPago.principal ? (
                          <Pressable
                            disabled={
                              updating ||
                              deleting
                            }
                            onPress={() =>
                              handlePrincipal(
                                metodoPago
                              )
                            }
                            style={({
                              pressed,
                            }) => [
                              styles.principalButton,

                              pressed &&
                                styles.pressed,
                            ]}
                          >
                            {updating ? (
                              <ActivityIndicator
                                size="small"
                              />
                            ) : (
                              <Text
                                style={
                                  styles.principalButtonText
                                }
                              >
                                Usar como principal
                              </Text>
                            )}
                          </Pressable>
                        ) : null}

                        <Pressable
                          disabled={
                            updating ||
                            deleting
                          }
                          onPress={() =>
                            setConfirmDeleteId(
                              metodoPago.id
                            )
                          }
                          style={({
                            pressed,
                          }) => [
                            styles.deleteButton,

                            pressed &&
                              styles.pressed,
                          ]}
                        >
                          <Text
                            style={
                              styles.deleteButtonText
                            }
                          >
                            Eliminar
                          </Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View
                        style={
                          styles.confirmCard
                        }
                      >
                        <Text
                          style={
                            styles.confirmTitle
                          }
                        >
                          ¿Eliminar este método?
                        </Text>

                        <Text
                          style={
                            styles.confirmText
                          }
                        >
                          Dejará de aparecer entre tus métodos de pago.
                        </Text>

                        <View
                          style={
                            styles.confirmActions
                          }
                        >
                          <Pressable
                            disabled={
                              deleting
                            }
                            onPress={() =>
                              setConfirmDeleteId(
                                null
                              )
                            }
                            style={
                              styles.cancelButton
                            }
                          >
                            <Text>
                              Cancelar
                            </Text>
                          </Pressable>

                          <Pressable
                            disabled={
                              deleting
                            }
                            onPress={() =>
                              handleDelete(
                                metodoPago.id
                              )
                            }
                            style={
                              styles.confirmDeleteButton
                            }
                          >
                            {deleting ? (
                              <ActivityIndicator
                                size="small"
                              />
                            ) : (
                              <Text
                                style={
                                  styles.confirmDeleteText
                                }
                              >
                                Eliminar
                              </Text>
                            )}
                          </Pressable>
                        </View>
                      </View>
                    )}
                  </View>
                );
              }
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles =
  StyleSheet.create({
    screen: {
      flex: 1,

      backgroundColor:
        "#F7F7F8",
    },

    container: {
      width: "100%",

      maxWidth: 720,

      alignSelf: "center",

      padding: 20,

      paddingBottom: 40,
    },

    loadingScreen: {
      flex: 1,

      justifyContent:
        "center",

      alignItems:
        "center",

      backgroundColor:
        "#F7F7F8",
    },

    loadingText: {
      marginTop: 12,

      fontSize: 13,

      color: "#6B7280",
    },

    header: {
      flexDirection: "row",

      alignItems: "center",

      marginBottom: 22,
    },

    backButton: {
      width: 44,
      height: 44,

      borderRadius: 22,

      backgroundColor:
        "#FFFFFF",

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 12,
    },

    backText: {
      fontSize: 25,

      color: "#111827",
    },

    headerContent: {
      flex: 1,
    },

    title: {
      fontSize: 22,

      fontWeight: "700",

      color: "#111827",
    },

    subtitle: {
      marginTop: 3,

      fontSize: 11,

      color: "#6B7280",
    },

    securityCard: {
      padding: 16,

      borderRadius: 20,

      backgroundColor:
        "#EEF2FF",

      marginBottom: 24,
    },

    securityTitle: {
      fontSize: 14,

      fontWeight: "700",

      color: "#111827",
    },

    securityText: {
      marginTop: 4,

      fontSize: 11,

      lineHeight: 17,

      color: "#6B7280",
    },

    errorCard: {
      marginBottom: 16,

      padding: 13,

      borderRadius: 14,

      backgroundColor:
        "#FEF2F2",
    },

    errorText: {
      color: "#B91C1C",

      fontSize: 11,
    },

    sectionHeader: {
      flexDirection: "row",

      alignItems:
        "center",

      marginBottom: 12,
    },

    sectionTitle: {
      fontSize: 16,

      fontWeight: "700",

      color: "#111827",
    },

    countBadge: {
      minWidth: 24,
      height: 24,

      marginLeft: 8,

      borderRadius: 12,

      backgroundColor:
        "#EEF2FF",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    countText: {
      fontSize: 10,

      fontWeight: "700",

      color: "#4F46E5",
    },

    emptyCard: {
      minHeight: 220,

      padding: 24,

      borderRadius: 20,

      backgroundColor:
        "#FFFFFF",

      borderWidth: 1,

      borderColor:
        "#E5E7EB",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    emptyIcon: {
      fontSize: 34,

      marginBottom: 10,
    },

    emptyTitle: {
      fontSize: 15,

      fontWeight: "700",

      color: "#111827",

      textAlign: "center",
    },

    emptyDescription: {
      maxWidth: 300,

      marginTop: 6,

      fontSize: 11,

      lineHeight: 17,

      color: "#6B7280",

      textAlign: "center",
    },

    list: {
      gap: 12,
    },

    card: {
      padding: 16,

      borderRadius: 20,

      backgroundColor:
        "#FFFFFF",

      borderWidth: 1,

      borderColor:
        "#E5E7EB",
    },

    cardPrincipal: {
      borderColor:
        "#4F46E5",
    },

    cardHeader: {
      flexDirection: "row",

      alignItems:
        "flex-start",
    },

    cardIcon: {
      width: 48,
      height: 48,

      borderRadius: 15,

      backgroundColor:
        "#EEF2FF",

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 13,
    },

    cardIconText: {
      fontSize: 21,
    },

    cardContent: {
      flex: 1,
    },

    cardTitleRow: {
      flexDirection: "row",

      alignItems:
        "center",

      flexWrap: "wrap",

      gap: 7,
    },

    cardTitle: {
      fontSize: 15,

      fontWeight: "700",

      color: "#111827",
    },

    cardNumber: {
      marginTop: 5,

      fontSize: 14,

      fontWeight: "600",

      color: "#4B5563",
    },

    cardDetail: {
      marginTop: 3,

      fontSize: 10,

      color: "#9CA3AF",
    },

    principalBadge: {
      paddingHorizontal: 8,

      paddingVertical: 5,

      borderRadius: 12,

      backgroundColor:
        "#F0FDF4",
    },

    principalText: {
      fontSize: 9,

      fontWeight: "700",

      color: "#16A34A",
    },

    actions: {
      marginTop: 15,

      paddingTop: 13,

      borderTopWidth: 1,

      borderTopColor:
        "#E5E7EB",

      flexDirection: "row",

      justifyContent:
        "flex-end",

      flexWrap: "wrap",

      gap: 8,
    },

    principalButton: {
      minHeight: 40,

      paddingHorizontal: 13,

      borderRadius: 12,

      backgroundColor:
        "#EEF2FF",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    principalButtonText: {
      fontSize: 10,

      fontWeight: "700",

      color: "#4F46E5",
    },

    deleteButton: {
      minHeight: 40,

      paddingHorizontal: 13,

      borderRadius: 12,

      backgroundColor:
        "#FEF2F2",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    deleteButtonText: {
      fontSize: 10,

      fontWeight: "700",

      color: "#DC2626",
    },

    confirmCard: {
      marginTop: 15,

      paddingTop: 14,

      borderTopWidth: 1,

      borderTopColor:
        "#E5E7EB",
    },

    confirmTitle: {
      fontSize: 12,

      fontWeight: "700",

      color: "#111827",
    },

    confirmText: {
      marginTop: 3,

      fontSize: 10,

      color: "#6B7280",
    },

    confirmActions: {
      marginTop: 12,

      flexDirection: "row",

      justifyContent:
        "flex-end",

      gap: 8,
    },

    cancelButton: {
      minHeight: 40,

      paddingHorizontal: 14,

      borderRadius: 12,

      borderWidth: 1,

      borderColor:
        "#E5E7EB",

      justifyContent:
        "center",
    },

    confirmDeleteButton: {
      minHeight: 40,

      paddingHorizontal: 14,

      borderRadius: 12,

      backgroundColor:
        "#DC2626",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    confirmDeleteText: {
      color: "#FFFFFF",

      fontWeight: "700",

      fontSize: 10,
    },

    pressed: {
      opacity: 0.7,
    },
  });