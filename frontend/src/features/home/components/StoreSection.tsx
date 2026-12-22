import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { router } from "expo-router";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  comercioService,
  Comercio,
} from "../services/comercio.services";

import { StoreCard } from "./StoreCard";

interface StoreSectionProps {
  categoria?: string;
  search?: string;
}

function normalizeText(
  value: string
) {
  return value
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .trim()
    .toLowerCase();
}

export function StoreSection({
  categoria = "Todas",
  search = "",
}: StoreSectionProps) {
  const [
    comercios,
    setComercios,
  ] = useState<
    Comercio[]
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

  useEffect(() => {
    async function loadComercios() {
      try {
        setLoading(true);
        setError(null);

        const response =
          await comercioService.getComercios();

        if (
          response.success
        ) {
          setComercios(
            response.comercios
          );
        } else {
          setError(
            "No se pudieron cargar las tiendas."
          );
        }
      } catch (error) {
        console.error(
          "Error cargando comercios:",
          error
        );

        setError(
          "No se pudieron cargar las tiendas."
        );
      } finally {
        setLoading(false);
      }
    }

    loadComercios();
  }, []);

  /*
   * Filtrado local.
   *
   * No necesitamos modificar todavía
   * el backend para Home.
   */
  const filteredComercios =
    useMemo(() => {
      const searchValue =
        normalizeText(
          search
        );

      const selectedCategory =
        normalizeText(
          categoria
        );

      return comercios.filter(
        (comercio) => {
          const nombre =
            normalizeText(
              comercio.nombre
            );

          const categoriaComercio =
            normalizeText(
              comercio.categoria ??
                ""
            );

          /*
           * BUSCADOR
           */
          const matchesSearch =
            !searchValue ||
            nombre.includes(
              searchValue
            ) ||
            categoriaComercio.includes(
              searchValue
            );

          /*
           * CATEGORÍA
           *
           * "Todas" no filtra.
           *
           * "Ofertas" tampoco filtra
           * tiendas porque las ofertas
           * corresponden a productos.
           */
          const matchesCategory =
            categoria ===
              "Todas" ||
            categoria ===
              "Ofertas" ||
            categoriaComercio ===
              selectedCategory;

          return (
            matchesSearch &&
            matchesCategory
          );
        }
      );
    }, [
      comercios,
      categoria,
      search,
    ]);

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

  function handleSeeAllPress() {
    router.push(
      "/comercios"
    );
  }

  return (
    <View
      style={
        styles.container
      }
    >
      {/* Header */}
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
          Tiendas cercanas
        </AppText>

        <Pressable
          onPress={
            handleSeeAllPress
          }
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Ver todas las tiendas"
          style={({
            pressed,
          }) => [
            pressed &&
              styles.seeAllPressed,
          ]}
        >
          <AppText
            weight="medium"
            style={
              styles.seeAll
            }
          >
            Ver todas
          </AppText>
        </Pressable>
      </View>

      {/* Loading */}
      {loading && (
        <AppText
          style={
            styles.message
          }
        >
          Cargando tiendas...
        </AppText>
      )}

      {/* Error */}
      {!loading &&
        error && (
          <AppText
            style={
              styles.message
            }
          >
            {error}
          </AppText>
        )}

      {/* Sin resultados */}
      {!loading &&
        !error &&
        filteredComercios.length ===
          0 && (
          <AppText
            style={
              styles.message
            }
          >
            No encontramos tiendas con estos filtros.
          </AppText>
        )}

      {/* Tiendas */}
      {!loading &&
        !error &&
        filteredComercios.length >
          0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={
              false
            }
            contentContainerStyle={
              styles.list
            }
          >
            {filteredComercios.map(
              (comercio) => (
                <StoreCard
                  key={
                    comercio.id
                  }
                  name={
                    comercio.nombre
                  }
                  category={
                    comercio.categoria ??
                    "Sin categoría"
                  }
                  image={
                    comercio.imagen_url ??
                    ""
                  }
                  onPress={() =>
                    handleComercioPress(
                      comercio.id
                    )
                  }
                />
              )
            )}
          </ScrollView>
        )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingBottom: 24,
    },

    /*
     * HEADER
     */
    header: {
      flexDirection: "row",

      justifyContent:
        "space-between",

      alignItems: "center",

      marginBottom: 16,
    },

    title: {
      fontSize: 20,

      color:
        Theme.colors.text,
    },

    seeAll: {
      fontSize: 13,

      color:
        Theme.colors.primary,
    },

    seeAllPressed: {
      opacity: 0.55,
    },

    /*
     * CARRUSEL
     */
    list: {
      paddingRight: 18,

      gap: 14,
    },

    /*
     * ESTADOS
     */
    message: {
      marginBottom: 18,

      fontSize: 13,

      color:
        Theme.colors
          .textSecondary,
    },
  });