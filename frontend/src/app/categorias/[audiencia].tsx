import {
  useEffect,
  useState,
} from "react";

import {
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
} from "lucide-react-native";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  CategoryGroup,
} from "@/features/categories/components/CategoryGroup";

import {
  audiences,
} from "@/features/categories/constants/categoryCatalog";

import type {
  AudienceKey,
} from "@/features/categories/constants/categoryCatalog";

import {
  categoriaService,
} from "@/features/home/services/categoria.services";

import type {
  CategoriaPorAudiencia,
} from "@/features/home/services/categoria.services";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * TIPOS
 * =====================================================
 */

interface CategoryItemData {
  key: string;
  label: string;
}

interface CategoryGroupData {
  title: string;
  categories: CategoryItemData[];
}

/*
 * =====================================================
 * NORMALIZAR TEXTO
 * =====================================================
 */

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/*
 * =====================================================
 * NORMALIZAR NOMBRE DE CATEGORÍA
 * =====================================================
 *
 * Traje de baño
 * Trajes de baño
 * Traje_Bano
 * Trajes_Bano
 *
 * Todas estas variantes utilizan:
 *
 * "Trajes de baño"
 *
 * El resto de las categorías conserva su nombre.
 * =====================================================
 */

function getCategoryLabel(nombre: string): string {
  const normalized = normalizeText(nombre);

  const isTrajesBano = [
    "traje de bano",
    "trajes de bano",
    "traje bano",
    "trajes bano",
  ].includes(normalized);

  if (isTrajesBano) {
    return "Trajes de baño";
  }

  return nombre.trim();
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export default function AudienceCategoriesScreen() {
  /*
   * ===================================================
   * PARÁMETROS
   * ===================================================
   */

  const {
    audiencia,
  } = useLocalSearchParams<{
    audiencia?: string;
  }>();

  /*
   * ===================================================
   * AUDIENCIA ACTUAL
   * ===================================================
   */

  const audienceKey = normalizeText(
    audiencia ?? ""
  ) as AudienceKey;

  const audience = audiences.find(
    (item) => item.key === audienceKey
  );

  /*
   * ===================================================
   * ESTADOS
   * ===================================================
   */

  const [
    categorias,
    setCategorias,
  ] = useState<CategoriaPorAudiencia[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /*
   * ===================================================
   * CARGAR CATEGORÍAS DESDE POSTGRESQL
   * ===================================================
   *
   * Hombre -> su propio listado.
   * Mujer  -> su propio listado.
   * Niños  -> su propio listado.
   * ===================================================
   */

  useEffect(() => {
    let activo = true;

    async function loadCategorias() {
      if (!audience) {
        if (activo) {
          setCategorias([]);

          setError(
            "Audiencia no encontrada."
          );

          setLoading(false);
        }

        return;
      }

      try {
        setLoading(true);

        setError(null);

        setCategorias([]);

        const response =
          await categoriaService.getCategoriasByAudiencia(
            audience.label
          );

        if (!activo) {
          return;
        }

        if (response.success) {
          /*
           * =============================================
           * DIAGNÓSTICO GENERAL DE AUDIENCIA
           * =============================================
           *
           * Este diagnóstico nos permite comparar:
           *
           * Hombre
           * Mujer
           * Niños
           *
           * utilizando exactamente el mismo flujo.
           */

          console.log(
            "============================================="
          );

          console.log(
            "[TROVIA] DIAGNÓSTICO DE AUDIENCIA"
          );

          console.log(
            "============================================="
          );

          console.log(
            "[TROVIA] audiencia recibida por la ruta:",
            audiencia
          );

          console.log(
            "[TROVIA] audienceKey:",
            audienceKey
          );

          console.log(
            "[TROVIA] audiencia enviada al API:",
            audience.label
          );

          console.log(
            "[TROVIA] cantidad de categorías recibidas:",
            response.categorias.length
          );

          console.log(
            "[TROVIA] categorías recibidas:",
            response.categorias.map(
              (categoria) => ({
                id: categoria.id,

                nombre:
                  categoria.nombre,

                nombreNormalizado:
                  getCategoryLabel(
                    categoria.nombre
                  ),

                seccion:
                  categoria.seccion,

                orden:
                  categoria.orden,

                activo:
                  categoria.activo,
              })
            )
          );

          /*
           * =============================================
           * DIAGNÓSTICO POR SECCIÓN
           * =============================================
           */

          const diagnosticoPorSeccion =
            response.categorias.reduce<
              Record<string, string[]>
            >(
              (
                acumulado,
                categoria
              ) => {
                const seccion =
                  categoria.seccion?.trim() ||
                  "Otros";

                if (
                  !acumulado[seccion]
                ) {
                  acumulado[seccion] = [];
                }

                acumulado[
                  seccion
                ].push(
                  getCategoryLabel(
                    categoria.nombre
                  )
                );

                return acumulado;
              },
              {}
            );

          console.log(
            "[TROVIA] categorías agrupadas por sección:",
            diagnosticoPorSeccion
          );

          console.log(
            "============================================="
          );

          setCategorias(
            response.categorias
          );
        } else {
          setCategorias([]);

          setError(
            response.message ??
              "No se pudieron cargar las categorías."
          );

          console.error(
            "[TROVIA] El servicio respondió success=false:",
            response
          );
        }
      } catch (error) {
        console.error(
          "[TROVIA] Error cargando categorías por audiencia:",
          error
        );

        if (activo) {
          setCategorias([]);

          setError(
            "No se pudieron cargar las categorías."
          );
        }
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    }

    loadCategorias();

    return () => {
      activo = false;
    };
  }, [
    audienceKey,
    audience?.label,
  ]);

  /*
   * ===================================================
   * AGRUPAR CATEGORÍAS POR SECCIÓN
   * ===================================================
   *
   * Se conserva el orden recibido desde PostgreSQL:
   *
   * 1. Ropa
   * 2. Calzados
   * 3. Accesorios
   *
   * Dentro de cada sección se respeta ac.orden.
   * ===================================================
   */

  const groups =
    categorias.reduce<CategoryGroupData[]>(
      (
        grupos,
        categoria
      ) => {
        const seccion =
          categoria.seccion?.trim() ||
          "Otros";

        const categoryLabel =
          getCategoryLabel(
            categoria.nombre
          );

        const grupoExistente =
          grupos.find(
            (grupo) =>
              grupo.title === seccion
          );

        /*
         * ===============================================
         * GRUPO EXISTENTE
         * ===============================================
         */

        if (grupoExistente) {
          grupoExistente.categories.push({
            key: categoria.id,

            label: categoryLabel,
          });

          return grupos;
        }

        /*
         * ===============================================
         * NUEVO GRUPO
         * ===============================================
         */

        grupos.push({
          title: seccion,

          categories: [
            {
              key: categoria.id,

              label: categoryLabel,
            },
          ],
        });

        return grupos;
      },
      []
    );

  /*
   * ===================================================
   * DIAGNÓSTICO DE GRUPOS GENERADOS
   * ===================================================
   */

  console.log(
    "[TROVIA] grupos generados:",
    groups.map(
      (group) => ({
        title:
          group.title,

        cantidad:
          group.categories.length,

        categorias:
          group.categories.map(
            (category) =>
              category.label
          ),
      })
    )
  );

  /*
   * ===================================================
   * OFERTAS
   * ===================================================
   *
   * Hombre conserva la lógica especial existente:
   * si Ropa no trae Ofertas desde PostgreSQL,
   * se agrega visualmente al principio.
   *
   * Niños ya tiene Ofertas en PostgreSQL,
   * por lo que no se agrega artificialmente.
   * ===================================================
   */

  const groupsWithOffers =
    groups.map((group) => {
      if (
        audienceKey !== "hombre" ||
        normalizeText(group.title) !== "ropa"
      ) {
        return group;
      }

      const yaExiste =
        group.categories.some(
          (category) =>
            normalizeText(
              category.label
            ) === "ofertas"
        );

      if (yaExiste) {
        return group;
      }

      return {
        ...group,

        categories: [
          {
            key: "ofertas",
            label: "Ofertas",
          },

          ...group.categories,
        ],
      };
    });

  /*
   * ===================================================
   * VOLVER
   * ===================================================
   */

  function handleBack() {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace(
      "/categories"
    );
  }

  /*
   * ===================================================
   * ABRIR CATEGORÍA
   * ===================================================
   *
   * Se envían:
   *
   * categoria -> Nombre de categoría.
   * audiencia -> hombre, mujer o ninos.
   * ===================================================
   */

  function handleCategoryPress(
    category: string
  ) {
    router.push({
      pathname:
        "/categoria/[categoria]",

      params: {
        categoria:
          category,

        audiencia:
          audienceKey,
      },
    });
  }

  /*
   * ===================================================
   * INTERFAZ
   * ===================================================
   */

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
        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <View
          style={
            styles.header
          }
        >
          <Pressable
            onPress={
              handleBack
            }
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({ pressed }) => [
              styles.backButton,

              pressed &&
                styles.backButtonPressed,
            ]}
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
              styles.headerText
            }
          >
            <AppText
              style={
                styles.eyebrow
              }
            >
              CATEGORÍAS
            </AppText>

            <AppText
              style={
                styles.title
              }
            >
              {
                audience?.label ??
                "Categorías"
              }
            </AppText>

            {audience && (
              <AppText
                style={
                  styles.subtitle
                }
              >
                {
                  audience.subtitle
                }
              </AppText>
            )}
          </View>
        </View>

        {/*
         * ===============================================
         * CARGANDO
         * ===============================================
         */}

        {loading && (
          <View
            style={
              styles.status
            }
          >
            <AppText
              style={
                styles.statusText
              }
            >
              Cargando categorías...
            </AppText>
          </View>
        )}

        {/*
         * ===============================================
         * ERROR
         * ===============================================
         */}

        {!loading &&
          error && (
            <View
              style={
                styles.status
              }
            >
              <AppText
                style={
                  styles.emptyTitle
                }
              >
                No pudimos cargar las categorías
              </AppText>

              <AppText
                style={
                  styles.emptyText
                }
              >
                {error}
              </AppText>
            </View>
          )}

        {/*
         * ===============================================
         * SIN CATEGORÍAS
         * ===============================================
         */}

        {!loading &&
          !error &&
          groups.length === 0 && (
            <View
              style={
                styles.empty
              }
            >
              <AppText
                style={
                  styles.emptyTitle
                }
              >
                Próximamente
              </AppText>

              <AppText
                style={
                  styles.emptyText
                }
              >
                Estamos preparando estas categorías.
              </AppText>
            </View>
          )}

        {/*
         * ===============================================
         * GRUPOS DE CATEGORÍAS
         * ===============================================
         *
         * Se pasa la audiencia correcta para
         * seleccionar las imágenes de:
         *
         * Hombres/
         * Mujeres/
         * Ninos/
         * ===============================================
         */}

        {!loading &&
          !error &&
          groupsWithOffers.map(
            (group) => (
              <CategoryGroup
                key={
                  group.title
                }
                group={
                  group
                }
                audiencia={
                  audience?.label ??
                  audienceKey
                }
                onCategoryPress={
                  handleCategoryPress
                }
              />
            )
          )}
      </ScrollView>
    </Screen>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles = StyleSheet.create({
  /*
   * ===================================================
   * CONTENEDOR
   * ===================================================
   */

  container: {
    paddingHorizontal: 20,

    paddingTop: 20,

    paddingBottom: 40,
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    width: "100%",

    flexDirection: "row",

    alignItems: "flex-start",

    marginBottom: 30,
  },

  /*
   * ===================================================
   * BOTÓN VOLVER
   * ===================================================
   */

  backButton: {
    width: 44,

    height: 44,

    borderRadius: 22,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor:
      Theme.colors.white,

    marginRight: 12,
  },

  backButtonPressed: {
    opacity: 0.7,

    transform: [
      {
        scale: 0.96,
      },
    ],
  },

  /*
   * ===================================================
   * TEXTOS DEL HEADER
   * ===================================================
   */

  headerText: {
    flex: 1,

    paddingTop: 1,
  },

  eyebrow: {
    fontSize: 10,

    lineHeight: 13,

    fontWeight: "700",

    letterSpacing: 1.3,

    color: Theme.colors.primary,
  },

  title: {
    marginTop: 2,

    fontSize: 30,

    lineHeight: 36,

    fontWeight: "700",

    color: Theme.colors.text,
  },

  subtitle: {
    marginTop: 4,

    fontSize: 13,

    lineHeight: 18,

    color:
      Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * ESTADOS
   * ===================================================
   */

  status: {
    width: "100%",

    minHeight: 180,

    paddingHorizontal: 20,

    alignItems: "center",

    justifyContent: "center",
  },

  statusText: {
    fontSize: 13,

    color:
      Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * ESTADO VACÍO
   * ===================================================
   */

  empty: {
    width: "100%",

    paddingVertical: 60,

    alignItems: "center",
  },

  emptyTitle: {
    fontSize: 19,

    fontWeight: "700",

    textAlign: "center",

    color: Theme.colors.text,
  },

  emptyText: {
    marginTop: 5,

    maxWidth: 280,

    fontSize: 13,

    lineHeight: 18,

    textAlign: "center",

    color:
      Theme.colors.textSecondary,
  },
});