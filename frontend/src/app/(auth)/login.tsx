import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react-native";

import { AuthFooter } from "@/auth/components/AuthFooter";
import { AuthHeader } from "@/auth/components/AuthHeader";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Screen } from "@/components/Screen";
import { Theme } from "@/theme";
import { isValidEmail } from "@/auth/validation";
import { useAuth } from "@/store/AuthContext";

export default function LoginScreen() {
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [hidePassword, setHidePassword] = useState(true);

  const emailValid =
    email.length === 0 || isValidEmail(email);

  const passwordValid =
    password.length > 0;

  const isValid =
    isValidEmail(email) &&
    password.length > 0;

  async function handleLogin() {
    if (!isValid) return;

    const success = await login({
      email,
      password,
    });

    if (success) {
      router.replace("/(tabs)/home");
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader
            title="Iniciar sesión"
            subtitle="Accede a tu cuenta para descubrir comercios, ofertas y experiencias cerca de ti."
          />

          <View style={styles.form}>
            <Input
              label="Correo electrónico"
              placeholder="ejemplo@gmail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              value={email}
              onChangeText={setEmail}
              error={
                !emailValid &&
                email.length > 0
                  ? "Correo electrónico inválido."
                  : undefined
              }
              leftIcon={
                <Mail
                  size={20}
                  color={Theme.colors.textSecondary}
                />
              }
            />

            <Input
              label="Contraseña"
              placeholder="••••••••"
              secureTextEntry={hidePassword}
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              value={password}
              onChangeText={setPassword}
              error={
                !passwordValid &&
                password.length === 0
                  ? "Ingresa tu contraseña."
                  : undefined
              }
              leftIcon={
                <Lock
                  size={20}
                  color={Theme.colors.textSecondary}
                />
              }
              rightIcon={
                hidePassword ? (
                  <Eye
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                ) : (
                  <EyeOff
                    size={20}
                    color={Theme.colors.textSecondary}
                  />
                )
              }
              onRightIconPress={() =>
                setHidePassword(!hidePassword)
              }
            />

            <Button
              title={
                loading
                  ? "Iniciando sesión..."
                  : "Iniciar sesión"
              }
              onPress={handleLogin}
              disabled={!isValid || loading}
            />
          </View>

          <AuthFooter
            text="¿No tienes una cuenta?"
            actionText="Regístrate"
            onPress={() =>
              router.push("/(auth)/register")
            }
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: Theme.spacing.xl,
  },

  form: {
    marginTop: Theme.spacing.lg,
  },
});