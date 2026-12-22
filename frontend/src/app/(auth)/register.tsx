import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import { useState } from "react";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react-native";

import { PasswordStrengthIndicator } from "@/auth/components/PasswordStrength";

import {
  getPasswordStrength,
  isStrongPassword,
  isValidEmail,
  passwordsMatch,
} from "@/auth/validation";

import { AppText } from "@/components/Text";
import { Input } from "@/components/Input";
import { Theme } from "@/theme";
import { useAuth } from "@/store/AuthContext";

export default function RegisterScreen() {
  const {
    register,
    loading,
  } = useAuth();

  const { height } =
    useWindowDimensions();

  const [
    name,
    setName,
  ] = useState("");

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [
    hidePassword,
    setHidePassword,
  ] = useState(true);

  const [
    hideConfirmPassword,
    setHideConfirmPassword,
  ] = useState(true);

  const emailValid =
    email.length === 0 ||
    isValidEmail(email);

  const passwordValid =
    password.length === 0 ||
    isStrongPassword(password);

  const passwordsEqual =
    confirmPassword.length === 0 ||
    passwordsMatch(
      password,
      confirmPassword
    );

  const passwordStrength =
    getPasswordStrength(
      password
    );

  const isValid =
    name.trim().length > 0 &&
    isValidEmail(email) &&
    isStrongPassword(password) &&
    passwordsMatch(
      password,
      confirmPassword
    );

  /*
   * Mantengo exactamente
   * el tamaño actual del mapa.
   */
  const mapHeight = Math.min(
    Math.max(
      height * 0.44,
      390
    ),
    430
  );

  async function handleRegister() {
    if (
      !isValid ||
      loading
    ) {
      return;
    }

    const success =
      await register({
        name,
        email,
        password,
      });

    if (success) {
      router.replace(
        "/(tabs)/home"
      );
    }
  }

  return (
    <View style={styles.screen}>
      {/* Círculo izquierdo */}
      <View
        style={
          styles.topLeftCircle
        }
      />

      {/* Círculo derecho */}
      <View
        style={
          styles.topRightCircle
        }
      >
        <View
          style={
            styles.topRightCircleInner
          }
        />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={
            false
          }
          contentContainerStyle={
            styles.scrollContent
          }
        >
          <View
            style={
              styles.contentWrapper
            }
          >
            {/* Header */}
            <View
              style={
                styles.header
              }
            >
              <Image
                source={require(
                  "../../../assets/images/Extras/trovia.png"
                )}
                style={
                  styles.logo
                }
                resizeMode="contain"
              />

              <AppText
                variant="h1"
                weight="bold"
                style={
                  styles.title
                }
              >
                Crear cuenta
              </AppText>
            </View>

            {/* Formulario */}
            <View style={styles.form}>
              <Input
                label="Nombre"
                placeholder="Tu nombre"
                value={name}
                onChangeText={
                  setName
                }
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                leftIcon={
                  <User
                    size={19}
                    color={
                      Theme.colors
                        .textSecondary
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
                onChangeText={
                  setEmail
                }
                error={
                  !emailValid &&
                  email.length > 0
                    ? "Correo electrónico inválido."
                    : undefined
                }
                leftIcon={
                  <Mail
                    size={19}
                    color={
                      Theme.colors
                        .textSecondary
                    }
                  />
                }
              />

              <Input
                label="Contraseña"
                placeholder="••••••••"
                secureTextEntry={
                  hidePassword
                }
                autoCapitalize="none"
                autoComplete="password-new"
                textContentType="newPassword"
                value={password}
                onChangeText={
                  setPassword
                }
                error={
                  !passwordValid &&
                  password.length > 0
                    ? "Debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."
                    : undefined
                }
                leftIcon={
                  <Lock
                    size={19}
                    color={
                      Theme.colors
                        .textSecondary
                    }
                  />
                }
                rightIcon={
                  hidePassword ? (
                    <Eye
                      size={17}
                      color={
                        Theme.colors
                          .textSecondary
                      }
                    />
                  ) : (
                    <EyeOff
                      size={17}
                      color={
                        Theme.colors
                          .textSecondary
                      }
                    />
                  )
                }
                onRightIconPress={() =>
                  setHidePassword(
                    (current) =>
                      !current
                  )
                }
              />

              <View
                style={
                  styles.strengthWrapper
                }
              >
                <PasswordStrengthIndicator
                  strength={
                    passwordStrength
                  }
                />
              </View>

              <View
                style={
                  styles.confirmPassword
                }
              >
                <Input
                  label="Confirmar contraseña"
                  placeholder="••••••••"
                  secureTextEntry={
                    hideConfirmPassword
                  }
                  autoCapitalize="none"
                  autoComplete="password-new"
                  textContentType="newPassword"
                  value={
                    confirmPassword
                  }
                  onChangeText={
                    setConfirmPassword
                  }
                  error={
                    !passwordsEqual &&
                    confirmPassword.length >
                      0
                      ? "Las contraseñas no coinciden."
                      : undefined
                  }
                  leftIcon={
                    <Lock
                      size={19}
                      color={
                        Theme.colors
                          .textSecondary
                      }
                    />
                  }
                  rightIcon={
                    hideConfirmPassword ? (
                      <Eye
                        size={17}
                        color={
                          Theme.colors
                            .textSecondary
                        }
                      />
                    ) : (
                      <EyeOff
                        size={17}
                        color={
                          Theme.colors
                            .textSecondary
                        }
                      />
                    )
                  }
                  onRightIconPress={() =>
                    setHideConfirmPassword(
                      (current) =>
                        !current
                    )
                  }
                />
              </View>

              {/* Botón */}
              <Pressable
                disabled={
                  !isValid ||
                  loading
                }
                onPress={
                  handleRegister
                }
                style={({
                  pressed,
                }) => [
                  styles.registerButton,

                  pressed &&
                    isValid &&
                    !loading &&
                    styles.buttonPressed,

                  (!isValid ||
                    loading) &&
                    styles.buttonDisabled,
                ]}
              >
                {loading ? (
                  <ActivityIndicator
                    size="small"
                    color={
                      Theme.colors.white
                    }
                  />
                ) : (
                  <AppText
                    variant="body"
                    weight="bold"
                    style={
                      styles.registerButtonText
                    }
                  >
                    Crear cuenta
                  </AppText>
                )}
              </Pressable>
            </View>

            {/* Footer */}
            <View
              style={
                styles.footer
              }
            >
              <AppText
                style={
                  styles.footerText
                }
              >
                ¿Ya tienes una cuenta?
              </AppText>

              <Pressable
                onPress={() =>
                  router.push(
                    "/(auth)/login"
                  )
                }
              >
                <AppText
                  weight="medium"
                  style={
                    styles.footerAction
                  }
                >
                  Inicia sesión
                </AppText>
              </Pressable>
            </View>
          </View>

          {/* Mapa */}
          <View
            style={[
              styles.mapArea,
              {
                height:
                  mapHeight,
              },
            ]}
          >
            <Image
              source={require(
                "../../../assets/images/Extras/mapa.png"
              )}
              style={
                styles.mapImage
              }
              resizeMode="cover"
            />

            {/* Mismo desvanecido que Welcome/Login */}
            <LinearGradient
              pointerEvents="none"
              colors={[
                "rgba(255,255,255,1)",
                "rgba(255,255,255,0.96)",
                "rgba(255,255,255,0.82)",
                "rgba(255,255,255,0.55)",
                "rgba(255,255,255,0.28)",
                "rgba(255,255,255,0)",
              ]}
              locations={[
                0,
                0.15,
                0.32,
                0.52,
                0.72,
                1,
              ]}
              style={
                styles.mapFade
              }
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles =
  StyleSheet.create({
    /*
     * PANTALLA
     */
    screen: {
      flex: 1,

      width: "100%",

      backgroundColor:
        Theme.colors.white,

      overflow: "hidden",
    },

    keyboardView: {
      flex: 1,

      zIndex: 10,
    },

    scrollContent: {
      flexGrow: 1,

      width: "100%",
    },

    /*
     * CONTENIDO
     */
    contentWrapper: {
      width: "100%",

      maxWidth: 520,

      alignSelf: "center",

      paddingHorizontal: 22,

      paddingTop: 120,

      paddingBottom: 0,
    },

    /*
     * DECORACIONES
     */
    topLeftCircle: {
      position: "absolute",

      top: 20,
      left: -58,

      width: 118,
      height: 118,

      borderRadius: 59,

      backgroundColor:
        Theme.colors.catback,

      opacity: 0.72,

      zIndex: 1,
    },

    topRightCircle: {
      position: "absolute",

      top: 30,
      right: -105,

      width: 205,
      height: 205,

      borderRadius: 103,

      backgroundColor:
        Theme.colors.catback,

      opacity: 0.72,

      justifyContent:
        "center",

      alignItems:
        "center",

      zIndex: 1,
    },

    topRightCircleInner: {
      width: 132,
      height: 132,

      borderRadius: 66,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * HEADER
     */
    header: {
      width: "100%",

      alignItems:
        "center",

      marginBottom: 0,
    },

    logo: {
      width: 90,
      height: 40,

      marginBottom: -10,
    },

    title: {
      fontSize: 20,

      lineHeight: 29,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    /*
     * FORMULARIO
     */
    form: {
      width: "100%",
    },

    strengthWrapper: {
      marginTop: 12,
      marginBottom: 0,
    },

    confirmPassword: {
      marginTop: -20,
    },

    /*
     * BOTÓN
     */
    registerButton: {
      width: "100%",

      minHeight: 52,

      marginTop: 2,

      borderRadius: 15,

      backgroundColor:
        Theme.colors.primary,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    registerButtonText: {
      fontSize: 15,

      color:
        Theme.colors.white,
    },

    /*
     * Mismo color que Welcome/Login
     * incluso deshabilitado.
     */
    buttonDisabled: {
      opacity: 1,
    },

    buttonPressed: {
      opacity: 0.76,

      transform: [
        {
          scale: 0.99,
        },
      ],
    },

    /*
     * FOOTER
     */
    footer: {
      marginTop: 3,

      flexDirection:
        "row",

      justifyContent:
        "center",

      alignItems:
        "center",

      gap: 4,
    },

    footerText: {
      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    footerAction: {
      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.primary,
    },

    /*
     * MAPA
     */
    mapArea: {
      width: "100%",

      marginTop: 1,

      flexShrink: 0,

      overflow:
        "hidden",

      backgroundColor:
        Theme.colors.white,
    },

    mapImage: {
      width: "100%",
      height: "100%",

      opacity: 1,
    },

    /*
     * MISMO DESVANECIDO
     */
    mapFade: {
      position: "absolute",

      top: 0,
      left: 0,
      right: 0,

      height: 120,
    },
  });