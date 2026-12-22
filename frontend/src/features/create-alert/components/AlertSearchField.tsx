import {
  Platform,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  Search,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

interface AlertSearchFieldProps {
  value: string;

  onChange: (
    value: string
  ) => void;
}

export function AlertSearchField({
  value,
  onChange,
}: AlertSearchFieldProps) {
  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
        } as any)
      : null;

  return (
    <View
      style={
        styles.container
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
        ¿Qué producto buscas?
      </AppText>

      {/*
       * ===============================================
       * INPUT
       * ===============================================
       */}

      <View
        style={
          styles.inputContainer
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <Search
            size={20}
            color={
              Theme.colors.primary
            }
            strokeWidth={2.2}
          />
        </View>

        <TextInput
          value={
            value
          }
          onChangeText={
            onChange
          }
          placeholder="Ej. Adidas Samba"
          placeholderTextColor={
            Theme.colors.textMuted
          }
          autoCapitalize="sentences"
          autoCorrect
          returnKeyType="search"
          style={[
            styles.input,
            webInputStyle,
          ]}
        />
      </View>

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
        Puedes escribir una marca, modelo, tipo de prenda o característica.
      </AppText>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      marginHorizontal:
        Theme.spacing.lg,

      marginBottom: 21,
    },

    /*
     * ===================================================
     * LABEL
     * ===================================================
     */

    label: {
      marginBottom: 9,

      fontSize: 15,

      lineHeight: 19,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * INPUT
     * ===================================================
     */

    inputContainer: {
      width: "100%",

      height: 54,

      paddingHorizontal: 13,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius: 16,

      backgroundColor:
        Theme.colors.white,

      flexDirection: "row",

      alignItems: "center",
    },

    iconContainer: {
      width: 34,

      height: 34,

      marginRight: 6,

      borderRadius: 10,

      backgroundColor:
        Theme.colors.catback,

      alignItems: "center",

      justifyContent: "center",
    },

    input: {
      flex: 1,

      height: "100%",

      paddingHorizontal: 6,

      paddingVertical: 0,

      fontSize: 13,

      color:
        Theme.colors.text,

      backgroundColor:
        "transparent",

      borderWidth: 0,
    },

    /*
     * ===================================================
     * HELPER
     * ===================================================
     */

    helper: {
      marginTop: 7,

      paddingHorizontal: 2,

      fontSize: 10.5,

      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },
  });