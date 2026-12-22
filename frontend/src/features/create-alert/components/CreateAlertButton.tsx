import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

interface CreateAlertButtonProps {
  loading?: boolean;

  onPress: () => void;
}

export function CreateAlertButton({
  loading = false,
  onPress,
}: CreateAlertButtonProps) {
  return (
    <Pressable
      disabled={
        loading
      }
      onPress={
        onPress
      }
      style={({
        pressed,
      }) => [
        styles.button,

        pressed &&
          !loading &&
          styles.pressed,

        loading &&
          styles.disabled,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Crear alerta"
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            Theme.colors.white
          }
        />
      ) : (
        <View
          style={
            styles.content
          }
        >
          <View
            style={
              styles.iconContainer
            }
          >
            <MaterialCommunityIcons
              name="bell-plus-outline"
              size={20}
              color={
                Theme.colors.white
              }
            />
          </View>

          <AppText
            weight="bold"
            style={
              styles.text
            }
          >
            Crear alerta
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * BUTTON
     * ===================================================
     */

    button: {
      height: 58,

      marginHorizontal:
        Theme.spacing.lg,

      marginTop: 2,

      marginBottom: 10,

      borderRadius: 18,

      backgroundColor:
        Theme.colors.primary,

      alignItems:
        "center",

      justifyContent:
        "center",

      shadowColor:
        "#000000",

      shadowOffset: {
        width: 0,
        height: 4,
      },

      shadowOpacity:
        0.12,

      shadowRadius:
        8,

      elevation: 5,
    },

    /*
     * ===================================================
     * CONTENT
     * ===================================================
     */

    content: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 9,
    },

    /*
     * ===================================================
     * ICON
     * ===================================================
     */

    iconContainer: {
      width: 34,

      height: 34,

      borderRadius: 11,

      backgroundColor:
        "rgba(255, 255, 255, 0.15)",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * TEXT
     * ===================================================
     */

    text: {
      fontSize: 14,

      lineHeight: 18,

      color:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * STATES
     * ===================================================
     */

    pressed: {
      opacity: 0.82,

      transform: [
        {
          scale: 0.99,
        },
      ],
    },

    disabled: {
      opacity: 0.6,
    },
  });