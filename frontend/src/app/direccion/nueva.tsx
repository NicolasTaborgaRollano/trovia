import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  ArrowLeft,
  Home,
  MapPin,
  Navigation,
} from "lucide-react-native";

import { useState } from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import AddressPickerMap from "@/features/delivery/components/AddressPickerMap";

import { direccionService } from "@/features/home/services/direccion.services";

interface MapPoint {
  latitude: number;
  longitude: number;
}

export default function NuevaDireccionScreen() {
  const params =
    useLocalSearchParams<{
      returnTo?: string;
    }>();

  const [
    nombre,
    setNombre,
  ] = useState("");

  const [
    direccion,
    setDireccion,
  ] = useState("");

  const [
    referencia,
    setReferencia,
  ] = useState("");

  const [
    ubicacion,
    setUbicacion,
  ] = useState<MapPoint | null>(
    null
  );

  const [
    guardando,
    setGuardando,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace(
      "/checkout"
    );
  }

  async function handleGuardar() {
    if (guardando) {
      return;
    }

    const nombreLimpio =
      nombre.trim();

    const direccionLimpia =
      direccion.trim();

    const referenciaLimpia =
      referencia.trim();

    if (!nombreLimpio) {
      setError(
        "Escribe un nombre para esta dirección."
      );

      return;
    }

    if (!direccionLimpia) {
      setError(
        "Ingresa la dirección de entrega."
      );

      return;
    }

    if (!ubicacion) {
      setError(
        "Marca el punto exacto de entrega en el mapa."
      );

      return;
    }

    try {
      setGuardando(true);
      setError(null);

      const response =
        await direccionService.crearDireccion({
          nombre:
            nombreLimpio,

          direccion:
            direccionLimpia,

          referencia:
            referenciaLimpia ||
            null,

          latitud:
            ubicacion.latitude,

          longitud:
            ubicacion.longitude,
        });

      if (
        !response.success ||
        !response.direccion
      ) {
        setError(
          response.message ||
            "No se pudo guardar la dirección."
        );

        return;
      }

      if (
        params.returnTo ===
        "checkout"
      ) {
        router.replace({
          pathname:
            "/checkout",

          params: {
            direccion_id:
              response.direccion.id,
          },
        });

        return;
      }

      if (router.canGoBack()) {
        router.back();

        return;
      }

      router.replace(
        "/checkout"
      );
    } catch (err) {
      console.error(
        "Error creando dirección:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la dirección."
      );
    } finally {
      setGuardando(false);
    }
  }

  const formularioCompleto =
    nombre.trim() !== "" &&
    direccion.trim() !== "" &&
    ubicacion !== null;

  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
        } as any)
      : null;

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        keyboardShouldPersistTaps="handled"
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
            Nueva dirección
          </AppText>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        <View
          style={
            styles.hero
          }
        >
          <View
            style={
              styles.heroIcon
            }
          >
            <MapPin
              size={28}
              color={
                Theme.colors.primary
              }
            />
          </View>

          <View
            style={
              styles.heroContent
            }
          >
            <AppText
              style={
                styles.heroTitle
              }
            >
              ¿Dónde entregamos?
            </AppText>

            <AppText
              style={
                styles.heroDescription
              }
            >
              Guarda tu dirección y
              marca el punto exacto
              donde quieres recibir
              tus pedidos.
            </AppText>
          </View>
        </View>

        <View
          style={
            styles.section
          }
        >
          <View
            style={
              styles.sectionTitleRow
            }
          >
            <Home
              size={19}
              color={
                Theme.colors.primary
              }
            />

            <AppText
              style={
                styles.sectionTitle
              }
            >
              Identifica tu dirección
            </AppText>
          </View>

          <View
            style={
              styles.field
            }
          >
            <AppText
              style={
                styles.label
              }
            >
              Nombre
            </AppText>

            <TextInput
              value={nombre}
              onChangeText={(
                value
              ) => {
                setNombre(value);

                setError(null);
              }}
              placeholder="Ej. Casa, Trabajo..."
              placeholderTextColor={
                Theme.colors.textMuted
              }
              maxLength={60}
              editable={!guardando}
              style={[
                styles.input,
                webInputStyle,
              ]}
            />

            <AppText
              style={
                styles.helperText
              }
            >
              Esto te ayudará a
              reconocerla fácilmente
              después.
            </AppText>
          </View>
        </View>

        <View
          style={
            styles.section
          }
        >
          <View
            style={
              styles.sectionTitleRow
            }
          >
            <Navigation
              size={19}
              color={
                Theme.colors.primary
              }
            />

            <AppText
              style={
                styles.sectionTitle
              }
            >
              Dirección
            </AppText>
          </View>

          <View
            style={
              styles.field
            }
          >
            <AppText
              style={
                styles.label
              }
            >
              Dirección escrita
            </AppText>

            <TextInput
              value={direccion}
              onChangeText={(
                value
              ) => {
                setDireccion(
                  value
                );

                setError(null);
              }}
              placeholder="Calle, avenida, número..."
              placeholderTextColor={
                Theme.colors.textMuted
              }
              editable={!guardando}
              style={[
                styles.input,
                webInputStyle,
              ]}
            />
          </View>

          <View
            style={
              styles.field
            }
          >
            <AppText
              style={
                styles.label
              }
            >
              Referencia
            </AppText>

            <TextInput
              value={referencia}
              onChangeText={(
                value
              ) => {
                setReferencia(
                  value
                );

                setError(null);
              }}
              placeholder="Edificio, piso, puerta, referencia..."
              placeholderTextColor={
                Theme.colors.textMuted
              }
              multiline
              editable={!guardando}
              style={[
                styles.input,
                styles.textArea,
                webInputStyle,
              ]}
            />
          </View>
        </View>

        <View
          style={
            styles.section
          }
        >
          <View
            style={
              styles.sectionTitleRow
            }
          >
            <MapPin
              size={19}
              color={
                Theme.colors.primary
              }
            />

            <AppText
              style={
                styles.sectionTitle
              }
            >
              Punto exacto de entrega
            </AppText>
          </View>

          <AppText
            style={
              styles.mapDescription
            }
          >
            Usa tu ubicación actual o
            toca directamente el mapa
            para indicar exactamente
            dónde debe llegar el
            repartidor.
          </AppText>

          <View
            style={
              styles.mapWrapper
            }
          >
            <AddressPickerMap
              value={
                ubicacion
              }
              onChange={(
                point: MapPoint
              ) => {
                setUbicacion(
                  point
                );

                setError(null);
              }}
            />
          </View>

          {ubicacion ? (
            <View
              style={
                styles.locationSelected
              }
            >
              <View
                style={
                  styles.locationSelectedIcon
                }
              >
                <MapPin
                  size={17}
                  color={
                    Theme.colors.primary
                  }
                />
              </View>

              <View
                style={
                  styles.locationSelectedContent
                }
              >
                <AppText
                  style={
                    styles.locationSelectedTitle
                  }
                >
                  Punto seleccionado
                </AppText>

                <AppText
                  style={
                    styles.locationSelectedText
                  }
                >
                  Tu delivery utilizará
                  este punto como destino
                  de entrega.
                </AppText>
              </View>
            </View>
          ) : (
            <View
              style={
                styles.locationPending
              }
            >
              <MapPin
                size={17}
                color={
                  Theme.colors.textMuted
                }
              />

              <AppText
                style={
                  styles.locationPendingText
                }
              >
                Todavía no marcaste el
                punto exacto.
              </AppText>
            </View>
          )}
        </View>

        {error ? (
          <View
            style={
              styles.errorBox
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

        <Pressable
          disabled={
            !formularioCompleto ||
            guardando
          }
          onPress={
            handleGuardar
          }
          style={({
            pressed,
          }) => [
            styles.saveButton,

            (!formularioCompleto ||
              guardando) &&
              styles.saveButtonDisabled,

            pressed &&
              formularioCompleto &&
              !guardando &&
              styles.pressed,
          ]}
        >
          {guardando ? (
            <ActivityIndicator
              size="small"
              color={
                Theme.colors.white
              }
            />
          ) : (
            <>
              <MapPin
                size={18}
                color={
                  Theme.colors.white
                }
              />

              <AppText
                style={
                  styles.saveButtonText
                }
              >
                Guardar dirección
              </AppText>
            </>
          )}
        </Pressable>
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
      marginBottom: 26,
    },

    backButton: {
      width: 44,
      height: 44,
      borderRadius: 22,

      justifyContent: "center",
      alignItems: "center",

      backgroundColor:
        Theme.colors.white,
    },

    title: {
      fontSize: 22,
      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    headerSpacer: {
      width: 44,
    },

    hero: {
      flexDirection: "row",
      alignItems: "center",

      marginBottom: 30,
    },

    heroIcon: {
      width: 58,
      height: 58,

      borderRadius: 29,

      backgroundColor:
        Theme.colors.catback,

      justifyContent: "center",
      alignItems: "center",

      marginRight: 14,
    },

    heroContent: {
      flex: 1,
    },

    heroTitle: {
      fontSize: 19,
      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    heroDescription: {
      marginTop: 4,

      fontSize: 13,
      lineHeight: 19,

      color:
        Theme.colors
          .textSecondary,
    },

    section: {
      marginBottom: 27,
    },

    sectionTitleRow: {
      flexDirection: "row",
      alignItems: "center",

      gap: 7,

      marginBottom: 14,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    field: {
      marginBottom: 16,
    },

    label: {
      fontSize: 13,
      fontWeight: "600",

      marginBottom: 7,

      color:
        Theme.colors
          .textSecondary,
    },

    input: {
      minHeight: 50,

      paddingHorizontal: 14,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 15,

      backgroundColor:
        Theme.colors.white,

      color:
        Theme.colors.text,

      fontSize: 14,
    },

    textArea: {
      minHeight: 92,

      paddingTop: 14,

      textAlignVertical: "top",
    },

    helperText: {
      marginTop: 6,

      fontSize: 10,
      lineHeight: 14,

      color:
        Theme.colors.textMuted,
    },

    mapDescription: {
      marginTop: -4,
      marginBottom: 12,

      fontSize: 11,
      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    mapWrapper: {
      width: "100%",

      borderRadius: 18,

      overflow: "hidden",
    },

    locationSelected: {
      marginTop: 12,

      minHeight: 58,

      padding: 11,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      flexDirection: "row",

      alignItems: "center",
    },

    locationSelectedIcon: {
      width: 36,
      height: 36,

      borderRadius: 11,

      backgroundColor:
        Theme.colors.white,

      justifyContent: "center",
      alignItems: "center",

      marginRight: 10,
    },

    locationSelectedContent: {
      flex: 1,
    },

    locationSelectedTitle: {
      fontSize: 12,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    locationSelectedText: {
      marginTop: 2,

      fontSize: 10,
      lineHeight: 14,

      color:
        Theme.colors
          .textSecondary,
    },

    locationPending: {
      marginTop: 12,

      minHeight: 48,

      paddingHorizontal: 13,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      flexDirection: "row",

      alignItems: "center",

      gap: 8,
    },

    locationPendingText: {
      flex: 1,

      fontSize: 11,

      color:
        Theme.colors
          .textSecondary,
    },

    errorBox: {
      marginBottom: 16,

      padding: 14,

      borderRadius: 14,

      backgroundColor:
        "#FEF2F2",

      borderWidth: 1,

      borderColor:
        "#FECACA",
    },

    errorText: {
      fontSize: 13,

      color:
        Theme.colors.error,

      textAlign: "center",
    },

    saveButton: {
      height: 54,

      borderRadius: 17,

      backgroundColor:
        Theme.colors.primary,

      flexDirection: "row",

      justifyContent: "center",
      alignItems: "center",

      gap: 8,
    },

    saveButtonDisabled: {
      opacity: 0.45,
    },

    saveButtonText: {
      fontSize: 16,

      fontWeight: "700",

      color:
        Theme.colors.white,
    },

    pressed: {
      opacity: 0.78,
    },
  });