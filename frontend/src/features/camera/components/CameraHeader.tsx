import { Pressable, StyleSheet, View } from "react-native";
import { FlashMode } from "expo-camera";
import { Zap, ZapOff } from "lucide-react-native";

interface CameraHeaderProps {
  flash: FlashMode;
  onFlash: () => void;
}

export function CameraHeader({
  flash,
  onFlash,
}: CameraHeaderProps) {
  const enabled = flash === "on";

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onFlash}
        style={styles.flashButton}
      >
        {enabled ? (
          <Zap
            size={22}
            color="#FFD54A"
            strokeWidth={2.2}
          />
        ) : (
          <ZapOff
            size={22}
            color="#FFFFFF"
            strokeWidth={2.2}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 24,
  },

  flashButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.30)",
  },
});