import { Pressable, StyleSheet } from "react-native";

interface CaptureButtonProps {
  onPress?: () => void;
}

export function CaptureButton({
  onPress,
}: CaptureButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.outerCircle,
        pressed && styles.pressed,
      ]}
    >
      <Pressable
        pointerEvents="none"
        style={styles.innerCircle}
      />
    </Pressable>
  );
}

const OUTER_SIZE = 82;
const INNER_SIZE = 68;

const styles = StyleSheet.create({
  outerCircle: {
    width: OUTER_SIZE,
    height: OUTER_SIZE,
    borderRadius: OUTER_SIZE / 2,
    borderWidth: 5,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  innerCircle: {
    width: INNER_SIZE,
    height: INNER_SIZE,
    borderRadius: INNER_SIZE / 2,
    backgroundColor: "#FFFFFF",
  },

  pressed: {
    opacity: 0.8,
    transform: [
      {
        scale: 0.95,
      },
    ],
  },
});