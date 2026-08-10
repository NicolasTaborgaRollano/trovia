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
  User,
} from "lucide-react-native";

import { AuthFooter } from "@/auth/components/AuthFooter";
import { AuthHeader } from "@/auth/components/AuthHeader";
import { PasswordStrengthIndicator } from "@/auth/components/PasswordStrength";

import {
  getPasswordStrength,
  isStrongPassword,
  isValidEmail,
  passwordsMatch,
} from "@/auth/validation";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Screen } from "@/components/Screen";
import { Theme } from "@/theme";
import { useAuth } from "@/store/AuthContext";

export default function RegisterScreen() {
  const { register, loading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [hidePassword, setHidePassword] =
    useState(true);

  const [hideConfirmPassword, setHideConfirmPassword] =
    useState(true);

  const emailValid =
    email.length === 0 || isValidEmail(email);

  const passwordValid =
    password.length === 0 || isStrongPassword(password);

  const passwordsEqual =
    confirmPassword.length === 0 ||
    passwordsMatch(password, confirmPassword);

  const passwordStrength =
    getPasswordStrength(password);

  const isValid =
    name.trim().length > 0 &&
    isValidEmail(email) &&
    isStrongPassword(password) &&
    passwordsMatch(password, confirmPassword);

  async function handleRegister() {
    if (!isValid) return;

    const success = await register({
      name,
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
            title="Crear cuenta"
            subtitle="Únete a Trovia y comienza a descubrir comercios, ofertas y experiencias."
          />

          <View style={styles.form}>
            <Input
              label="Nombre"
              placeholder="Tu nombre"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              leftIcon={
                <User
                  size={20}
                  color={
                    Theme.colors.textSecondary
                  }
                />
              }
            />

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
                !emailValid && email.length > 0
                  ? "Correo electrónico inválido."
                  : undefined
              }
              leftIcon={
                <Mail
                  size={20}
                  color={
                    Theme.colors.textSecondary
                  }
                />
              }
            />

            <Input
              label="Contraseña"
              placeholder="••••••••"
              secureTextEntry={hidePassword}
              autoCapitalize="none"
              autoComplete="password-new"
              textContentType="newPassword"
              value={password}
              onChangeText={setPassword}
              error={
                !passwordValid &&
                password.length > 0
                  ? "Debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."
                  : undefined
              }
              leftIcon={
                <Lock
                  size={20}
                  color={
                    Theme.colors.textSecondary
                  }
                />
              }
              rightIcon={
                hidePassword ? (
                  <Eye
                    size={15}
                    color={
                      Theme.colors
                        .textSecondary
                    }
                  />
                ) : (
                  <EyeOff
                    size={15}
                    color={
                      Theme.colors
                        .textSecondary
                    }
                  />
                )
              }
              onRightIconPress={() =>
                setHidePassword(
                  !hidePassword
                )
              }
            />

            <PasswordStrengthIndicator
              strength={passwordStrength}
            />

            <Input
              label="Confirmar contraseña"
              placeholder="••••••••"
              secureTextEntry={
                hideConfirmPassword
              }
              autoCapitalize="none"
              autoComplete="password-new"
              textContentType="newPassword"
              value={confirmPassword}
              onChangeText={
                setConfirmPassword
              }
              error={
                !passwordsEqual &&
                confirmPassword.length > 0
                  ? "Las contraseñas no coinciden."
                  : undefined
              }
              leftIcon={
                <Lock
                  size={20}
                  color={
                    Theme.colors.textSecondary
                  }
                />
              }
              rightIcon={
                hideConfirmPassword ? (
                  <Eye
                    size={20}
                    color={
                      Theme.colors
                        .textSecondary
                    }
                  />
                ) : (
                  <EyeOff
                    size={20}
                    color={
                      Theme.colors
                        .textSecondary
                    }
                  />
                )
              }
              onRightIconPress={() =>
                setHideConfirmPassword(
                  !hideConfirmPassword
                )
              }
            />

            <Button
              title={
                loading
                  ? "Creando cuenta..."
                  : "Crear cuenta"
              }
              onPress={handleRegister}
              disabled={!isValid || loading}
            />
          </View>

          <AuthFooter
            text="¿Ya tienes una cuenta?"
            actionText="Inicia sesión"
            onPress={() =>
              router.push("/(auth)/login")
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
    paddingVertical:
      Theme.spacing.xl,
  },

  form: {
    marginTop: Theme.spacing.lg,
  },
});