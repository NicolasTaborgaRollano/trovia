import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Camera,
} from "lucide-react-native";

import {
  Theme,
} from "@/theme";

interface CameraCaptureButtonProps {
  onPress: () => void;

  disabled?: boolean;
}

export function CameraCaptureButton({
  onPress,
  disabled = false,
}: CameraCaptureButtonProps) {
  return (
    <View
      style={
        styles.wrapper
      }
    >
      <Pressable
        onPress={
          onPress
        }
        disabled={
          disabled
        }
        accessibilityRole="button"
        accessibilityLabel="Tomar foto"
        style={({
          pressed,
        }) => [
          styles.outerButton,

          pressed &&
            !disabled &&
            styles.pressed,

          disabled &&
            styles.disabled,
        ]}
      >
        <View
          style={
            styles.innerButton
          }
        >
          <Camera
            size={28}
            color={
              Theme.colors.white
            }
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    wrapper: {
      alignItems:
        "center",

      justifyContent:
        "center",
    },

    outerButton: {
      width:
        82,

      height:
        82,

      borderRadius:
        41,

      borderWidth:
        4,

      borderColor:
        Theme.colors.white,

      backgroundColor:
        "rgba(255, 255, 255, 0.22)",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    innerButton: {
      width:
        64,

      height:
        64,

      borderRadius:
        32,

      backgroundColor:
        Theme.colors.primary,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    pressed: {
      transform: [
        {
          scale:
            0.94,
        },
      ],

      opacity:
        0.9,
    },

    disabled: {
      opacity:
        0.45,
    },
  });