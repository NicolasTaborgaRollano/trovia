import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowLeft,
} from "lucide-react-native";

import { router } from "expo-router";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

const CAMPANA_IMAGE = require(
  "../../../../assets/images/Extras/campana3.png"
);

const PERFIL_BACKGROUND = require(
  "../../../../assets/images/Extras/Perfil.png"
);

interface NotificacionesHeaderProps {
  onBack?: () => void;
}

export function NotificacionesHeader({
  onBack,
}: NotificacionesHeaderProps) {
  function handleBack() {
    if (onBack) {
      onBack();
      return;
    }

    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(tabs)/profile");
  }

  return (
    <View style={styles.header}>

      {/* FONDO */}
      <Image
        source={PERFIL_BACKGROUND}
        resizeMode="cover"
        style={styles.headerBackground}
      />

      {/* BOTÓN VOLVER */}
      <Pressable
        onPress={handleBack}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.pressed,
        ]}
      >
        <ArrowLeft
          size={24}
          color="#10163A"
          strokeWidth={2.2}
        />
      </Pressable>

      {/* CAMPANA */}
      <Image
        source={CAMPANA_IMAGE}
        resizeMode="contain"
        style={styles.illustration}
      />

      {/* TEXTO */}
      <View style={styles.textContainer}>
        <AppText
          weight="bold"
          style={styles.title}
        >
          Notificaciones
        </AppText>

        <AppText style={styles.subtitle}>
          Mantente al día con tus pedidos,
          {"\n"}
          ofertas y novedades
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /*
   * HEADER
   */
  header: {
    width: "100%",
    height: 171,

    borderRadius: 8,

    position: "relative",
    overflow: "hidden",

    marginBottom: 18,
  },

  /*
   * FONDO PERFIL.PNG
   */
  headerBackground: {
    position: "absolute",

    top: 0,
    right: 0,
    bottom: 0,
    left: 0,

    width: "100%",
    height: "100%",
  },

  /*
   * BOTÓN ATRÁS
   */
  backButton: {
    position: "absolute",

    top: 0,
    left: 0,

    width: 48,
    height: 48,

    borderRadius: 24,

    backgroundColor: "#F0EDFF",

    alignItems: "center",
    justifyContent: "center",

    zIndex: 10,
  },

  /*
   * CAMPANA
   */
  illustration: {
    position: "absolute",

    width: 92,
    height: 92,

    right: -2,
    top: 25,

    zIndex: 5,
  },

  /*
   * TEXTO
   */
  textContainer: {
    position: "absolute",

    left: 8,
    right: 90,
    bottom: 17,

    zIndex: 10,
  },

  title: {
    fontSize: 26,
    lineHeight: 34,

    color: "#10163A",
  },

  subtitle: {
    marginTop: 4,

    fontSize: 14,
    lineHeight: 20,

    color: "#7C849E",
  },

  /*
   * EFECTO AL PRESIONAR
   */
  pressed: {
    opacity: 0.7,
  },
});