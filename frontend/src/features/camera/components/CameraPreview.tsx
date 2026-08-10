import { StyleSheet, View } from "react-native";
import {
  CameraView,
  useCameraPermissions,
} from "expo-camera";

import { useCamera } from "../hooks/useCamera";

import { CameraControls } from "./CameraControls";
import { CameraFrame } from "./CameraFrame";
import { CameraHeader } from "./CameraHeader";
import { CameraHint } from "./CameraHint";

export function CameraPreview() {
  const [permission, requestPermission] = useCameraPermissions();

  const {
    cameraRef,
    facing,
    flash,
    toggleFacing,
    toggleFlash,
    takePhoto,
    pickImage,
  } = useCamera();

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    requestPermission();

    return <View style={styles.container} />;
  }

  async function handleCapture() {
    const photo = await takePhoto();

    if (photo) {
      console.log({
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
      });
    }
  }

  async function handleGallery() {
    const image = await pickImage();

    if (image) {
      console.log({
        uri: image.uri,
        width: image.width,
        height: image.height,
      });
    }
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
      />

      <CameraHeader
        flash={flash}
        onFlash={toggleFlash}
      />

      <View style={styles.frameContainer}>
        <CameraFrame />
      </View>

      <CameraHint />

      <CameraControls
        onCapture={handleCapture}
        onGallery={handleGallery}
        onFlip={toggleFacing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  frameContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 80,
  },
});