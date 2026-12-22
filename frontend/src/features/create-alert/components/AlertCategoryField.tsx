import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  ChevronDown,
  ChevronUp,
  Tag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

import {
  Categoria,
  categoriaService,
} from "@/features/home/services/categoria.services";

interface AlertCategoryFieldProps {
  value:
    | Categoria
    | null;

  onChange: (
    categoria:
      | Categoria
      | null
  ) => void;
}

export function AlertCategoryField({
  value,
  onChange,
}: AlertCategoryFieldProps) {
  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    categorias,
    setCategorias,
  ] = useState<
    Categoria[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  /*
   * =====================================================
   * CARGAR CATEGORÍAS
   * =====================================================
   */

  useEffect(() => {
    if (!open) {
      return;
    }

    if (
      categorias.length >
      0
    ) {
      return;
    }

    loadCategorias();
  }, [
    open,
    categorias.length,
  ]);

  async function loadCategorias() {
    try {
      setLoading(
        true
      );

      setError(
        null
      );

      const response =
        await categoriaService.getCategorias();

      const activas = (
        response.categorias ??
        []
      ).filter(
        (
          categoria
        ) =>
          categoria.activo
      );

      setCategorias(
        activas
      );
    } catch (err) {
      console.error(
        "Error cargando categorías:",
        err
      );

      setError(
        "No pudimos cargar las categorías."
      );
    } finally {
      setLoading(
        false
      );
    }
  }

  /*
   * =====================================================
   * SELECCIONAR
   * =====================================================
   */

  function selectCategoria(
    categoria:
      | Categoria
      | null
  ) {
    onChange(
      categoria
    );

    setOpen(
      false
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.section
      }
    >
      {/*
       * ===============================================
       * LABEL
       * ===============================================
       */}

      <AppText
        weight="bold"
        style={
          styles.label
        }
      >
        Categoría
      </AppText>

      {/*
       * ===============================================
       * SELECT
       * ===============================================
       */}

      <Pressable
        onPress={() =>
          setOpen(
            !open
          )
        }
        style={({
          pressed,
        }) => [
          styles.field,

          open &&
            styles.fieldOpen,

          pressed &&
            styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Elegir categoría"
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <Tag
            size={20}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.content
          }
        >
          <AppText
            style={
              styles.fieldLabel
            }
          >
            Selecciona una categoría
          </AppText>

          <AppText
            weight="bold"
            numberOfLines={1}
            style={
              styles.value
            }
          >
            {value?.nombre ??
              "Cualquier categoría"}
          </AppText>
        </View>

        <View
          style={
            styles.arrowContainer
          }
        >
          {open ? (
            <ChevronUp
              size={20}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          ) : (
            <ChevronDown
              size={20}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          )}
        </View>
      </Pressable>

      {/*
       * ===============================================
       * DROPDOWN
       * ===============================================
       */}

      {open ? (
        <View
          style={
            styles.dropdown
          }
        >
          {loading ? (
            <View
              style={
                styles.loading
              }
            >
              <ActivityIndicator
                size="small"
                color={
                  Theme.colors.primary
                }
              />

              <AppText
                style={
                  styles.loadingText
                }
              >
                Cargando categorías...
              </AppText>
            </View>
          ) : error ? (
            <View
              style={
                styles.errorContainer
              }
            >
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={20}
                color={
                  Theme.colors.error
                }
              />

              <AppText
                style={
                  styles.errorText
                }
              >
                {
                  error
                }
              </AppText>
            </View>
          ) : (
            <ScrollView
              nestedScrollEnabled
              showsVerticalScrollIndicator={
                false
              }
              style={
                styles.dropdownScroll
              }
              contentContainerStyle={
                styles.dropdownContent
              }
            >
              {/*
               * =======================================
               * CUALQUIER CATEGORÍA
               * =======================================
               */}

              <Pressable
                onPress={() =>
                  selectCategoria(
                    null
                  )
                }
                style={({
                  pressed,
                }) => [
                  styles.option,

                  !value &&
                    styles.optionSelected,

                  pressed &&
                    styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.optionIcon,

                    !value &&
                      styles.optionIconSelected,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="shape-outline"
                    size={19}
                    color={
                      Theme.colors.primary
                    }
                  />
                </View>

                <View
                  style={
                    styles.optionContent
                  }
                >
                  <AppText
                    weight="bold"
                    style={
                      styles.optionText
                    }
                  >
                    Cualquier categoría
                  </AppText>

                  <AppText
                    style={
                      styles.optionSubtitle
                    }
                  >
                    Buscar en todo
                  </AppText>
                </View>

                {!value ? (
                  <View
                    style={
                      styles.checkCircle
                    }
                  >
                    <MaterialCommunityIcons
                      name="check"
                      size={15}
                      color={
                        Theme.colors.white
                      }
                    />
                  </View>
                ) : null}
              </Pressable>

              {/*
               * =======================================
               * CATEGORÍAS REALES
               * =======================================
               */}

              {categorias.map(
                (
                  categoria
                ) => {
                  const selected =
                    value?.id ===
                    categoria.id;

                  return (
                    <Pressable
                      key={
                        categoria.id
                      }
                      onPress={() =>
                        selectCategoria(
                          categoria
                        )
                      }
                      style={({
                        pressed,
                      }) => [
                        styles.option,

                        selected &&
                          styles.optionSelected,

                        pressed &&
                          styles.pressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.optionIcon,

                          selected &&
                            styles.optionIconSelected,
                        ]}
                      >
                        <Tag
                          size={18}
                          color={
                            Theme.colors.primary
                          }
                          strokeWidth={2}
                        />
                      </View>

                      <View
                        style={
                          styles.optionContent
                        }
                      >
                        <AppText
                          weight="bold"
                          numberOfLines={
                            1
                          }
                          style={
                            styles.optionText
                          }
                        >
                          {
                            categoria.nombre
                          }
                        </AppText>
                      </View>

                      {selected ? (
                        <View
                          style={
                            styles.checkCircle
                          }
                        >
                          <MaterialCommunityIcons
                            name="check"
                            size={15}
                            color={
                              Theme.colors.white
                            }
                          />
                        </View>
                      ) : null}
                    </Pressable>
                  );
                }
              )}
            </ScrollView>
          )}
        </View>
      ) : null}

      {/*
       * ===============================================
       * HELPER
       * ===============================================
       */}

      <AppText
        style={
          styles.helper
        }
      >
        Déjalo en cualquier categoría si quieres que Trovia busque en todo.
      </AppText>
    </View>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    section: {
      marginHorizontal:
        Theme.spacing.lg,

      marginBottom:
        21,

      zIndex:
        10,
    },

    /*
     * ===================================================
     * LABEL
     * ===================================================
     */

    label: {
      marginBottom:
        9,

      fontSize:
        15,

      lineHeight:
        19,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * FIELD
     * ===================================================
     */

    field: {
      minHeight:
        62,

      paddingHorizontal:
        12,

      paddingVertical:
        9,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,

      borderRadius:
        16,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    fieldOpen: {
      borderColor:
        "#CDBFFF",
    },

    iconContainer: {
      width:
        42,

      height:
        42,

      marginRight:
        11,

      borderRadius:
        12,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    content: {
      flex:
        1,

      minWidth:
        0,
    },

    fieldLabel: {
      marginBottom:
        2,

      fontSize:
        9,

      lineHeight:
        12,

      color:
        Theme.colors.textMuted,
    },

    value: {
      fontSize:
        13,

      lineHeight:
        17,

      color:
        Theme.colors.text,
    },

    arrowContainer: {
      width:
        34,

      height:
        34,

      marginLeft:
        8,

      borderRadius:
        10,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * DROPDOWN
     * ===================================================
     */

    dropdown: {
      width:
        "100%",

      maxHeight:
        265,

      marginTop:
        7,

      padding:
        6,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,

      borderRadius:
        16,

      backgroundColor:
        Theme.colors.white,

      shadowColor:
        "#000",

      shadowOffset: {
        width:
          0,

        height:
          5,
      },

      shadowOpacity:
        0.08,

      shadowRadius:
        12,

      elevation:
        6,
    },

    dropdownScroll: {
      maxHeight:
        250,
    },

    dropdownContent: {
      gap:
        3,
    },

    /*
     * ===================================================
     * OPTIONS
     * ===================================================
     */

    option: {
      minHeight:
        52,

      paddingHorizontal:
        9,

      paddingVertical:
        6,

      borderRadius:
        12,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    optionSelected: {
      backgroundColor:
        "#F4F0FF",
    },

    optionIcon: {
      width:
        36,

      height:
        36,

      marginRight:
        10,

      borderRadius:
        10,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    optionIconSelected: {
      backgroundColor:
        "#EAE2FF",
    },

    optionContent: {
      flex:
        1,

      minWidth:
        0,
    },

    optionText: {
      fontSize:
        12.5,

      lineHeight:
        16,

      color:
        Theme.colors.text,
    },

    optionSubtitle: {
      marginTop:
        1,

      fontSize:
        9,

      lineHeight:
        12,

      color:
        Theme.colors.textSecondary,
    },

    checkCircle: {
      width:
        24,

      height:
        24,

      marginLeft:
        8,

      borderRadius:
        12,

      backgroundColor:
        Theme.colors.primary,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * STATES
     * ===================================================
     */

    loading: {
      minHeight:
        80,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    loadingText: {
      marginTop:
        7,

      fontSize:
        10,

      color:
        Theme.colors.textSecondary,
    },

    errorContainer: {
      minHeight:
        70,

      paddingHorizontal:
        10,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        7,
    },

    errorText: {
      fontSize:
        10,

      color:
        Theme.colors.error,
    },

    /*
     * ===================================================
     * HELPER
     * ===================================================
     */

    helper: {
      marginTop:
        7,

      paddingHorizontal:
        2,

      fontSize:
        10.5,

      lineHeight:
        15,

      color:
        Theme.colors.textSecondary,
    },

    pressed: {
      opacity:
        0.72,
    },
  });