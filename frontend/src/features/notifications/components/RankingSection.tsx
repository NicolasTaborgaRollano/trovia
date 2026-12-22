import {
  useCallback,
  useState,
} from "react";

import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import {
  router,
  useFocusEffect,
} from "expo-router";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

import {
  HistoryAlertCard,
  HistoryAlertMenuAnchor,
} from "./HistoryAlertCard";

import {
  Alerta,
  alertaService,
} from "../services/alerta.services";

const EMPTY_HISTORY_IMAGE = require(
  "../../../../assets/images/Extras/historial.png"
);

const MENU_WIDTH = 205;
const MENU_HEIGHT = 154;
const MENU_MARGIN = 10;
const MENU_GAP = 5;

export function RankingSection() {
  const { width, height } =
    useWindowDimensions();

  const [alerts, setAlerts] =
    useState<Alerta[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(
      null
    );

  const [
    selectedAlert,
    setSelectedAlert,
  ] =
    useState<Alerta | null>(
      null
    );

  const [
    menuAnchor,
    setMenuAnchor,
  ] =
    useState<
      HistoryAlertMenuAnchor | null
    >(null);

  const [
    updating,
    setUpdating,
  ] =
    useState(false);

  const [
    deleting,
    setDeleting,
  ] =
    useState(false);

  /*
   * =====================================================
   * CARGAR HISTORIAL
   * =====================================================
   */

  const loadHistory =
    useCallback(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const response =
            await alertaService.getAlertas();

          const inactiveAlerts = (
            response.alertas ?? []
          ).filter(
            (alert) =>
              !alert.activa
          );

          setAlerts(
            inactiveAlerts
          );
        } catch (err) {
          console.error(
            "Error cargando historial de alertas:",
            err
          );

          setError(
            "No pudimos cargar tu historial."
          );
        } finally {
          setLoading(false);
        }
      },
      []
    );

  useFocusEffect(
    useCallback(
      () => {
        loadHistory();
      },
      [loadHistory]
    )
  );

  /*
   * =====================================================
   * DESCRIPCIÓN REAL
   * =====================================================
   */

  function getDescription(
    alert: Alerta
  ) {
    const details: string[] =
      [];

    if (alert.categoria) {
      details.push(
        alert.categoria
      );
    }

    if (alert.comercio) {
      details.push(
        alert.comercio
      );
    }

    if (
      alert.precio_max !==
        null &&
      alert.precio_max !==
        undefined
    ) {
      details.push(
        `Hasta Bs ${Number(
          alert.precio_max
        ).toFixed(0)}`
      );
    }

    if (
      alert.solo_ofertas
    ) {
      details.push(
        "Solo ofertas"
      );
    }

    if (
      details.length === 0
    ) {
      return "Sin filtros adicionales";
    }

    return details.join(
      "  |  "
    );
  }

  /*
   * =====================================================
   * FECHA DEL EVENTO
   * =====================================================
   */

  function formatDateTime(
    value: string
  ) {
    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "";
    }

    const datePart =
      date.toLocaleDateString(
        "es-BO",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      );

    const timePart =
      date.toLocaleTimeString(
        "es-BO",
        {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }
      );

    return `${datePart} · ${timePart}`;
  }

  /*
   * =====================================================
   * MENÚ
   * =====================================================
   */

  function handleOpenMenu(
    alert: Alerta,
    anchor: HistoryAlertMenuAnchor
  ) {
    setSelectedAlert(
      alert
    );

    setMenuAnchor(
      anchor
    );
  }

  function handleCloseMenu() {
    if (
      updating ||
      deleting
    ) {
      return;
    }

    setSelectedAlert(
      null
    );

    setMenuAnchor(
      null
    );
  }

  /*
   * =====================================================
   * DETALLE
   * =====================================================
   */

  function handleOpenDetail() {
    if (
      !selectedAlert
    ) {
      return;
    }

    const id =
      selectedAlert.id;

    setSelectedAlert(
      null
    );

    setMenuAnchor(
      null
    );

    router.push({
      pathname:
        "/alerta/[id]",

      params: {
        id,
      },
    });
  }

  /*
   * =====================================================
   * REACTIVAR
   * =====================================================
   */

  async function handleReactivate() {
    if (
      !selectedAlert ||
      updating
    ) {
      return;
    }

    try {
      setUpdating(true);
      setError(null);

      await alertaService.cambiarEstado(
        selectedAlert.id,
        true
      );

      setSelectedAlert(
        null
      );

      setMenuAnchor(
        null
      );

      await loadHistory();
    } catch (err) {
      console.error(
        "Error reactivando alerta:",
        err
      );

      setError(
        "No pudimos reactivar la alerta."
      );
    } finally {
      setUpdating(false);
    }
  }

  /*
   * =====================================================
   * ELIMINAR
   * =====================================================
   */

  async function handleDelete() {
    if (
      !selectedAlert ||
      deleting
    ) {
      return;
    }

    try {
      setDeleting(true);
      setError(null);

      await alertaService.eliminarAlerta(
        selectedAlert.id
      );

      setSelectedAlert(
        null
      );

      setMenuAnchor(
        null
      );

      await loadHistory();
    } catch (err) {
      console.error(
        "Error eliminando alerta:",
        err
      );

      setError(
        "No pudimos eliminar la alerta."
      );
    } finally {
      setDeleting(false);
    }
  }

  /*
   * =====================================================
   * POSICIÓN DEL MENÚ
   * =====================================================
   */

  function getMenuPosition() {
    if (!menuAnchor) {
      return {
        top: 0,
        left: 0,
      };
    }

    let left =
      menuAnchor.x +
      menuAnchor.width -
      MENU_WIDTH;

    if (
      left <
      MENU_MARGIN
    ) {
      left =
        MENU_MARGIN;
    }

    if (
      left +
        MENU_WIDTH >
      width -
        MENU_MARGIN
    ) {
      left =
        width -
        MENU_WIDTH -
        MENU_MARGIN;
    }

    let top =
      menuAnchor.y +
      menuAnchor.height +
      MENU_GAP;

    if (
      top +
        MENU_HEIGHT >
      height -
        MENU_MARGIN
    ) {
      top =
        menuAnchor.y -
        MENU_HEIGHT -
        MENU_GAP;
    }

    if (
      top <
      MENU_MARGIN
    ) {
      top =
        MENU_MARGIN;
    }

    return {
      top,
      left,
    };
  }

  const menuPosition =
    getMenuPosition();

  /*
   * =====================================================
   * LOADING
   * =====================================================
   */

  if (loading) {
    return (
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
          variant="small"
          style={
            styles.loadingText
          }
        >
          Cargando historial...
        </AppText>
      </View>
    );
  }

  /*
   * =====================================================
   * ERROR
   * =====================================================
   */

  if (
    error &&
    alerts.length === 0
  ) {
    return (
      <View
        style={
          styles.message
        }
      >
        <AppText
          variant="small"
          style={
            styles.errorText
          }
        >
          {error}
        </AppText>
      </View>
    );
  }

  /*
   * =====================================================
   * HISTORIAL VACÍO
   * =====================================================
   */

  if (
    alerts.length === 0
  ) {
    return (
      <View
        style={
          styles.empty
        }
      >
        <View
          style={
            styles.emptyImageArea
          }
        >
          <Image
            source={
              EMPTY_HISTORY_IMAGE
            }
            resizeMode="contain"
            style={
              styles.emptyImage
            }
          />
        </View>

        <AppText
          weight="bold"
          style={
            styles.emptyTitle
          }
        >
          Sin historial todavía
        </AppText>

        <AppText
          style={
            styles.emptyDescription
          }
        >
          Aquí aparecerán las alertas que
          pausaste o que ya no están activas.
        </AppText>
      </View>
    );
  }

  /*
   * =====================================================
   * HISTORIAL CON ALERTAS
   * =====================================================
   */

  return (
    <>
      <View
        style={
          styles.container
        }
      >
        <View
          style={
            styles.list
          }
        >
          {alerts.map(
            (alert) => (
              <HistoryAlertCard
                key={
                  alert.id
                }

                title={
                  alert.busqueda
                }

                description={
                  getDescription(
                    alert
                  )
                }

                image={
                  alert.imagen_url
                }

                status={
                  alert.estado_historial
                }

                date={
                  formatDateTime(
                    alert.updated_at
                  )
                }

                onPress={() =>
                  router.push({
                    pathname:
                      "/alerta/[id]",

                    params: {
                      id:
                        alert.id,
                    },
                  })
                }

                onMorePress={(
                  anchor
                ) =>
                  handleOpenMenu(
                    alert,
                    anchor
                  )
                }
              />
            )
          )}
        </View>
      </View>

      {/*
       * =================================================
       * MENÚ FLOTANTE
       * =================================================
       */}

      <Modal
        visible={
          selectedAlert !==
            null &&
          menuAnchor !==
            null
        }
        transparent
        animationType="fade"
        onRequestClose={
          handleCloseMenu
        }
      >
        <View
          style={
            StyleSheet.absoluteFill
          }
          pointerEvents="box-none"
        >
          <Pressable
            style={
              styles.backdrop
            }
            onPress={
              handleCloseMenu
            }
          />

          <View
            style={[
              styles.floatingMenu,
              {
                top:
                  menuPosition.top,

                left:
                  menuPosition.left,
              },
            ]}
          >
            <View
              style={
                styles.menuArrow
              }
            />

            {/*
             * VER DETALLE
             */}

            <Pressable
              onPress={
                handleOpenDetail
              }
              style={({
                pressed,
              }) => [
                styles.menuOption,

                pressed &&
                  styles.menuOptionPressed,
              ]}
            >
              <View
                style={
                  styles.menuIcon
                }
              >
                <MaterialCommunityIcons
                  name="eye-outline"
                  size={17}
                  color={
                    Theme.colors.primary
                  }
                />
              </View>

              <AppText
                variant="small"
                weight="medium"
                style={
                  styles.menuOptionText
                }
              >
                Ver detalle
              </AppText>
            </Pressable>

            <View
              style={
                styles.menuDivider
              }
            />

            {/*
             * REACTIVAR
             */}

            <Pressable
              disabled={
                updating
              }
              onPress={
                handleReactivate
              }
              style={({
                pressed,
              }) => [
                styles.menuOption,

                pressed &&
                  styles.menuOptionPressed,

                updating &&
                  styles.disabled,
              ]}
            >
              <View
                style={
                  styles.menuIcon
                }
              >
                {updating ? (
                  <ActivityIndicator
                    size="small"
                    color={
                      Theme.colors.primary
                    }
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="bell-ring-outline"
                    size={17}
                    color={
                      Theme.colors.primary
                    }
                  />
                )}
              </View>

              <AppText
                variant="small"
                weight="medium"
                style={
                  styles.menuOptionText
                }
              >
                Reactivar alerta
              </AppText>
            </Pressable>

            <View
              style={
                styles.menuDivider
              }
            />

            {/*
             * ELIMINAR
             */}

            <Pressable
              disabled={
                deleting
              }
              onPress={
                handleDelete
              }
              style={({
                pressed,
              }) => [
                styles.menuOption,

                pressed &&
                  styles.deletePressed,

                deleting &&
                  styles.disabled,
              ]}
            >
              <View
                style={[
                  styles.menuIcon,
                  styles.deleteIcon,
                ]}
              >
                {deleting ? (
                  <ActivityIndicator
                    size="small"
                    color={
                      Theme.colors.error
                    }
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={17}
                    color={
                      Theme.colors.error
                    }
                  />
                )}
              </View>

              <AppText
                variant="small"
                weight="medium"
                style={
                  styles.deleteText
                }
              >
                Eliminar alerta
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * HISTORIAL
     * ===================================================
     */

    container: {
      marginTop: 2,

      marginBottom:
        Theme.spacing.lg,
    },

    list: {
      gap: 8,
    },

    /*
     * ===================================================
     * LOADING
     * ===================================================
     */

    loading: {
      minHeight: 120,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    loadingText: {
      marginTop:
        Theme.spacing.sm,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * ERROR
     * ===================================================
     */

    message: {
      marginHorizontal:
        Theme.spacing.lg,

      paddingVertical: 30,
    },

    errorText: {
      textAlign:
        "center",

      color:
        Theme.colors.error,
    },

    /*
     * ===================================================
     * HISTORIAL VACÍO
     * ===================================================
     */

    empty: {
      width: "100%",

      paddingTop: 8,

      paddingBottom: 70,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    emptyImageArea: {
      width: "100%",

      height: 180,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginBottom: 4,
    },

    emptyImage: {
      width: 250,

      height: 180,
    },

    emptyTitle: {
      fontSize: 18,

      lineHeight: 24,

      textAlign:
        "center",

      color:
        Theme.colors.text,

      marginTop: 3,

      marginBottom: 10,
    },

    emptyDescription: {
      maxWidth: 330,

      paddingHorizontal: 18,

      fontSize: 14,

      lineHeight: 20,

      textAlign:
        "center",

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * MENÚ
     * ===================================================
     */

    backdrop: {
      position:
        "absolute",

      top: 0,
      right: 0,
      bottom: 0,
      left: 0,

      backgroundColor:
        "transparent",
    },

    floatingMenu: {
      position:
        "absolute",

      width:
        MENU_WIDTH,

      paddingVertical: 5,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      shadowColor:
        "#000",

      shadowOffset: {
        width: 0,
        height: 4,
      },

      shadowOpacity:
        0.14,

      shadowRadius: 12,

      elevation: 8,
    },

    menuArrow: {
      position:
        "absolute",

      top: -5,
      right: 14,

      width: 10,
      height: 10,

      backgroundColor:
        Theme.colors.white,

      borderLeftWidth: 1,
      borderTopWidth: 1,

      borderColor:
        Theme.colors.border,

      transform: [
        {
          rotate:
            "45deg",
        },
      ],
    },

    menuOption: {
      minHeight: 45,

      paddingHorizontal: 9,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    menuOptionPressed: {
      backgroundColor:
        Theme.colors.catback,
    },

    deletePressed: {
      backgroundColor:
        "#FEF2F2",
    },

    disabled: {
      opacity: 0.5,
    },

    menuIcon: {
      width: 30,
      height: 30,

      borderRadius: 8,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 8,
    },

    deleteIcon: {
      backgroundColor:
        "#FEF2F2",
    },

    menuOptionText: {
      flex: 1,

      fontSize: 11,

      color:
        Theme.colors.text,
    },

    deleteText: {
      flex: 1,

      fontSize: 11,

      color:
        Theme.colors.error,
    },

    menuDivider: {
      height: 1,

      marginLeft: 47,

      marginRight: 9,

      backgroundColor:
        Theme.colors.border,
    },
  });