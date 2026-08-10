import { useRef, useState } from "react";
import {
  CameraType,
  CameraView,
  FlashMode,
} from "expo-camera";
import * as ImagePicker from "expo-image-picker";

export function useCamera() {
  const cameraRef = useRef<CameraView>(null);

  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");

  function toggleFacing() {
    setFacing((current) =>
      current === "back" ? "front" : "back"
    );
  }

  function toggleFlash() {
    setFlash((current) =>
      current === "off" ? "on" : "off"
    );
  }

  async function takePhoto() {
    if (!cameraRef.current) {
      return null;
    }

    return await cameraRef.current.takePictureAsync({
      quality: 1,
    });
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled) {
      return null;
    }

    return result.assets[0];
  }

  return {
    cameraRef,
    facing,
    flash,
    toggleFacing,
    toggleFlash,
    takePhoto,
    pickImage,
  };
}