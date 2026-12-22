import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  useRef,
} from "react";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export interface AlertMenuAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface AlertCardProps {
  title: string;
  description: string;
  category: string;
  createdAt: string;

  image?: string | null;

  status:
    | "active"
    | "matched"
    | "expired";

  onPress?: () => void;

  onMorePress?: (
    anchor: AlertMenuAnchor
  ) => void;
}

export function AlertCard({
  title,
  description,
  category,
  createdAt,
  image,
  status,
  onPress,
  onMorePress,
}: AlertCardProps) {
  const moreButtonRef =
    useRef<View>(null);

  function getStatusLabel() {
    switch (status) {
      case "active":
        return "Te avisaremos cuando este disponible";

      case "matched":
        return "Coincidencia encontrada";

      case "expired":
        return "Alerta pausada";

      default:
        return "";
    }
  }

  function getStatusIcon() {
    switch (status) {
      case "matched":
        return "check-circle-outline";

      case "expired":
        return "bell-off-outline";

      case "active":
      default:
        return "bell-outline";
    }
  }

  function handleMorePress() {
    if (!onMorePress) {
      return;
    }

    moreButtonRef.current?.measureInWindow(
      (
        x,
        y,
        width,
        height
      ) => {
        onMorePress({
          x,
          y,
          width,
          height,
        });
      }
    );
  }

  return (
    <View
      style={
        styles.container
      }
    >
      <Pressable
        onPress={
          onPress
        }
        accessibilityRole="button"
        accessibilityLabel={`Alerta ${title}`}
        style={({
          pressed,
        }) => [
          styles.cardPressable,

          pressed &&
            styles.pressed,
        ]}
      >
        {/*
         * =====================================
         * IMAGEN
         * =====================================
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
                styles.imageFallback
              }
            >
              <MaterialCommunityIcons
                name="hanger"
                size={32}
                color={
                  Theme.colors
                    .primary
                }
              />
            </View>
          )}
        </View>

        {/*
         * =====================================
         * CONTENIDO
         * =====================================
         */}
        <View
          style={
            styles.content
          }
        >
          {/*
           * TÍTULO
           */}
          <View
            style={
              styles.titleRow
            }
          >
            <AppText
              weight="bold"
              numberOfLines={2}
              style={
                styles.title
              }
            >
              {title}
            </AppText>
          </View>

          {/*
           * CHIPS
           */}
          <View
            style={
              styles.chipsRow
            }
          >
            {!!category && (
              <View
                style={
                  styles.chip
                }
              >
                <MaterialCommunityIcons
                  name="tag-outline"
                  size={13}
                  color={
                    Theme.colors
                      .textSecondary
                  }
                />

                <AppText
                  numberOfLines={1}
                  style={
                    styles.chipText
                  }
                >
                  {category}
                </AppText>
              </View>
            )}

            {!!createdAt && (
              <View
                style={
                  styles.chip
                }
              >
                <MaterialCommunityIcons
                  name="calendar-blank-outline"
                  size={13}
                  color={
                    Theme.colors
                      .textSecondary
                  }
                />

                <AppText
                  numberOfLines={1}
                  style={
                    styles.chipText
                  }
                >
                  {createdAt}
                </AppText>
              </View>
            )}
          </View>

          {/*
           * DESCRIPCIÓN
           */}
          <AppText
            numberOfLines={2}
            style={
              styles.description
            }
          >
            {description}
          </AppText>

          {/*
           * ESTADO
           */}
          <View
            style={
              styles.status
            }
          >
            <MaterialCommunityIcons
              name={
                getStatusIcon()
              }
              size={10}
              color={
                status ===
                "expired"
                  ? Theme.colors
                      .textMuted
                  : Theme.colors
                      .primary
              }
            />

            <AppText
              numberOfLines={1}
              style={[
                styles.statusText,

                status ===
                  "expired" &&
                  styles.statusTextInactive,
              ]}
            >
              {getStatusLabel()}
            </AppText>
          </View>
        </View>
      </Pressable>

      {/*
       * =====================================
       * MENÚ ···
       * =====================================
       */}
      <View
        ref={
          moreButtonRef
        }
        collapsable={false}
        style={
          styles.moreButtonAnchor
        }
      >
        <Pressable
          onPress={
            handleMorePress
          }
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Opciones de la alerta ${title}`}
          style={({
            pressed,
          }) => [
            styles.moreButton,

            pressed &&
              styles.moreButtonPressed,
          ]}
        >
          <MaterialCommunityIcons
            name="dots-horizontal"
            size={21}
            color={
              Theme.colors
                .textSecondary
            }
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    /*
     * =====================================
     * TARJETA
     * =====================================
     */

    container: {
      width: "100%",

      minHeight: 126,

      position:
        "relative",

      backgroundColor:
        Theme.colors.white,

      borderRadius: 16,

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

      shadowOpacity: 0.04,

      shadowRadius: 8,

      elevation: 1,
    },

    cardPressable: {
      width: "100%",

      minHeight: 126,

      padding: 8,

      paddingRight: 12,

      borderRadius: 16,

      flexDirection:
        "row",

      alignItems:
        "stretch",

      overflow:
        "hidden",
    },

    pressed: {
      opacity: 0.76,
    },

    /*
     * =====================================
     * IMAGEN
     * =====================================
     */

    imageContainer: {
      width: 96,

      minHeight: 110,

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

    imageFallback: {
      flex: 1,

      justifyContent:
        "center",

      alignItems:
        "center",

      backgroundColor:
        Theme.colors.catback,
    },

    /*
     * =====================================
     * CONTENIDO
     * =====================================
     */

    content: {
      flex: 1,

      minWidth: 0,

      paddingTop: 2,

      paddingBottom: 2,

      justifyContent:
        "space-between",
    },

    /*
     * =====================================
     * TÍTULO
     * =====================================
     */

    titleRow: {
      minHeight: 22,

      paddingRight: 30,

      justifyContent:
        "center",
    },

    title: {
      fontSize: 14,

      lineHeight: 18,

      color:
        Theme.colors.text,
    },

    /*
     * =====================================
     * MENÚ
     * =====================================
     */

    moreButtonAnchor: {
      position:
        "absolute",

      top: 8,

      right: 7,

      width: 32,

      height: 30,

      zIndex: 10,
    },

    moreButton: {
      width: 32,

      height: 30,

      borderRadius: 9,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    moreButtonPressed: {
      backgroundColor:
        Theme.colors.catback,
    },

    /*
     * =====================================
     * CHIPS
     * =====================================
     */

    chipsRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      flexWrap:
        "wrap",

      gap: 6,

      marginTop: 2,
    },

    chip: {
      maxWidth: "48%",

      minHeight: 26,

      paddingHorizontal: 8,

      borderRadius: 9,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 4,

      backgroundColor:
        Theme.colors.catback,
    },

    chipText: {
      flexShrink: 1,

      fontSize: 10.5,

      lineHeight: 14,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * =====================================
     * DESCRIPCIÓN
     * =====================================
     */

    description: {
      marginTop: 5,

      paddingRight: 3,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * =====================================
     * ESTADO
     * =====================================
     */

    status: {
      marginTop: 7,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 6,
    },

    statusText: {
      flexShrink: 1,

      fontSize: 10.5,

      lineHeight: 14,

      color:
        Theme.colors
          .textSecondary,
    },

    statusTextInactive: {
      color:
        Theme.colors
          .textMuted,
    },
  });