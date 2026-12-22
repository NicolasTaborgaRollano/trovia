import {
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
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
} from "lucide-react-native";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  comercioService,
  Comercio,
} from "@/features/home/services/comercio.services";

import ComercioMap from "@/features/home/components/ComercioMap";

export default function ComercioUbicacionScreen() {
  const {
    id,
  } = useLocalSearchParams<{
    id: string;
  }>();

  const [
    comercio,
    setComercio,
  ] = useState<Comercio | null>(
    null
  );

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

  useEffect(() => {
    let mounted = true;

    async function loadComercio() {
      if (!id) {
        setError(
          "Comercio no encontrado."
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);

        setError(null);

        const response =
          await comercioService.getComercioById(
            id
          );

        if (!mounted) {
          return;
        }

        if (response.success) {
          setComercio(
            response.comercio
          );

          return;
        }

        setError(
          "Comercio no encontrado."
        );
      } catch (error) {
        console.error(
          "Error cargando comercio:",
          error
        );

        if (mounted) {
          setError(
            "No se pudo cargar la ubicación."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadComercio();

    return () => {
      mounted = false;
    };
  }, [id]);

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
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
            Cargando ubicación...
          </AppText>
        </View>
      </Screen>
    );
  }

  if (
    error ||
    !comercio
  ) {
    return (
      <Screen>
        <View
          style={
            styles.center
          }
        >
          <MapPin
            size={42}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />

          <AppText
            style={
              styles.errorText
            }
          >
            {error ??
              "Comercio no encontrado."}
          </AppText>

          <Pressable
            onPress={
              handleGoBack
            }
            style={
              styles.backErrorButton
            }
          >
            <AppText
              style={
                styles.backErrorText
              }
            >
              Volver
            </AppText>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const latitude =
    Number(
      comercio.latitud
    );

  const longitude =
    Number(
      comercio.longitud
    );

  const tieneCoordenadas =
    Number.isFinite(
      latitude
    ) &&
    Number.isFinite(
      longitude
    );

  return (
    <Screen>
      <View
        style={
          styles.container
        }
      >
        {/* HEADER */}

        <View
          style={
            styles.header
          }
        >
          <Pressable
            onPress={
              handleGoBack
            }
            style={
              styles.backButton
            }
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <ArrowLeft
              size={23}
              color={
                Theme.colors.text
              }
              strokeWidth={2}
            />
          </Pressable>

          <View
            style={
              styles.headerText
            }
          >
            <AppText
              weight="bold"
              style={
                styles.title
              }
            >
              Ubicación
            </AppText>

            <AppText
              numberOfLines={1}
              style={
                styles.subtitle
              }
            >
              {comercio.nombre}
            </AppText>
          </View>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        {/* MAPA */}

        {tieneCoordenadas ? (
          <View
            style={
              styles.mapWrapper
            }
          >
            <ComercioMap
              latitude={
                latitude
              }
              longitude={
                longitude
              }
              nombre={
                comercio.nombre
              }
              direccion={
                comercio.direccion
              }
            />
          </View>
        ) : (
          <View
            style={
              styles.noLocation
            }
          >
            <MapPin
              size={42}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />

            <AppText
              weight="bold"
              style={
                styles.noLocationTitle
              }
            >
              Ubicación no disponible
            </AppText>

            <AppText
              style={
                styles.noLocationText
              }
            >
              Esta tienda todavía no
              tiene coordenadas
              registradas.
            </AppText>
          </View>
        )}

        {/* INFORMACIÓN */}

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
                styles.storeName
              }
            >
              {comercio.nombre}
            </AppText>

            {comercio.direccion ? (
              <AppText
                style={
                  styles.address
                }
              >
                {comercio.direccion}
              </AppText>
            ) : null}

            {comercio.ciudad ? (
              <AppText
                style={
                  styles.city
                }
              >
                {comercio.ciudad}
              </AppText>
            ) : null}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,

      backgroundColor:
        Theme.colors.white,
    },

    header: {
      height: 64,

      flexDirection:
        "row",

      alignItems:
        "center",

      paddingHorizontal:
        16,

      backgroundColor:
        Theme.colors.white,

      borderBottomWidth:
        1,

      borderBottomColor:
        "#EEEEEE",
    },

    backButton: {
      width: 42,

      height: 42,

      borderRadius: 21,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Theme.colors.catback,
    },

    headerText: {
      flex: 1,

      marginLeft: 12,

      minWidth: 0,
    },

    title: {
      fontSize: 19,

      lineHeight: 23,

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop: 1,

      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.textSecondary,
    },

    headerSpacer: {
      width: 42,
    },

    mapWrapper: {
      flex: 1,

      overflow:
        "hidden",

      backgroundColor:
        "#EDEDED",
    },

    infoCard: {
      flexDirection:
        "row",

      alignItems:
        "flex-start",

      paddingHorizontal:
        20,

      paddingTop:
        16,

      paddingBottom:
        20,

      backgroundColor:
        Theme.colors.white,
    },

    infoIcon: {
      width: 42,

      height: 42,

      borderRadius: 21,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Theme.colors.catback,
    },

    infoContent: {
      flex: 1,

      marginLeft: 12,

      minWidth: 0,
    },

    storeName: {
      fontSize: 17,

      lineHeight: 21,

      color:
        Theme.colors.text,
    },

    address: {
      marginTop: 3,

      fontSize: 13,

      lineHeight: 18,

      color:
        Theme.colors.textSecondary,
    },

    city: {
      marginTop: 1,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors.textSecondary,
    },

    center: {
      flex: 1,

      alignItems:
        "center",

      justifyContent:
        "center",

      paddingHorizontal:
        30,
    },

    loadingText: {
      marginTop: 12,

      fontSize: 14,

      color:
        Theme.colors.textSecondary,
    },

    errorText: {
      marginTop: 14,

      fontSize: 15,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    backErrorButton: {
      marginTop: 18,

      paddingHorizontal:
        22,

      paddingVertical:
        11,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.primary,
    },

    backErrorText: {
      fontSize: 14,

      color:
        Theme.colors.white,
    },

    noLocation: {
      flex: 1,

      alignItems:
        "center",

      justifyContent:
        "center",

      paddingHorizontal:
        30,
    },

    noLocationTitle: {
      marginTop: 14,

      fontSize: 17,

      color:
        Theme.colors.text,
    },

    noLocationText: {
      marginTop: 6,

      fontSize: 13,

      lineHeight: 19,

      textAlign:
        "center",

      color:
        Theme.colors.textSecondary,
    },
  });