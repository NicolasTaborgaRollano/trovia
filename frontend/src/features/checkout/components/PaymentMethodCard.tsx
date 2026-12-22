import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Banknote,
  CreditCard,
  QrCode,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export type PaymentMethod =
  | "card"
  | "qr"
  | "cash";

interface PaymentMethodCardProps {
  method: PaymentMethod;

  title: string;

  description: string;

  selected: boolean;

  onPress: () => void;
}

export function PaymentMethodCard({
  method,
  title,
  description,
  selected,
  onPress,
}: PaymentMethodCardProps) {
  function renderIcon() {
    switch (method) {
      case "card":
        return (
          <CreditCard
            size={23}
            color={
              selected
                ? Theme.colors.primary
                : Theme.colors.text
            }
            strokeWidth={2}
          />
        );

      case "qr":
        return (
          <QrCode
            size={24}
            color={
              selected
                ? Theme.colors.primary
                : Theme.colors.text
            }
            strokeWidth={2}
          />
        );

      case "cash":
        return (
          <Banknote
            size={24}
            color={
              selected
                ? Theme.colors.primary
                : Theme.colors.text
            }
            strokeWidth={2}
          />
        );
    }
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{
        selected,
      }}
      style={({
        pressed,
      }) => [
        styles.container,

        selected &&
          styles.containerSelected,

        pressed &&
          styles.pressed,
      ]}
    >
      {/*
       * =================================================
       * ICONO
       * =================================================
       */}

      <View
        style={[
          styles.iconContainer,

          selected &&
            styles.iconContainerSelected,
        ]}
      >
        {renderIcon()}
      </View>

      {/*
       * =================================================
       * INFORMACIÓN
       * =================================================
       */}

      <View
        style={
          styles.content
        }
      >
        <AppText
          weight="bold"
          style={[
            styles.title,

            selected &&
              styles.titleSelected,
          ]}
        >
          {title}
        </AppText>

        <AppText
          numberOfLines={2}
          style={
            styles.description
          }
        >
          {description}
        </AppText>
      </View>

      {/*
       * =================================================
       * RADIO
       * =================================================
       */}

      <View
        style={[
          styles.radio,

          selected &&
            styles.radioSelected,
        ]}
      >
        {selected && (
          <View
            style={
              styles.radioDot
            }
          />
        )}
      </View>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      minHeight: 70,

      paddingHorizontal: 13,

      paddingVertical: 11,

      borderWidth: 1,

      borderColor:
        "#E6E3EB",

      borderRadius: 14,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    containerSelected: {
      borderWidth: 1.5,

      borderColor:
        Theme.colors.primary,

      backgroundColor:
        "#FDFCFF",
    },

    /*
     * ===================================================
     * ICONO
     * ===================================================
     */

    iconContainer: {
      width: 46,

      height: 46,

      marginRight: 12,

      borderRadius: 13,

      backgroundColor:
        "#F5F3F8",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    iconContainerSelected: {
      backgroundColor:
        Theme.colors.catback,
    },

    /*
     * ===================================================
     * TEXTO
     * ===================================================
     */

    content: {
      flex: 1,

      minWidth: 0,

      paddingRight: 10,
    },

    title: {
      fontSize: 14,

      lineHeight: 18,

      color:
        Theme.colors.text,
    },

    titleSelected: {
      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 3,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * RADIO
     * ===================================================
     */

    radio: {
      width: 24,

      height: 24,

      borderRadius: 12,

      borderWidth: 2,

      borderColor:
        "#D6D2DF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    radioSelected: {
      borderColor:
        Theme.colors.primary,
    },

    radioDot: {
      width: 12,

      height: 12,

      borderRadius: 6,

      backgroundColor:
        Theme.colors.primary,
    },

    pressed: {
      opacity: 0.78,
    },
  });