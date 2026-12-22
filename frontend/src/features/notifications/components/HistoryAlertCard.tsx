import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Check,
  ChevronRight,
  Minus,
  MoreHorizontal,
  X,
} from "lucide-react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

import type {
  EstadoHistorialAlerta,
} from "../services/alerta.services";

export interface HistoryAlertMenuAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface HistoryAlertCardProps {
  title: string;

  description?: string | null;

  image?: string | null;

  status:
    | EstadoHistorialAlerta
    | null;

  date: string;

  onPress?: () => void;

  onMorePress?: (
    anchor: HistoryAlertMenuAnchor
  ) => void;
}

export function HistoryAlertCard({
  title,
  description,
  image,
  status,
  date,
  onPress,
  onMorePress,
}: HistoryAlertCardProps) {
  const statusConfig =
    getStatusConfig(status);

  function handleMorePress(
    event: any
  ) {
    event.stopPropagation?.();

    if (!onMorePress) {
      return;
    }

    const target =
      event.currentTarget;

    if (
      target &&
      typeof target.measureInWindow ===
        "function"
    ) {
      target.measureInWindow(
        (
          x: number,
          y: number,
          width: number,
          height: number
        ) => {
          onMorePress({
            x,
            y,
            width,
            height,
          });
        }
      );

      return;
    }

    onMorePress({
      x: 0,
      y: 0,
      width: 32,
      height: 32,
    });
  }

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        style={({ pressed }) => [
          styles.cardPressable,

          pressed &&
            onPress &&
            styles.cardPressed,
        ]}
      >
        {/*
         * ===============================================
         * IMAGEN
         * ===============================================
         */}

        <View
          style={
            styles.imageContainer
          }
        >
          {image ? (
            <Image
              source={{
                uri: image,
              }}
              resizeMode="cover"
              style={
                styles.image
              }
            />
          ) : (
            <View
              style={
                styles.imagePlaceholder
              }
            />
          )}
        </View>

        {/*
         * ===============================================
         * CONTENIDO
         * ===============================================
         */}

        <View
          style={
            styles.content
          }
        >
          <AppText
            weight="bold"
            numberOfLines={1}
            style={
              styles.title
            }
          >
            {title}
          </AppText>

          {!!description && (
            <AppText
              numberOfLines={1}
              style={
                styles.description
              }
            >
              {description}
            </AppText>
          )}

          {/*
           * =============================================
           * ESTADO
           * =============================================
           */}

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  statusConfig.background,
              },
            ]}
          >
            <View
              style={[
                styles.statusIcon,
                {
                  backgroundColor:
                    statusConfig.iconBackground,
                },
              ]}
            >
              {statusConfig.type ===
              "success" ? (
                <Check
                  size={12}
                  color="#FFFFFF"
                  strokeWidth={3}
                />
              ) : statusConfig.type ===
                "error" ? (
                <X
                  size={12}
                  color="#FFFFFF"
                  strokeWidth={3}
                />
              ) : (
                <Minus
                  size={12}
                  color="#FFFFFF"
                  strokeWidth={3}
                />
              )}
            </View>

            <AppText
              weight="medium"
              style={[
                styles.statusText,
                {
                  color:
                    statusConfig.textColor,
                },
              ]}
            >
              {
                statusConfig.label
              }
            </AppText>
          </View>

          {/*
           * =============================================
           * FECHA
           * =============================================
           */}

          <AppText
            style={
              styles.date
            }
          >
            {date}
          </AppText>
        </View>

        {/*
         * ===============================================
         * CHEVRON
         * ===============================================
         */}

        <View
          style={
            styles.chevronContainer
          }
        >
          <ChevronRight
            size={23}
            color="#7B8190"
            strokeWidth={2.25}
          />
        </View>
      </Pressable>

      {/*
       * =================================================
       * TRES PUNTOS
       * =================================================
       */}

      {!!onMorePress && (
        <Pressable
          onPress={
            handleMorePress
          }
          accessibilityRole="button"
          accessibilityLabel="Más opciones"
          style={({ pressed }) => [
            styles.moreButton,

            pressed &&
              styles.moreButtonPressed,
          ]}
        >
          <MoreHorizontal
            size={21}
            color="#747B8D"
            strokeWidth={2.3}
          />
        </Pressable>
      )}
    </View>
  );
}

/*
 * =====================================================
 * ESTADO
 * =====================================================
 */

function getStatusConfig(
  status:
    | EstadoHistorialAlerta
    | null
) {
  switch (status) {
    /*
     * COINCIDENCIA
     * Verde
     */
    case "COINCIDENCIA":
      return {
        type:
          "success" as const,

        label:
          "Te avisamos",

        background:
          "#DDF9EE",

        iconBackground:
          "#24C994",

        textColor:
          "#19B981",
      };

    /*
     * SIN COINCIDENCIAS
     * Rojo / rosado
     */
    case "SIN_COINCIDENCIAS":
      return {
        type:
          "error" as const,

        label:
          "Sin coincidencias",

        background:
          "#FDE8ED",

        iconBackground:
          "#F04C6A",

        textColor:
          "#E53F5E",
      };

    /*
     * PAUSADA
     * Gris
     */
    case "PAUSADA":
    default:
      return {
        type:
          "paused" as const,

        label:
          "Alerta pausada",

        background:
          "#F0F1F4",

        iconBackground:
          "#858C9D",

        textColor:
          "#747B8D",
      };
  }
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
     * CARD
     * ===================================================
     */

    container: {
      width: "100%",

      minHeight: 124,

      position:
        "relative",

      borderRadius: 16,

      backgroundColor:
        Theme.colors.white,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      overflow:
        "visible",

      shadowColor:
        "#000000",

      shadowOffset: {
        width: 0,
        height: 2,
      },

      shadowOpacity: 0.025,

      shadowRadius: 6,

      elevation: 1,
    },

    cardPressable: {
      width: "100%",

      minHeight: 124,

      padding: 8,

      paddingRight: 43,

      borderRadius: 16,

      flexDirection:
        "row",

      alignItems:
        "stretch",

      overflow:
        "hidden",
    },

    cardPressed: {
      opacity: 0.88,
    },

    /*
     * ===================================================
     * IMAGEN
     * ===================================================
     */

    imageContainer: {
      width: 96,

      minHeight: 108,

      borderRadius: 12,

      overflow:
        "hidden",

      marginRight: 13,

      backgroundColor:
        "#F4F4F5",
    },

    image: {
      width: "100%",

      height: "100%",
    },

    imagePlaceholder: {
      flex: 1,

      backgroundColor:
        "#F4F4F5",
    },

    /*
     * ===================================================
     * INFORMACIÓN
     * ===================================================
     */

    content: {
      flex: 1,

      minWidth: 0,

      paddingTop: 2,

      paddingBottom: 2,

      justifyContent:
        "flex-start",
    },

    title: {
      paddingRight: 16,

      fontSize: 14,

      lineHeight: 18,

      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 5,

      paddingRight: 5,

      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * BADGE
     * ===================================================
     */

    statusBadge: {
      alignSelf:
        "flex-start",

      minHeight: 27,

      marginTop: 8,

      paddingLeft: 7,

      paddingRight: 10,

      borderRadius: 14,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 5,
    },

    statusIcon: {
      width: 20,

      height: 20,

      borderRadius: 10,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    statusText: {
      fontSize: 11,

      lineHeight: 14,
    },

    /*
     * ===================================================
     * FECHA
     * ===================================================
     */

    date: {
      marginTop: 7,

      fontSize: 11.5,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * TRES PUNTOS
     * ===================================================
     */

    moreButton: {
      position:
        "absolute",

      top: 8,

      right: 8,

      width: 32,

      height: 28,

      zIndex: 10,

      borderRadius: 8,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    moreButtonPressed: {
      backgroundColor:
        Theme.colors.catback,
    },

    /*
     * ===================================================
     * FLECHA DERECHA
     * ===================================================
     */

    chevronContainer: {
      position:
        "absolute",

      right: 8,

      top: "50%",

      width: 26,

      height: 30,

      marginTop: -15,

      alignItems:
        "center",

      justifyContent:
        "center",
    },
  });