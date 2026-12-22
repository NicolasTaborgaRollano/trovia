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
  useLocalSearchParams,
} from "expo-router";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import {
  useCallback,
  useState,
} from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

import {
  Alerta,
  alertaService,
} from "@/features/notifications/services/alerta.services";

export default function AlertaDetailScreen() {
  const params = useLocalSearchParams<{
    id?: string | string[];
  }>();

  const alertaId = Array.isArray(
    params.id
  )
    ? params.id[0]
    : params.id;

  const [alerta, setAlerta] =
    useState<Alerta | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [updating, setUpdating] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [
    showDeleteConfirm,
    setShowDeleteConfirm,
  ] = useState(false);

  const [error, setError] = useState<
    string | null
  >(null);

  const loadAlerta = useCallback(
    async () => {
      if (!alertaId) {
        setError(
          "No se encontró la alerta."
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response =
          await alertaService.getAlerta(
            alertaId
          );

        setAlerta(response.alerta);
      } catch (err) {
        console.error(
          "Error cargando alerta:",
          err
        );

        setError(
          "No pudimos cargar esta alerta."
        );
      } finally {
        setLoading(false);
      }
    },
    [alertaId]
  );

  useFocusEffect(
    useCallback(() => {
      loadAlerta();
    }, [loadAlerta])
  );

  async function handleCambiarEstado() {
    if (!alerta || updating) {
      return;
    }

    try {
      setUpdating(true);
      setError(null);

      const response =
        await alertaService.cambiarEstado(
          alerta.id,
          !alerta.activa
        );

      setAlerta(response.alerta);
    } catch (err) {
      console.error(
        "Error actualizando alerta:",
        err
      );

      setError(
        "No pudimos actualizar la alerta."
      );
    } finally {
      setUpdating(false);
    }
  }

  async function handleEliminar() {
    if (!alerta || deleting) {
      return;
    }

    try {
      setDeleting(true);
      setError(null);

      await alertaService.eliminarAlerta(
        alerta.id
      );

      router.back();
    } catch (err) {
      console.error(
        "Error eliminando alerta:",
        err
      );

      setError(
        "No pudimos eliminar la alerta."
      );

      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  }

  function formatDate(
    value: string
  ) {
    const date = new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "";
    }

    return date.toLocaleDateString(
      "es-BO",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  }

  if (loading) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={
              Theme.colors.primary
            }
          />

          <AppText
            variant="small"
            style={
              styles.loadingText
            }
          >
            Cargando alerta...
          </AppText>
        </View>
      </Screen>
    );
  }

  if (!alerta) {
    return (
      <Screen>
        <View style={styles.center}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={42}
            color={
              Theme.colors.textMuted
            }
          />

          <AppText
            variant="body"
            weight="bold"
            style={
              styles.notFoundTitle
            }
          >
            Alerta no encontrada
          </AppText>

          <AppText
            variant="small"
            style={
              styles.notFoundText
            }
          >
            {error ??
              "No pudimos encontrar esta alerta."}
          </AppText>

          <Pressable
            onPress={() =>
              router.back()
            }
            style={
              styles.backAction
            }
          >
            <AppText
              variant="body"
              weight="bold"
              style={
                styles.backActionText
              }
            >
              Volver
            </AppText>
          </Pressable>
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
        <View style={styles.header}>
          <Pressable
            onPress={() =>
              router.back()
            }
            style={
              styles.backButton
            }
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={23}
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
              variant="title"
              weight="bold"
              style={
                styles.headerTitle
              }
            >
              Detalle de alerta
            </AppText>

            <AppText
              variant="small"
              style={
                styles.headerSubtitle
              }
            >
              Administra tu búsqueda
              guardada.
            </AppText>
          </View>
        </View>

        <View
          style={styles.mainCard}
        >
          <View
            style={
              styles.statusRow
            }
          >
            <View
              style={
                styles.bellContainer
              }
            >
              <MaterialCommunityIcons
                name={
                  alerta.activa
                    ? "bell-ring-outline"
                    : "bell-off-outline"
                }
                size={23}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <View
              style={[
                styles.statusBadge,
                !alerta.activa &&
                  styles.statusBadgePaused,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  !alerta.activa &&
                    styles.statusDotPaused,
                ]}
              />

              <AppText
                variant="small"
                weight="bold"
                style={[
                  styles.statusText,
                  !alerta.activa &&
                    styles.statusTextPaused,
                ]}
              >
                {alerta.activa
                  ? "Activa"
                  : "Pausada"}
              </AppText>
            </View>
          </View>

          <AppText
            weight="bold"
            style={
              styles.searchTitle
            }
          >
            {alerta.busqueda}
          </AppText>

          <AppText
            variant="small"
            style={
              styles.createdAt
            }
          >
            Creada el{" "}
            {formatDate(
              alerta.created_at
            )}
          </AppText>
        </View>

        {alerta.imagen_url ? (
          <View style={styles.section}>
            <AppText
              variant="body"
              weight="bold"
              style={
                styles.sectionTitle
              }
            >
              Foto de referencia
            </AppText>

            <View
              style={
                styles.referenceCard
              }
            >
              <Image
                source={{
                  uri: alerta.imagen_url,
                }}
                style={
                  styles.referenceImage
                }
                resizeMode="cover"
              />
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <AppText
            variant="body"
            weight="bold"
            style={
              styles.sectionTitle
            }
          >
            Criterios de búsqueda
          </AppText>

          <View
            style={
              styles.detailsCard
            }
          >
            <DetailRow
              icon="shape-outline"
              label="Categoría"
              value={
                alerta.categoria ??
                "Cualquier categoría"
              }
            />

            <View
              style={
                styles.divider
              }
            />

            <DetailRow
              icon="cash"
              label="Precio máximo"
              value={
                alerta.precio_max !==
                  null &&
                alerta.precio_max !==
                  undefined
                  ? `Bs ${Number(
                      alerta.precio_max
                    ).toFixed(0)}`
                  : "Sin límite"
              }
            />

            <View
              style={
                styles.divider
              }
            />

            <DetailRow
              icon="tag-outline"
              label="Solo ofertas"
              value={
                alerta.solo_ofertas
                  ? "Sí"
                  : "No"
              }
            />
          </View>
        </View>

        {error ? (
          <View
            style={
              styles.errorBox
            }
          >
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={19}
              color={
                Theme.colors.error
              }
            />

            <AppText
              variant="small"
              style={
                styles.errorText
              }
            >
              {error}
            </AppText>
          </View>
        ) : null}

        <View
          style={styles.actions}
        >
          <Pressable
            disabled={updating}
            onPress={
              handleCambiarEstado
            }
            style={({
              pressed,
            }) => [
              styles.stateButton,
              pressed &&
                styles.pressed,
              updating &&
                styles.disabled,
            ]}
          >
            {updating ? (
              <ActivityIndicator
                size="small"
                color={
                  Theme.colors.primary
                }
              />
            ) : (
              <>
                <MaterialCommunityIcons
                  name={
                    alerta.activa
                      ? "pause-circle-outline"
                      : "play-circle-outline"
                  }
                  size={21}
                  color={
                    Theme.colors.primary
                  }
                />

                <AppText
                  variant="body"
                  weight="bold"
                  style={
                    styles.stateButtonText
                  }
                >
                  {alerta.activa
                    ? "Pausar alerta"
                    : "Reactivar alerta"}
                </AppText>
              </>
            )}
          </Pressable>

          {!showDeleteConfirm ? (
            <Pressable
              onPress={() =>
                setShowDeleteConfirm(
                  true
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
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={20}
                color={
                  Theme.colors.error
                }
              />

              <AppText
                variant="body"
                weight="bold"
                style={
                  styles.deleteButtonText
                }
              >
                Eliminar alerta
              </AppText>
            </Pressable>
          ) : (
            <View
              style={
                styles.deleteConfirm
              }
            >
              <AppText
                variant="body"
                weight="bold"
                style={
                  styles.deleteConfirmTitle
                }
              >
                ¿Eliminar esta alerta?
              </AppText>

              <AppText
                variant="small"
                style={
                  styles.deleteConfirmText
                }
              >
                Esta acción no se puede
                deshacer.
              </AppText>

              <View
                style={
                  styles.deleteActions
                }
              >
                <Pressable
                  disabled={deleting}
                  onPress={() =>
                    setShowDeleteConfirm(
                      false
                    )
                  }
                  style={
                    styles.cancelButton
                  }
                >
                  <AppText
                    variant="small"
                    weight="bold"
                    style={
                      styles.cancelText
                    }
                  >
                    Cancelar
                  </AppText>
                </Pressable>

                <Pressable
                  disabled={deleting}
                  onPress={
                    handleEliminar
                  }
                  style={
                    styles.confirmDeleteButton
                  }
                >
                  {deleting ? (
                    <ActivityIndicator
                      size="small"
                      color={
                        Theme.colors.white
                      }
                    />
                  ) : (
                    <AppText
                      variant="small"
                      weight="bold"
                      style={
                        styles.confirmDeleteText
                      }
                    >
                      Sí, eliminar
                    </AppText>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

interface DetailRowProps {
  icon:
    | "shape-outline"
    | "cash"
    | "tag-outline";

  label: string;
  value: string;
}

function DetailRow({
  icon,
  label,
  value,
}: DetailRowProps) {
  return (
    <View
      style={styles.detailRow}
    >
      <View
        style={styles.detailIcon}
      >
        <MaterialCommunityIcons
          name={icon}
          size={19}
          color={
            Theme.colors.primary
          }
        />
      </View>

      <View
        style={
          styles.detailContent
        }
      >
        <AppText
          variant="small"
          style={
            styles.detailLabel
          }
        >
          {label}
        </AppText>

        <AppText
          variant="body"
          weight="medium"
          style={
            styles.detailValue
          }
        >
          {value}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },

  center: {
    flex: 1,

    paddingHorizontal:
      Theme.spacing.lg,

    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop:
      Theme.spacing.md,

    color:
      Theme.colors
        .textSecondary,
  },

  notFoundTitle: {
    marginTop:
      Theme.spacing.md,

    color:
      Theme.colors.text,
  },

  notFoundText: {
    marginTop: 5,

    color:
      Theme.colors
        .textSecondary,

    textAlign: "center",
  },

  backAction: {
    marginTop:
      Theme.spacing.lg,

    paddingHorizontal:
      Theme.spacing.xl,

    height: 46,

    borderRadius:
      Theme.radius.lg,

    backgroundColor:
      Theme.colors.primary,

    justifyContent: "center",
  },

  backActionText: {
    color:
      Theme.colors.white,
  },

  header: {
    marginHorizontal:
      Theme.spacing.lg,

    marginTop:
      Theme.spacing.md,

    marginBottom:
      Theme.spacing.lg,

    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 42,
    height: 42,

    borderRadius: 21,

    borderWidth: 1,
    borderColor:
      Theme.colors.border,

    backgroundColor:
      Theme.colors.white,

    justifyContent: "center",
    alignItems: "center",

    marginRight:
      Theme.spacing.md,
  },

  headerContent: {
    flex: 1,
  },

  headerTitle: {
    color:
      Theme.colors.text,
  },

  headerSubtitle: {
    marginTop: 2,

    color:
      Theme.colors
        .textSecondary,
  },

  mainCard: {
    marginHorizontal:
      Theme.spacing.lg,

    marginBottom:
      Theme.spacing.xl,

    padding:
      Theme.spacing.lg,

    borderWidth: 1,
    borderColor:
      Theme.colors.border,

    borderRadius:
      Theme.radius.xl,

    backgroundColor:
      Theme.colors.white,
  },

  statusRow: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    marginBottom:
      Theme.spacing.md,
  },

  bellContainer: {
    width: 44,
    height: 44,

    borderRadius: 22,

    backgroundColor:
      Theme.colors.catback,

    justifyContent: "center",
    alignItems: "center",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",

    paddingHorizontal: 10,
    paddingVertical: 6,

    borderRadius: 20,

    backgroundColor:
      "#EEF7FF",

    borderWidth: 1,
    borderColor:
      "#DCEEFF",
  },

  statusBadgePaused: {
    backgroundColor:
      "#F3F4F6",

    borderColor:
      "#E5E7EB",
  },

  statusDot: {
    width: 7,
    height: 7,

    borderRadius: 4,

    marginRight: 6,

    backgroundColor:
      Theme.colors.info,
  },

  statusDotPaused: {
    backgroundColor:
      Theme.colors.textMuted,
  },

  statusText: {
    color:
      Theme.colors.info,
  },

  statusTextPaused: {
    color:
      Theme.colors
        .textSecondary,
  },

  searchTitle: {
    fontSize: 25,

    color:
      Theme.colors.text,

    marginBottom: 5,
  },

  createdAt: {
    color:
      Theme.colors.textMuted,
  },

  section: {
    marginHorizontal:
      Theme.spacing.lg,

    marginBottom:
      Theme.spacing.xl,
  },

  sectionTitle: {
    color:
      Theme.colors.text,

    marginBottom:
      Theme.spacing.md,
  },

  referenceCard: {
    width: "100%",
    height: 230,

    borderRadius:
      Theme.radius.xl,

    overflow: "hidden",

    borderWidth: 1,
    borderColor:
      Theme.colors.border,

    backgroundColor:
      Theme.colors.catback,
  },

  referenceImage: {
    width: "100%",
    height: "100%",
  },

  detailsCard: {
    paddingHorizontal:
      Theme.spacing.md,

    backgroundColor:
      Theme.colors.white,

    borderWidth: 1,
    borderColor:
      Theme.colors.border,

    borderRadius:
      Theme.radius.lg,
  },

  detailRow: {
    minHeight: 72,

    flexDirection: "row",
    alignItems: "center",
  },

  detailIcon: {
    width: 38,
    height: 38,

    borderRadius: 19,

    backgroundColor:
      Theme.colors.catback,

    justifyContent: "center",
    alignItems: "center",

    marginRight:
      Theme.spacing.md,
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    color:
      Theme.colors.textMuted,

    marginBottom: 3,
  },

  detailValue: {
    color:
      Theme.colors.text,
  },

  divider: {
    height: 1,

    marginLeft: 54,

    backgroundColor:
      Theme.colors.border,
  },

  errorBox: {
    marginHorizontal:
      Theme.spacing.lg,

    marginBottom:
      Theme.spacing.lg,

    padding:
      Theme.spacing.md,

    borderRadius:
      Theme.radius.lg,

    backgroundColor:
      "#FEF2F2",

    flexDirection: "row",
    alignItems: "center",
  },

  errorText: {
    flex: 1,

    marginLeft: 8,

    color:
      Theme.colors.error,
  },

  actions: {
    marginHorizontal:
      Theme.spacing.lg,

    gap: 12,
  },

  stateButton: {
    height: 52,

    borderRadius:
      Theme.radius.lg,

    backgroundColor:
      Theme.colors.catback,

    flexDirection: "row",

    justifyContent: "center",
    alignItems: "center",

    gap: 8,
  },

  stateButtonText: {
    color:
      Theme.colors.primary,
  },

  deleteButton: {
    height: 52,

    borderRadius:
      Theme.radius.lg,

    borderWidth: 1,
    borderColor:
      "#FECACA",

    backgroundColor:
      "#FEF2F2",

    flexDirection: "row",

    justifyContent: "center",
    alignItems: "center",

    gap: 8,
  },

  deleteButtonText: {
    color:
      Theme.colors.error,
  },

  deleteConfirm: {
    padding:
      Theme.spacing.md,

    borderRadius:
      Theme.radius.lg,

    backgroundColor:
      "#FEF2F2",

    borderWidth: 1,
    borderColor:
      "#FECACA",
  },

  deleteConfirmTitle: {
    color:
      Theme.colors.error,

    marginBottom: 4,
  },

  deleteConfirmText: {
    color:
      Theme.colors
        .textSecondary,

    marginBottom:
      Theme.spacing.md,
  },

  deleteActions: {
    flexDirection: "row",

    gap: 10,
  },

  cancelButton: {
    flex: 1,

    height: 44,

    borderRadius:
      Theme.radius.lg,

    backgroundColor:
      Theme.colors.white,

    justifyContent: "center",
    alignItems: "center",
  },

  cancelText: {
    color:
      Theme.colors.text,
  },

  confirmDeleteButton: {
    flex: 1,

    height: 44,

    borderRadius:
      Theme.radius.lg,

    backgroundColor:
      Theme.colors.error,

    justifyContent: "center",
    alignItems: "center",
  },

  confirmDeleteText: {
    color:
      Theme.colors.white,
  },

  pressed: {
    opacity: 0.75,
  },

  disabled: {
    opacity: 0.55,
  },
});