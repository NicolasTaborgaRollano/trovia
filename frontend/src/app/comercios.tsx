import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { router } from "expo-router";

import { ArrowLeft } from "lucide-react-native";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  comercioService,
  Comercio,
} from "@/features/home/services/comercio.services";

import { StoreCard } from "@/features/home/components/StoreCard";

export default function ComerciosScreen() {
  const [
    comercios,
    setComercios,
  ] = useState<Comercio[]>([]);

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
    async function loadComercios() {
      try {
        const response =
          await comercioService.getComercios();

        if (response.success) {
          setComercios(
            response.comercios
          );
        } else {
          setError(
            "No se pudieron cargar los comercios."
          );
        }
      } catch (error) {
        console.error(
          "Error cargando comercios:",
          error
        );

        setError(
          "No se pudieron cargar los comercios."
        );
      } finally {
        setLoading(false);
      }
    }

    loadComercios();
  }, []);

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(
        "/(tabs)/home"
      );
    }
  }

  function handleComercioPress(
    id: string
  ) {
    router.push({
      pathname:
        "/comercio/[id]",

      params: {
        id,
      },
    });
  }

  function getHorario(
    comercio: Comercio
  ) {
    if (
      !comercio.horario_cierre
    ) {
      return "Horario no disponible";
    }

    return `Abre hasta ${comercio.horario_cierre}`;
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.container
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            style={
              styles.backButton
            }
            onPress={handleGoBack}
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
            style={styles.title}
          >
            Tiendas Cercanas
          </AppText>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        {/* LOADING */}
        {loading && (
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
              Cargando comercios...
            </AppText>
          </View>
        )}

        {/* ERROR */}
        {!loading &&
          error && (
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
                {error}
              </AppText>
            </View>
          )}

        {/* SIN COMERCIOS */}
        {!loading &&
          !error &&
          comercios.length ===
            0 && (
            <View
              style={
                styles.center
              }
            >
              <AppText
                style={
                  styles.emptyText
                }
              >
                No hay comercios disponibles.
              </AppText>
            </View>
          )}

        {/* GRID 2 POR FILA */}
        {!loading &&
          !error &&
          comercios.length >
            0 && (
            <View
              style={
                styles.grid
              }
            >
              {comercios.map(
                (
                  comercio
                ) => (
                  <View
                    key={
                      comercio.id
                    }
                    style={
                      styles.cardWrapper
                    }
                  >
                    <StoreCard
                      name={
                        comercio.nombre
                      }
                      category={
                        comercio.descripcion ??
                        comercio.categoria ??
                        "Sin descripción"
                      }
                      image={
                        comercio.imagen_url ??
                        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1000"
                      }
                      rating={
                        comercio.calificacion ??
                        undefined
                      }
                      distance=""
                      time={
                        getHorario(
                          comercio
                        )
                      }
                      onPress={() =>
                        handleComercioPress(
                          comercio.id
                        )
                      }
                    />
                  </View>
                )
              )}
            </View>
          )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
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

    justifyContent:
      "center",

    alignItems:
      "center",

    backgroundColor:
      Theme.colors.white,
  },

  title: {
    fontSize: 24,

    fontWeight: "700",

    color:
      Theme.colors.text,
  },

  headerSpacer: {
    width: 44,
  },

  /*
   * GRID DE COMERCIOS
   */
  grid: {
    width: "100%",

    flexDirection: "row",

    flexWrap: "wrap",

    justifyContent:
      "space-between",

    rowGap: 14,
  },

  /*
   * DOS CARDS POR FILA
   */
  cardWrapper: {
    width: "48%",

    alignItems: "center",
  },

  center: {
    alignItems: "center",

    justifyContent:
      "center",

    paddingVertical: 40,
  },

  loadingText: {
    marginTop: 12,

    color:
      Theme.colors
        .textSecondary,
  },

  errorText: {
    color:
      Theme.colors.text,

    textAlign: "center",
  },

  emptyText: {
    color:
      Theme.colors
        .textSecondary,

    textAlign: "center",
  },
});