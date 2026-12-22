import {
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  Check,
  Search,
  X,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  FilterOption,
} from "../types";

/*
 * =====================================================
 * PROPS
 * =====================================================
 */

interface FilterPickerModalProps {
  visible: boolean;

  title: string;

  items: FilterOption[];

  selectedId: string | null;

  loading?: boolean;

  allLabel: string;

  onSelect: (id: string) => void;

  onClear: () => void;

  onClose: () => void;
}

/*
 * =====================================================
 * NORMALIZAR TEXTO
 * =====================================================
 */

function normalizeText(
  value: string
): string {
  return value
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .trim()
    .toLowerCase();
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function FilterPickerModal({
  visible,
  title,
  items,
  selectedId,
  loading = false,
  allLabel,
  onSelect,
  onClear,
  onClose,
}: FilterPickerModalProps) {
  /*
   * ===================================================
   * BÚSQUEDA
   * ===================================================
   */

  const [
    search,
    setSearch,
  ] = useState("");

  /*
   * ===================================================
   * FILTRAR OPCIONES
   * ===================================================
   */

  const filteredItems = useMemo(() => {
    const query =
      normalizeText(search);

    if (!query) {
      return items;
    }

    return items.filter(
      (item) =>
        normalizeText(
          item.label
        ).includes(query)
    );
  }, [
    items,
    search,
  ]);

  /*
   * ===================================================
   * CERRAR
   * ===================================================
   */

  function handleClose() {
    setSearch("");

    onClose();
  }

  /*
   * ===================================================
   * SELECCIONAR
   * ===================================================
   */

  function handleSelect(
    id: string
  ) {
    /*
     * Evitamos llamar al hook cuando se pulsa
     * nuevamente la opción ya seleccionada.
     *
     * Esto importa porque el hook existente
     * utiliza lógica de alternancia.
     */

    if (
      id !== selectedId
    ) {
      onSelect(id);
    }

    handleClose();
  }

  /*
   * ===================================================
   * MOSTRAR TODAS
   * ===================================================
   */

  function handleSelectAll() {
    if (
      selectedId !== null
    ) {
      onClear();
    }

    handleClose();
  }

  /*
   * ===================================================
   * UI
   * ===================================================
   */

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={
        handleClose
      }
    >
      <SafeAreaView
        style={styles.screen}
        edges={[
          "top",
          "bottom",
        ]}
      >
        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <View style={styles.header}>
          <Pressable
            onPress={
              handleClose
            }
            accessibilityRole="button"
            accessibilityLabel="Cerrar selector"
            hitSlop={8}
            style={({
              pressed,
            }) => [
              styles.closeButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <X
              size={22}
              color={
                Theme.colors.text
              }
            />
          </Pressable>

          <AppText
            weight="bold"
            style={styles.title}
          >
            {title}
          </AppText>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        {/*
         * ===============================================
         * BUSCADOR
         * ===============================================
         */}

        <View
          style={
            styles.searchContainer
          }
        >
          <Search
            size={20}
            color={
              Theme.colors
                .textSecondary
            }
          />

          <TextInput
            value={search}
            onChangeText={
              setSearch
            }
            placeholder={
              `Buscar ${title.toLowerCase()}`
            }
            placeholderTextColor={
              Theme.colors.textMuted
            }
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel={
              `Buscar ${title.toLowerCase()}`
            }
            style={
              styles.searchInput
            }
          />

          {search.length > 0 && (
            <Pressable
              onPress={() =>
                setSearch("")
              }
              accessibilityRole="button"
              accessibilityLabel="Borrar búsqueda"
              hitSlop={8}
            >
              <X
                size={18}
                color={
                  Theme.colors
                    .textSecondary
                }
              />
            </Pressable>
          )}
        </View>

        {/*
         * ===============================================
         * LISTADO
         * ===============================================
         */}

        <ScrollView
          style={
            styles.scroll
          }
          showsVerticalScrollIndicator={
            false
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={
            styles.list
          }
        >
          {loading ? (
            /*
             * ===========================================
             * CARGANDO
             * ===========================================
             */

            <View
              style={
                styles.statusContainer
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
                  styles.statusText
                }
              >
                Cargando opciones...
              </AppText>
            </View>
          ) : (
            <>
              {/*
               * =========================================
               * TODAS LAS OPCIONES
               * =========================================
               */}

              {!search.trim() && (
                <Pressable
                  onPress={
                    handleSelectAll
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    allLabel
                  }
                  accessibilityState={{
                    selected:
                      selectedId === null,
                  }}
                  style={({
                    pressed,
                  }) => [
                    styles.option,

                    selectedId ===
                      null &&
                      styles.optionSelected,

                    pressed &&
                      styles.pressed,
                  ]}
                >
                  <AppText
                    weight={
                      selectedId === null
                        ? "bold"
                        : "regular"
                    }
                    style={[
                      styles.optionText,

                      selectedId ===
                        null &&
                        styles.optionTextSelected,
                    ]}
                  >
                    {allLabel}
                  </AppText>

                  {selectedId ===
                    null && (
                    <Check
                      size={20}
                      color={
                        Theme.colors.primary
                      }
                    />
                  )}
                </Pressable>
              )}

              {/*
               * =========================================
               * OPCIONES REALES
               * =========================================
               */}

              {filteredItems.map(
                (item) => {
                  const selected =
                    selectedId ===
                    item.id;

                  return (
                    <Pressable
                      key={
                        item.id
                      }
                      onPress={() =>
                        handleSelect(
                          item.id
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel={
                        item.label
                      }
                      accessibilityState={{
                        selected,
                      }}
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
                      <AppText
                        weight={
                          selected
                            ? "bold"
                            : "regular"
                        }
                        style={[
                          styles.optionText,

                          selected &&
                            styles.optionTextSelected,
                        ]}
                      >
                        {item.label}
                      </AppText>

                      {selected && (
                        <Check
                          size={20}
                          color={
                            Theme.colors.primary
                          }
                        />
                      )}
                    </Pressable>
                  );
                }
              )}

              {/*
               * =========================================
               * SIN RESULTADOS
               * =========================================
               */}

              {filteredItems.length ===
                0 && (
                <View
                  style={
                    styles.statusContainer
                  }
                >
                  <AppText
                    style={
                      styles.statusText
                    }
                  >
                    {items.length === 0
                      ? "No hay opciones disponibles."
                      : "No se encontraron resultados."}
                  </AppText>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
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
   * PANTALLA
   * ===================================================
   */

  screen: {
    flex: 1,

    backgroundColor:
      Theme.colors.white,
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    height: 68,

    paddingHorizontal: 20,

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",
  },

  closeButton: {
    width: 42,

    height: 42,

    borderRadius: 21,

    backgroundColor:
      "#F7F6FA",

    justifyContent:
      "center",

    alignItems:
      "center",
  },

  title: {
    fontSize: 21,

    lineHeight: 28,

    color:
      Theme.colors.text,
  },

  headerSpacer: {
    width: 42,
  },

  /*
   * ===================================================
   * BUSCADOR
   * ===================================================
   */

  searchContainer: {
    height: 52,

    marginHorizontal: 20,

    marginTop: 10,

    marginBottom: 18,

    paddingHorizontal: 15,

    borderRadius: 15,

    borderWidth: 1,

    borderColor:
      "#E8E6EF",

    backgroundColor:
      "#F9F8FC",

    flexDirection:
      "row",

    alignItems:
      "center",

    gap: 10,
  },

  searchInput: {
    flex: 1,

    minWidth: 0,

    height: "100%",

    fontSize: 14,

    color:
      Theme.colors.text,
  },

  /*
   * ===================================================
   * LISTADO
   * ===================================================
   */

  scroll: {
    flex: 1,
  },

  list: {
    paddingHorizontal: 20,

    paddingBottom: 30,
  },

  /*
   * ===================================================
   * OPCIONES
   * ===================================================
   */

  option: {
    minHeight: 58,

    paddingHorizontal: 15,

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    borderBottomWidth: 1,

    borderBottomColor:
      "#E8E6EF",
  },

  optionSelected: {
    borderRadius: 12,

    backgroundColor:
      "#F1E9FF",

    borderBottomColor:
      "transparent",
  },

  optionText: {
    flex: 1,

    fontSize: 14,

    lineHeight: 20,

    color:
      Theme.colors.text,
  },

  optionTextSelected: {
    color:
      Theme.colors.primary,
  },

  /*
   * ===================================================
   * ESTADOS
   * ===================================================
   */

  statusContainer: {
    minHeight: 140,

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "center",

    gap: 10,

    paddingHorizontal: 20,
  },

  statusText: {
    fontSize: 13,

    lineHeight: 19,

    textAlign: "center",

    color:
      Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * INTERACCIÓN
   * ===================================================
   */

  pressed: {
    opacity: 0.7,
  },
});