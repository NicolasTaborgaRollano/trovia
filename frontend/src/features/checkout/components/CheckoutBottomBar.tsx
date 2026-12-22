import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowRight,
} from "lucide-react-native";

import {
  LinearGradient,
} from "expo-linear-gradient";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CheckoutBottomBarProps {
  label: string;

  disabled?: boolean;

  loading?: boolean;

  onPress: () => void;

  showArrow?: boolean;
}

export function CheckoutBottomBar({
  label,
  disabled = false,
  loading = false,
  onPress,
  showArrow = true,
}: CheckoutBottomBarProps) {
  const isDisabled =
    disabled ||
    loading;

  return (
    <View
      style={
        styles.container
      }
    >
      <Pressable
        disabled={
          isDisabled
        }
        onPress={
          onPress
        }
        accessibilityRole="button"
        accessibilityState={{
          disabled:
            isDisabled,
        }}
        style={({
          pressed,
        }) => [
          styles.button,

          isDisabled &&
            styles.buttonDisabled,

          pressed &&
            !isDisabled &&
            styles.buttonPressed,
        ]}
      >
        <LinearGradient
          colors={[
            "#6D32FF",
            "#4E0EE8",
          ]}
          start={{
            x: 0,
            y: 0.5,
          }}
          end={{
            x: 1,
            y: 0.5,
          }}
          style={
            styles.gradient
          }
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : (
            <>
              <AppText
                weight="bold"
                style={
                  styles.label
                }
              >
                {label}
              </AppText>

              {showArrow && (
                <View
                  style={
                    styles.arrow
                  }
                >
                  <ArrowRight
                    size={18}
                    color="#FFFFFF"
                    strokeWidth={2.3}
                  />
                </View>
              )}
            </>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      marginTop: 6,
      marginBottom: 8,
    },

    button: {
      width: "100%",

      height: 58,

      borderRadius: 18,

      overflow:
        "hidden",

      shadowColor:
        Theme.colors.primary,

      shadowOffset: {
        width: 0,
        height: 6,
      },

      shadowOpacity: 0.18,

      shadowRadius: 12,

      elevation: 4,
    },

    gradient: {
      flex: 1,

      paddingHorizontal: 18,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    label: {
      fontSize: 16,
      lineHeight: 21,

      color: "#FFFFFF",

      textAlign:
        "center",
    },

    arrow: {
      position:
        "absolute",

      right: 18,

      width: 30,
      height: 30,

      borderRadius: 15,

      backgroundColor:
        "rgba(255,255,255,0.14)",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    buttonDisabled: {
      opacity: 0.48,
    },

    buttonPressed: {
      opacity: 0.9,

      transform: [
        {
          scale: 0.995,
        },
      ],
    },
  });