import {
  StyleSheet,
  View,
} from "react-native";

import {
  Check,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export type CheckoutStep =
  | 1
  | 2
  | 3;

interface CheckoutStepperProps {
  step: CheckoutStep;
}

const STEPS = [
  {
    id: 1,
    label: "Entrega",
  },
  {
    id: 2,
    label: "Pago",
  },
  {
    id: 3,
    label: "Resumen",
  },
] as const;

export function CheckoutStepper({
  step,
}: CheckoutStepperProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {STEPS.map(
        (
          item,
          index
        ) => {
          const completed =
            item.id < step;

          const active =
            item.id === step;

          const highlighted =
            item.id <= step;

          const leftActive =
            item.id <= step;

          const rightActive =
            item.id < step;

          return (
            <View
              key={
                item.id
              }
              style={
                styles.step
              }
            >
              {/*
               * =========================================
               * LÍNEA IZQUIERDA
               * =========================================
               */}

              {index > 0 && (
                <View
                  style={[
                    styles.line,

                    styles.lineLeft,

                    leftActive &&
                      styles.lineActive,
                  ]}
                />
              )}

              {/*
               * =========================================
               * LÍNEA DERECHA
               * =========================================
               */}

              {index <
                STEPS.length -
                  1 && (
                <View
                  style={[
                    styles.line,

                    styles.lineRight,

                    rightActive &&
                      styles.lineActive,
                  ]}
                />
              )}

              {/*
               * =========================================
               * CÍRCULO
               * =========================================
               */}

              <View
                style={[
                  styles.circle,

                  highlighted &&
                    styles.circleActive,
                ]}
              >
                {completed ? (
                  <Check
                    size={16}
                    color="#FFFFFF"
                    strokeWidth={3}
                  />
                ) : (
                  <AppText
                    weight="medium"
                    style={[
                      styles.number,

                      active &&
                        styles.numberActive,
                    ]}
                  >
                    {item.id}
                  </AppText>
                )}
              </View>

              {/*
               * =========================================
               * TEXTO
               * =========================================
               */}

              <AppText
                weight={
                  highlighted
                    ? "medium"
                    : "regular"
                }
                style={[
                  styles.label,

                  highlighted &&
                    styles.labelActive,
                ]}
              >
                {item.label}
              </AppText>
            </View>
          );
        }
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      justifyContent:
        "space-between",
    },

    step: {
      flex: 1,

      position:
        "relative",

      alignItems:
        "center",
    },

    /*
     * ===================================================
     * CÍRCULO
     * ===================================================
     */

    circle: {
      width: 40,

      height: 40,

      zIndex: 2,

      borderRadius: 20,

      backgroundColor:
        "#F0EEF8",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    circleActive: {
      backgroundColor:
        Theme.colors.primary,
    },

    number: {
      fontSize: 14,

      lineHeight: 18,

      color:
        Theme.colors
          .textSecondary,
    },

    numberActive: {
      color: "#FFFFFF",
    },

    /*
     * ===================================================
     * LABEL
     * ===================================================
     */

    label: {
      marginTop: 7,

      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,

      textAlign:
        "center",
    },

    labelActive: {
      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * LÍNEAS
     * ===================================================
     */

    line: {
      position:
        "absolute",

      top: 19,

      height: 2,

      zIndex: 1,

      backgroundColor:
        "#E5E2ED",
    },

    lineLeft: {
      left: 0,

      right: "50%",

      marginRight: 20,
    },

    lineRight: {
      left: "50%",

      right: 0,

      marginLeft: 20,
    },

    lineActive: {
      backgroundColor:
        Theme.colors.primary,
    },
  });