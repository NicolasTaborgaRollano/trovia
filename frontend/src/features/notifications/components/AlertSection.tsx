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

import {
  useCallback,
  useState,
} from "react";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

import {
  AlertCard,
  AlertMenuAnchor,
} from "./AlertCard";

import {
  Alerta,
  alertaService,
} from "../services/alerta.services";

/*
 * =====================================================
 * IMAGEN ESTADO VACÍO
 * =====================================================
 *
 * Coloca la imagen aquí:
 *
 * frontend/assets/images/campana.png
 *
 * Es la misma carpeta donde tienes trovia.png.
 */
const EMPTY_ALERT_IMAGE = require(
  "../../../../assets/images/Extras/campana2.png"
);

const MENU_WIDTH = 205;
const MENU_HEIGHT = 154;
const MENU_MARGIN = 10;
const MENU_GAP = 5;

export function AlertSection() {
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
    useState<AlertMenuAnchor | null>(
      null
    );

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
   * CARGAR ALERTAS
   * =====================================================
   */

  const loadAlerts =
    useCallback(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const response =
            await alertaService.getAlertas();

          const activeAlerts = (
            response.alertas ?? []
          ).filter(
            (alert) =>
              alert.activa
          );

          setAlerts(
            activeAlerts
          );
        } catch (err) {
          console.error(
            "Error cargando alertas:",
            err
          );

          setError(
            "No pudimos cargar tus alertas."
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
        loadAlerts();
      },
      [loadAlerts]
    )
  );

  /*
   * =====================================================
   * HELPERS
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
      return "Sin filtros adicionales.";
    }

    return details.join(
      " · "
    );
  }

  function formatDate(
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

    return date.toLocaleDateString(
      "es-BO",
      {
        day: "numeric",
        month: "short",
      }
    );
  }

  /*
   * =====================================================
   * CREAR ALERTA
   * =====================================================
   */

  function handleCreateAlert() {
    router.push(
      "/crear-alerta"
    );
  }

  /*
   * =====================================================
   * MENÚ DE ALERTA
   * =====================================================
   */

  function handleOpenMenu(
    alert: Alerta,
    anchor: AlertMenuAnchor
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
  }

  function handleOpenDetail() {
    if (!selectedAlert) {
      return;
    }

    const id =
      selectedAlert.id;

    setSelectedAlert(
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

  async function handlePause() {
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
        false
      );

      setSelectedAlert(
        null
      );

      await loadAlerts();
    } catch (err) {
      console.error(
        "Error pausando alerta:",
        err
      );

      setError(
        "No pudimos pausar la alerta."
      );
    } finally {
      setUpdating(false);
    }
  }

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

      await loadAlerts();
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
   * POSICIÓN MENÚ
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
      left < MENU_MARGIN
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
      top < MENU_MARGIN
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
            Theme.colors
              .primary
          }
        />

        <AppText
          variant="small"
          style={
            styles.loadingText
          }
        >
          Cargando alertas...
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
   * CONTENIDO
   * =====================================================
   */

  return (
    <>
      <View
        style={
          styles.container
        }
      >
        {alerts.length ===
        0 ? (
          /*
           * ===============================================
           * ESTADO VACÍO
           * ===============================================
           */
          <View
            style={
              styles.empty
            }
          >
            {/*
             * FOTO CAMPANA
             */}
            <View
              style={
                styles.emptyImageArea
              }
            >
              <Image
                source={
                  EMPTY_ALERT_IMAGE
                }
                resizeMode="contain"
                style={
                  styles.emptyImage
                }
              />
            </View>

            {/*
             * TÍTULO
             */}
            <AppText
              weight="bold"
              style={
                styles.emptyTitle
              }
            >
              No tienes alertas activas
            </AppText>

            {/*
             * DESCRIPCIÓN
             */}
            <AppText
              style={
                styles.emptyDescription
              }
            >
              Crea una alerta para que
              Trovia pueda ayudarte a
              encontrar lo que buscas.
            </AppText>

            {/*
             * BOTÓN
             */}
            <Pressable
              onPress={
                handleCreateAlert
              }
              accessibilityRole="button"
              accessibilityLabel="Crear alerta"
              style={({
                pressed,
              }) => [
                styles.createButton,

                pressed &&
                  styles.createButtonPressed,
              ]}
            >
              <MaterialCommunityIcons
                name="plus"
                size={25}
                color="#FFFFFF"
              />

              <AppText
                weight="bold"
                style={
                  styles.createButtonText
                }
              >
                Crear alerta
              </AppText>
            </Pressable>
          </View>
        ) : (
          /*
           * ===============================================
           * ALERTAS ACTIVAS
           * ===============================================
           */
          <View
            style={
              styles.list
            }
          >
            {alerts.map(
              (alert) => (
                <AlertCard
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
                  category={
                    alert.categoria ??
                    "Búsqueda"
                  }
                  image={
                    alert.imagen_url
                  }
                  status="active"
                  createdAt={
                    formatDate(
                      alert.created_at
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
        )}
      </View>

      {/*
       * ===================================================
       * MENÚ FLOTANTE
       * ===================================================
       */}

      <Modal
        visible={
          selectedAlert !==
            null &&
          menuAnchor !== null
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
                    Theme.colors
                      .primary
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
             * PAUSAR
             */}
            <Pressable
              disabled={
                updating
              }
              onPress={
                handlePause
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
                      Theme.colors
                        .primary
                    }
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="pause-circle-outline"
                    size={17}
                    color={
                      Theme.colors
                        .primary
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
                Pausar alerta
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
                      Theme.colors
                        .error
                    }
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={17}
                    color={
                      Theme.colors
                        .error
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
    container: {
      marginTop: 2,

      marginBottom:
        Theme.spacing.lg,
    },

    /*
     * ===================================================
     * LISTA
     * ===================================================
     */

    list: {
      gap: 6,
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
      marginTop: 8,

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
     * ESTADO VACÍO
     * ===================================================
     */

    empty: {
      width: "100%",

      paddingTop: 10,

      paddingBottom: 36,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    /*
     * Área reservada para
     * campana2.png.
     */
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
      width: 240,

      height: 180,
    },

    emptyTitle: {
      fontSize: 18,

      lineHeight: 24,

      color:
        Theme.colors.text,

      textAlign:
        "center",

      marginTop: 3,

      marginBottom: 9,
    },

    emptyDescription: {
      maxWidth: 310,

      paddingHorizontal: 12,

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
     * BOTÓN CREAR ALERTA
     * ===================================================
     */

    createButton: {
      minWidth: 188,

      height: 48,

      marginTop: 24,

      paddingHorizontal: 22,

      borderRadius: 14,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 8,

      backgroundColor:
        Theme.colors.primary,

      shadowColor:
        Theme.colors.primary,

      shadowOffset: {
        width: 0,
        height: 5,
      },

      shadowOpacity: 0.2,

      shadowRadius: 10,

      elevation: 4,
    },

    createButtonPressed: {
      opacity: 0.88,

      transform: [
        {
          scale: 0.985,
        },
      ],
    },

    createButtonText: {
      fontSize: 14,

      lineHeight: 18,

      color: "#FFFFFF",
    },

    /*
     * ===================================================
     * MODAL
     * ===================================================
     */

    backdrop: {
      position: "absolute",

      top: 0,
      right: 0,
      bottom: 0,
      left: 0,

      backgroundColor:
        "transparent",
    },

    floatingMenu: {
      position: "absolute",

      width:
        MENU_WIDTH,

      paddingVertical: 5,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      shadowColor: "#000",

      shadowOffset: {
        width: 0,
        height: 4,
      },

      shadowOpacity: 0.14,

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