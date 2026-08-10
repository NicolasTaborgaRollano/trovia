import { StyleSheet, View } from "react-native";

import { CameraPreview } from "@/features/camera/components/CameraPreview";

export default function CameraScreen() {
  return (
    <View style={styles.container}>
      <CameraPreview />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
});