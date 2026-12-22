import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { router } from "expo-router";

import { Settings } from "lucide-react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export function ProfileHeader() {
  function handleSettingsPress() {
    router.push("/configuracion");
  }

  return (
    <View style={styles.container}>
      {/* FILA SUPERIOR */}
      <View style={styles.topRow}>
        <Image
          source={require(
            "../../../../assets/images/Extras/trovia.png"
          )}
          resizeMode="contain"
          style={styles.logo}
        />

        <View style={styles.actions}>
          <Pressable
            onPress={handleSettingsPress}
            accessibilityRole="button"
            accessibilityLabel="Configuración"
            hitSlop={10}
            style={({ pressed }) => [
              styles.iconButton,

              pressed &&
                styles.iconButtonPressed,
            ]}
          >
            <Settings
              size={20}
              color={Theme.colors.text}
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </View>

      {/* TÍTULO */}
      <View style={styles.titleRow}>
        <AppText
          weight="bold"
          style={styles.title}
        >
          Cuenta
        </AppText>
      </View>

      {/* SUBTÍTULO */}
      <AppText
        numberOfLines={1}
        style={styles.subtitle}
      >
        Gestiona tu perfil y preferencias
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",

    marginBottom: 10,

    backgroundColor: "transparent",
  },

  /*
   * MISMA FILA SUPERIOR
   * QUE NOTIFICACIONES
   */
  topRow: {
    width: "100%",

    height: 78,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    marginBottom: -35,

    backgroundColor: "transparent",
  },

  /*
   * LOGO
   */
  logo: {
    width: 100,

    height: 48,

    transform: [
      {
        translateY: -10,
      },
    ],

    backgroundColor: "transparent",
  },

  /*
   * CONFIGURACIÓN
   */
  actions: {
    flexDirection: "row",

    alignItems: "center",

    gap: 0,

    transform: [
      {
        translateY: -10,
      },
    ],
  },

  iconButton: {
    width: 36,

    height: 36,

    justifyContent: "center",

    alignItems: "center",
  },

  iconButtonPressed: {
    opacity: 0.55,
  },

  /*
   * TÍTULO
   */
  titleRow: {
    width: "100%",

    height: 38,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    backgroundColor: "transparent",
  },

  title: {
    flex: 1,

    fontSize: 20,

    lineHeight: 26,

    color: Theme.colors.text,
  },

  /*
   * SUBTÍTULO
   */
  subtitle: {
    marginTop: 0,

    fontSize: 13,

    lineHeight: 18,

    color: Theme.colors.textSecondary,
  },
});