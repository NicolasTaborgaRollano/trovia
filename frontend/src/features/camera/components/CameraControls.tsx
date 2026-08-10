import { Pressable, StyleSheet, View } from "react-native";
import {
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react-native";

import { CaptureButton } from "./CaptureButton";

interface CameraControlsProps {
  onCapture?: () => void;
  onGallery?: () => void;
  onFlip?: () => void;
}

export function CameraControls({
  onCapture,
  onGallery,
  onFlip,
}: CameraControlsProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onGallery}
        style={styles.sideButton}
      >
        <ImageIcon
          size={28}
          color="#FFFFFF"
          strokeWidth={2}
        />
      </Pressable>

      <CaptureButton onPress={onCapture} />

      <Pressable
        onPress={onFlip}
        style={styles.sideButton}
      >
        <RefreshCw
          size={28}
          color="#FFFFFF"
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 48,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingHorizontal: 32,
  },

  sideButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
});