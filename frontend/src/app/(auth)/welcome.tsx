import { Image, StyleSheet, View } from "react-native";
import { router } from "expo-router";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text";
import { Button } from "@/components/Button";
import { Theme } from "@/theme";

export default function WelcomeScreen() {
  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.content}>
          <Image
            source={require("../../../assets/images/trovia.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <AppText
            variant="h1"
            weight="bold"
            style={styles.title}
          >
            Bienvenido a Trovia
          </AppText>

          <AppText
            variant="body"
            style={styles.subtitle}
          >
            Encuentra comercios, ofertas y experiencias cerca de ti.
          </AppText>
        </View>

        <View style={styles.buttons}>
          <Button
            title="Iniciar sesión"
            onPress={() => router.push("/(auth)/login")}
          />

          <Button
            title="Registrarse"
            variant="outline"
            onPress={() => router.push("/(auth)/register")}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Theme.spacing.lg,
  },

  content: {
    alignItems: "center",
    marginBottom: Theme.spacing.xxxl,
  },

  logo: {
    width: 260,
    height: 260,
    marginBottom: Theme.spacing.xl,
  },

  title: {
    textAlign: "center",
  },

  subtitle: {
    marginTop: Theme.spacing.md,
    textAlign: "center",
    color: Theme.colors.textSecondary,
    maxWidth: 320,
  },

  buttons: {
    width: "100%",
    maxWidth: 380,
    gap: Theme.spacing.md,
  },
});