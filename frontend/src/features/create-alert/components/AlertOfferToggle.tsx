import {
  StyleSheet,
  Switch,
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

interface AlertOfferToggleProps {
  value: boolean;

  onChange: (
    value: boolean
  ) => void;
}

export function AlertOfferToggle({
  value,
  onChange,
}: AlertOfferToggleProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * ===============================================
       * LEFT
       * ===============================================
       */}

      <View
        style={
          styles.left
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <MaterialCommunityIcons
            name="sale-outline"
            size={21}
            color={
              Theme.colors.primary
            }
          />
        </View>

        <View
          style={
            styles.content
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Solo ofertas
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Avísame únicamente si aparece con descuento.
          </AppText>
        </View>
      </View>

      {/*
       * ===============================================
       * SWITCH
       * ===============================================
       */}

      <Switch
        value={
          value
        }
        onValueChange={
          onChange
        }
        trackColor={{
          false:
            "#D9D7DF",

          true:
            Theme.colors.primary,
        }}
        thumbColor={
          Theme.colors.white
        }
        ios_backgroundColor={
          "#D9D7DF"
        }
        style={
          styles.switch
        }
      />
    </View>
  );
}

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * CONTAINER
     * ===================================================
     */

    container: {
      minHeight: 76,

      marginHorizontal:
        Theme.spacing.lg,

      marginBottom:
        22,

      paddingHorizontal:
        13,

      paddingVertical:
        11,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,

      borderRadius:
        17,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    /*
     * ===================================================
     * LEFT
     * ===================================================
     */

    left: {
      flex: 1,

      minWidth: 0,

      flexDirection:
        "row",

      alignItems:
        "center",

      paddingRight:
        12,
    },

    iconContainer: {
      width: 46,

      height: 46,

      marginRight:
        12,

      borderRadius:
        13,

      backgroundColor:
        Theme.colors.catback,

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

    content: {
      flex: 1,

      minWidth: 0,
    },

    title: {
      fontSize:
        14,

      lineHeight:
        18,

      color:
        Theme.colors.text,
    },

    description: {
      maxWidth:
        240,

      marginTop:
        3,

      fontSize:
        10.5,

      lineHeight:
        15,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * SWITCH
     * ===================================================
     */

    switch: {
      marginLeft:
        8,
    },
  });