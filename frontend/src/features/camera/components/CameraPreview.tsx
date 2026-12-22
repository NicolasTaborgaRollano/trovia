import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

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
  const [
    permission,
    requestPermission,
  ] = useCameraPermissions();

  const {
    cameraRef,
    facing,
    flash,
    toggleFacing,
    toggleFlash,
    takePhoto,
    pickImage,
  } = useCamera();

  /*
   * Mientras Expo consulta
   * el estado del permiso.
   */
  if (!permission) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Cargando cámara...
        </Text>
      </View>
    );
  }

  /*
   * No pedimos permiso automáticamente
   * durante el render.
   */
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>
          Acceso a la cámara
        </Text>

        <Text style={styles.permissionText}>
          Trovia necesita permiso para usar tu cámara.
        </Text>

        <Pressable
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>
            Permitir cámara
          </Text>
        </Pressable>
      </View>
    );
  }

  async function handleCapture() {
    const photo =
      await takePhoto();

    if (photo) {
      console.log({
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
      });
    }
  }

  async function handleGallery() {
    const image =
      await pickImage();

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

  permissionContainer: {
    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    paddingHorizontal: 32,

    backgroundColor: "#000",
  },

  permissionTitle: {
    marginBottom: 10,

    color: "#fff",

    fontSize: 22,

    fontWeight: "700",
  },

  permissionText: {
    marginBottom: 20,

    color: "#fff",

    fontSize: 15,

    textAlign: "center",
  },

  permissionButton: {
    minWidth: 180,

    height: 48,

    borderRadius: 14,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: "#6C4EF8",
  },

  permissionButtonText: {
    color: "#fff",

    fontSize: 15,

    fontWeight: "700",
  },
});