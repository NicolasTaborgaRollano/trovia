import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowLeft,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  CheckoutStep,
  CheckoutStepper,
} from "./CheckoutStepper";

interface CheckoutHeaderProps {
  step: CheckoutStep;

  subtitle: string;

  onBack: () => void;
}

export function CheckoutHeader({
  step,
  subtitle,
  onBack,
}: CheckoutHeaderProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * =================================================
       * HEADER
       * =================================================
       */}

      <View
        style={
          styles.topRow
        }
      >
        <Pressable
          onPress={
            onBack
          }
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({
            pressed,
          }) => [
            styles.backButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <ArrowLeft
            size={24}
            color={
              Theme.colors.text
            }
            strokeWidth={2.2}
          />
        </Pressable>

        <View
          style={
            styles.titleArea
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Checkout
          </AppText>

          <AppText
            style={
              styles.subtitle
            }
          >
            {subtitle}
          </AppText>
        </View>

        <View
          style={
            styles.rightSpacer
          }
        />
      </View>

      {/*
       * =================================================
       * STEPPER
       * =================================================
       */}

      <CheckoutStepper
        step={
          step
        }
      />
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      marginBottom: 22,
    },

    /*
     * ===================================================
     * TOP
     * ===================================================
     */

    topRow: {
      width: "100%",

      minHeight: 76,

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      justifyContent:
        "space-between",
    },

    backButton: {
      width: 48,

      height: 48,

      borderRadius: 24,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    titleArea: {
      flex: 1,

      alignItems:
        "center",

      paddingHorizontal: 10,
    },

    title: {
      fontSize: 27,

      lineHeight: 33,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    subtitle: {
      marginTop: 4,

      fontSize: 13,

      lineHeight: 18,

      color:
        Theme.colors
          .textSecondary,

      textAlign:
        "center",
    },

    rightSpacer: {
      width: 48,

      height: 48,
    },

    pressed: {
      opacity: 0.7,
    },
  });