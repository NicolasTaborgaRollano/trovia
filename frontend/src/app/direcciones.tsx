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
  useFocusEffect,
} from "expo-router";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  MapPin,
  Plus,
} from "lucide-react-native";

import {
  useCallback,
  useState,
} from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  Direccion,
  direccionService,
} from "@/features/home/services/direccion.services";

export default function DireccionesScreen() {
  const [
    direcciones,
    setDirecciones,
  ] = useState<Direccion[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    updatingId,
    setUpdatingId,
  ] = useState<string | null>(null);

  const loadDirecciones =
    useCallback(async () => {
      try {
        setLoading(true);
        setError(null);

        const data =
          await direccionService.getDirecciones();

        setDirecciones(data);
      } catch (err) {
        console.error(
          "Error cargando direcciones:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar tus direcciones."
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useFocusEffect(
    useCallback(() => {
      loadDirecciones();
    }, [loadDirecciones])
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

  function handleNuevaDireccion() {
    router.push(
      "/direccion/nueva"
    );
  }

  async function handlePrincipal(
    direccion: Direccion
  ) {
    if (
      direccion.principal ||
      updatingId !== null
    ) {
      return;
    }

    try {
      setUpdatingId(
        direccion.id
      );

      setError(null);

      await direccionService.marcarPrincipal(
        direccion.id
      );

      setDirecciones(
        (current) =>
          current.map(
            (item) => ({
              ...item,

              principal:
                item.id ===
                direccion.id,
            })
          )
      );
    } catch (err) {
      console.error(
        "Error marcando dirección principal:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar la dirección principal."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <Screen>
        <View
          style={styles.center}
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
            Cargando direcciones...
          </AppText>
        </View>
      </Screen>
    );
  }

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
          style={styles.header}
        >
          <Pressable
            onPress={
              handleGoBack
            }
            hitSlop={10}
            style={
              styles.backButton
            }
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

          <View
            style={
              styles.headerContent
            }
          >
            <AppText
              style={styles.title}
            >
              Mis direcciones
            </AppText>

            <AppText
              style={
                styles.subtitle
              }
            >
              Gestiona dónde quieres
              recibir tus pedidos
            </AppText>
          </View>
        </View>

        <Pressable
          onPress={
            handleNuevaDireccion
          }
          style={({
            pressed,
          }) => [
            styles.addButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <Image
            source={require(
              "../../assets/images/Extras/Direccion.png"
            )}
            resizeMode="cover"
            style={styles.addBackgroundImage}
          />

          <View
            style={styles.addIcon}
          >
            <Plus
              size={20}
              color={
                Theme.colors.white
              }
            />
          </View>

          <View
            style={
              styles.addContent
            }
          >
            <AppText
              style={
                styles.addTitle
              }
            >
              Agregar dirección
            </AppText>

            <AppText
              style={
                styles.addDescription
              }
            >
              Guarda una nueva ubicación
              de entrega
            </AppText>
          </View>

          <ChevronRight
            size={20}
            color={
              Theme.colors.white
            }
          />
        </Pressable>

        {error ? (
          <View
            style={
              styles.errorCard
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
        ) : null}

        <View
          style={
            styles.sectionHeader
          }
        >
          <AppText
            style={
              styles.sectionTitle
            }
          >
            Direcciones guardadas
          </AppText>

          <View
            style={
              styles.countBadge
            }
          >
            <AppText
              style={
                styles.countText
              }
            >
              {direcciones.length}
            </AppText>
          </View>
        </View>

        {direcciones.length ===
        0 ? (
          <View
            style={
              styles.emptyCard
            }
          >
            <View
              style={
                styles.emptyIcon
              }
            >
              <MapPin
                size={26}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <AppText
              style={
                styles.emptyTitle
              }
            >
              Aún no tienes direcciones
            </AppText>

            <AppText
              style={
                styles.emptyDescription
              }
            >
              Agrega una dirección para
              usarla en tus próximos
              pedidos.
            </AppText>
          </View>
        ) : (
          <View
            style={
              styles.addressList
            }
          >
            {direcciones.map(
              (direccion) => {
                const updating =
                  updatingId ===
                  direccion.id;

                return (
                  <View
                    key={
                      direccion.id
                    }
                    style={[
                      styles.addressCard,

                      direccion.principal &&
                        styles.addressCardPrincipal,
                    ]}
                  >
                    <View
                      style={
                        styles.addressTop
                      }
                    >
                      <View
                        style={[
                          styles.addressIcon,

                          direccion.principal &&
                            styles.addressIconPrincipal,
                        ]}
                      >
                        <MapPin
                          size={20}
                          color={
                            Theme.colors.primary
                          }
                        />
                      </View>

                      <View
                        style={
                          styles.addressContent
                        }
                      >
                        <View
                          style={
                            styles.addressTitleRow
                          }
                        >
                          <AppText
                            style={
                              styles.addressName
                            }
                          >
                            {
                              direccion.nombre
                            }
                          </AppText>

                          {direccion.principal ? (
                            <View
                              style={
                                styles.principalBadge
                              }
                            >
                              <Check
                                size={
                                  11
                                }
                                color="#16A34A"
                              />

                              <AppText
                                style={
                                  styles.principalBadgeText
                                }
                              >
                                Principal
                              </AppText>
                            </View>
                          ) : null}
                        </View>

                        <AppText
                          style={
                            styles.addressText
                          }
                        >
                          {
                            direccion.direccion
                          }
                        </AppText>

                        {direccion.referencia ? (
                          <AppText
                            style={
                              styles.referenceText
                            }
                          >
                            Referencia:{" "}
                            {
                              direccion.referencia
                            }
                          </AppText>
                        ) : null}

                        {direccion.latitud &&
                        direccion.longitud ? (
                          <View
                            style={
                              styles.locationReady
                            }
                          >
                            <View
                              style={
                                styles.locationDot
                              }
                            />

                            <AppText
                              style={
                                styles.locationReadyText
                              }
                            >
                              Ubicación en mapa
                              guardada
                            </AppText>
                          </View>
                        ) : (
                          <AppText
                            style={
                              styles.locationMissingText
                            }
                          >
                            Ubicación en mapa
                            pendiente
                          </AppText>
                        )}
                      </View>
                    </View>

                    {!direccion.principal ? (
                      <Pressable
                        disabled={
                          updating
                        }
                        onPress={() =>
                          handlePrincipal(
                            direccion
                          )
                        }
                        style={({
                          pressed,
                        }) => [
                          styles.principalButton,

                          pressed &&
                            !updating &&
                            styles.pressed,

                          updating &&
                            styles.disabled,
                        ]}
                      >
                        {updating ? (
                          <ActivityIndicator
                            size="small"
                            color={
                              Theme.colors
                                .primary
                            }
                          />
                        ) : (
                          <>
                            <Check
                              size={16}
                              color={
                                Theme.colors
                                  .primary
                              }
                            />

                            <AppText
                              style={
                                styles.principalButtonText
                              }
                            >
                              Usar como
                              principal
                            </AppText>
                          </>
                        )}
                      </Pressable>
                    ) : null}
                  </View>
                );
              }
            )}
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
      paddingHorizontal: 0,
      paddingBottom: 40,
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
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 12,
    },

    headerContent: {
      flex: 1,
    },

    title: {
      fontSize: 22,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop: 3,

      fontSize: 11,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    addButton: {
      minHeight: 110,

      paddingVertical: 18,

      borderRadius: 20,


      paddingHorizontal: 15,

      flexDirection: "row",

      alignItems: "center",

      marginBottom: 24,

      overflow: "hidden",
    },

    addBackgroundImage: {
      ...StyleSheet.absoluteFill,
      width: "100%",
      height: "100%",
      // Recorta el margen que viene dentro de Direccion.png.
      // El contenedor conserva los bordes redondeados.
      transform: [{ scaleX: 1.18 }, { scaleY: 1.24 }],
    },

    addIcon: {
      width: 42,
      height: 42,

      borderRadius: 14,

      backgroundColor:
        "rgba(255,255,255,0.16)",

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 12,
    },

    addContent: {
      flex: 1,

      paddingRight: 10,
    },

    addTitle: {
      fontSize: 14,

      fontWeight: "700",

      color:
        Theme.colors.white,
    },

    addDescription: {
      marginTop: 2,

      fontSize: 10,

      color:
        Theme.colors.white,

      opacity: 0.85,
    },

    sectionHeader: {
      flexDirection: "row",

      alignItems: "center",

      marginBottom: 12,
    },

    sectionTitle: {
      fontSize: 16,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    countBadge: {
      minWidth: 24,
      height: 24,

      marginLeft: 8,

      paddingHorizontal: 7,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    countText: {
      fontSize: 10,

      fontWeight: "700",

      color:
        Theme.colors.primary,
    },

    addressList: {
      gap: 12,
    },

    addressCard: {
      padding: 16,

      borderRadius: 20,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      backgroundColor:
        Theme.colors.white,
    },

    addressCardPrincipal: {
      borderColor:
        Theme.colors.primary,
    },

    addressTop: {
      flexDirection: "row",

      alignItems:
        "flex-start",
    },

    addressIcon: {
      width: 44,
      height: 44,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 12,
    },

    addressIconPrincipal: {
      backgroundColor:
        Theme.colors.catback,
    },

    addressContent: {
      flex: 1,
    },

    addressTitleRow: {
      flexDirection: "row",

      alignItems: "center",

      flexWrap: "wrap",

      gap: 7,
    },

    addressName: {
      fontSize: 15,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    principalBadge: {
      height: 24,

      paddingHorizontal: 8,

      borderRadius: 12,

      flexDirection: "row",

      alignItems: "center",

      gap: 3,

      backgroundColor:
        "#F0FDF4",
    },

    principalBadgeText: {
      fontSize: 9,

      fontWeight: "700",

      color: "#16A34A",
    },

    addressText: {
      marginTop: 6,

      fontSize: 13,

      lineHeight: 19,

      color:
        Theme.colors
          .textSecondary,
    },

    referenceText: {
      marginTop: 5,

      fontSize: 11,

      lineHeight: 16,

      color:
        Theme.colors.textMuted,
    },

    locationReady: {
      marginTop: 9,

      flexDirection: "row",

      alignItems: "center",

      gap: 6,
    },

    locationDot: {
      width: 7,
      height: 7,

      borderRadius: 4,

      backgroundColor:
        "#16A34A",
    },

    locationReadyText: {
      fontSize: 10,

      color: "#16A34A",

      fontWeight: "600",
    },

    locationMissingText: {
      marginTop: 9,

      fontSize: 10,

      color:
        Theme.colors.textMuted,
    },

    principalButton: {
      minHeight: 44,

      marginTop: 15,

      borderTopWidth: 1,

      borderTopColor:
        Theme.colors.border,

      paddingTop: 13,

      flexDirection: "row",

      alignItems: "center",

      justifyContent:
        "center",

      gap: 6,
    },

    principalButtonText: {
      fontSize: 11,

      fontWeight: "700",

      color:
        Theme.colors.primary,
    },

    emptyCard: {
      minHeight: 190,

      borderRadius: 20,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",

      padding: 24,
    },

    emptyIcon: {
      width: 54,
      height: 54,

      borderRadius: 18,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginBottom: 12,
    },

    emptyTitle: {
      fontSize: 15,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    emptyDescription: {
      maxWidth: 260,

      marginTop: 5,

      fontSize: 11,

      lineHeight: 17,

      textAlign: "center",

      color:
        Theme.colors
          .textSecondary,
    },

    errorCard: {
      marginBottom: 16,

      padding: 12,

      borderRadius: 14,

      backgroundColor:
        "#FEF2F2",
    },

    errorText: {
      fontSize: 11,

      lineHeight: 16,

      color: "#B91C1C",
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

    pressed: {
      opacity: 0.78,
    },

    disabled: {
      opacity: 0.55,
    },
  });