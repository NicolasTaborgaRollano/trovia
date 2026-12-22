import {
  Platform,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

interface AlertPriceFieldProps {
  value: string;

  onChange: (
    value: string
  ) => void;
}

export function AlertPriceField({
  value,
  onChange,
}: AlertPriceFieldProps) {
  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
        } as any)
      : null;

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
        Precio máximo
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
            styles.currencyContainer
          }
        >
          <AppText
            weight="bold"
            style={
              styles.currency
            }
          >
            Bs
          </AppText>
        </View>

        <TextInput
          value={
            value
          }
          onChangeText={
            onChange
          }
          placeholder="Sin límite"
          placeholderTextColor={
            Theme.colors.textMuted
          }
          keyboardType="decimal-pad"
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
        Déjalo vacío si cualquier precio te sirve.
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
     * INPUT
     * ===================================================
     */

    inputContainer: {
      width:
        "100%",

      height:
        54,

      paddingHorizontal:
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

    /*
     * Bs
     */

    currencyContainer: {
      minWidth:
        46,

      height:
        38,

      paddingHorizontal:
        11,

      borderRadius:
        11,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    currency: {
      fontSize:
        13,

      lineHeight:
        17,

      color:
        Theme.colors.primary,
    },

    input: {
      flex:
        1,

      height:
        "100%",

      marginLeft:
        10,

      paddingHorizontal:
        4,

      paddingVertical:
        0,

      borderWidth:
        0,

      backgroundColor:
        "transparent",

      fontSize:
        14,

      color:
        Theme.colors.text,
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
  });