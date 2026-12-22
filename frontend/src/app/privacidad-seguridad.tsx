import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { router } from "expo-router";

import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react-native";

import { useState } from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import { useAuth } from "@/store/AuthContext";

import { securityService } from "@/features/profile/services/security.services";

const SEGURO_IMAGE = require(
  "../../assets/images/Extras/Seguro.png"
);

const PERFIL_BACKGROUND = require(
  "../../assets/images/Extras/Perfil.png"
);

export default function PrivacidadSeguridadScreen() {
  const { user } = useAuth();

  const [
    passwordActual,
    setPasswordActual,
  ] = useState("");

  const [
    passwordNueva,
    setPasswordNueva,
  ] = useState("");

  const [
    confirmarPassword,
    setConfirmarPassword,
  ] = useState("");

  const [
    showActual,
    setShowActual,
  ] = useState(false);

  const [
    showNueva,
    setShowNueva,
  ] = useState(false);

  const [
    showConfirmacion,
    setShowConfirmacion,
  ] = useState(false);

  const [
    changingPassword,
    setChangingPassword,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    success,
    setSuccess,
  ] = useState<string | null>(null);

  const [
    info,
    setInfo,
  ] = useState<string | null>(null);

  const [
    showPasswordForm,
    setShowPasswordForm,
  ] = useState(false);

  const [
    showPrivacyPolicy,
    setShowPrivacyPolicy,
  ] = useState(false);

  const [
    showSecurityInfo,
    setShowSecurityInfo,
  ] = useState(false);

  /*
   * NAVEGACIÓN
   */

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(tabs)/profile");
  }

  function handleEditProfile() {
    router.push("/editar-perfil");
  }

  function handleEmailPress() {
    setInfo(
      "Por ahora, el correo electrónico no se puede modificar desde la aplicación."
    );
  }

  /*
   * CAMBIAR CONTRASEÑA
   */

  async function handleCambiarPassword() {
    if (changingPassword) {
      return;
    }

    setError(null);
    setSuccess(null);
    setInfo(null);

    if (
      !passwordActual ||
      !passwordNueva ||
      !confirmarPassword
    ) {
      setError(
        "Completa todos los campos."
      );
      return;
    }

    if (passwordNueva.length < 8) {
      setError(
        "La nueva contraseña debe tener al menos 8 caracteres."
      );
      return;
    }

    if (
      passwordNueva !==
      confirmarPassword
    ) {
      setError(
        "Las contraseñas nuevas no coinciden."
      );
      return;
    }

    try {
      setChangingPassword(true);

      const response =
        await securityService.cambiarPassword({
          passwordActual,
          passwordNueva,
        });

      setSuccess(
        response.message ||
          "Contraseña actualizada correctamente."
      );

      setPasswordActual("");
      setPasswordNueva("");
      setConfirmarPassword("");

      setShowActual(false);
      setShowNueva(false);
      setShowConfirmacion(false);

      setShowPasswordForm(false);
    } catch (err) {
      console.error(
        "Error cambiando contraseña:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar la contraseña."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  /*
   * INTERFAZ
   */

  return (
    <Screen>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* HEADER */}

        <View style={styles.header}>
          {/* FONDO DEL ENCABEZADO */}

          <Image
            source={PERFIL_BACKGROUND}
            resizeMode="cover"
            style={styles.headerBackground}
          />

          {/* IMAGEN SUPERIOR */}

          <Image
            source={SEGURO_IMAGE}
            resizeMode="contain"
            style={styles.headerImage}
          />

          <Pressable
            onPress={handleGoBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft
              size={23}
              color={Theme.colors.text}
              strokeWidth={2}
            />
          </Pressable>

          <View style={styles.headerText}>
            <AppText
              weight="bold"
              style={styles.title}
            >
              Privacidad y seguridad
            </AppText>

            <AppText style={styles.subtitle}>
              Protege tu cuenta y revisa tus datos
            </AppText>
          </View>
        </View>

        {/* TARJETA INFORMATIVA */}

        <Pressable
          onPress={() =>
            setShowSecurityInfo(
              (current) => !current
            )
          }
          accessibilityRole="button"
          accessibilityLabel="Información de seguridad"
          accessibilityState={{
            expanded: showSecurityInfo,
          }}
          style={({ pressed }) => [
            styles.securityBanner,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.securityIcon}>
            <ShieldCheck
              size={30}
              color="#5837D6"
              strokeWidth={1.8}
            />
          </View>

          <View style={styles.securityContent}>
            <AppText
              weight="bold"
              style={styles.securityTitle}
            >
              Tu información está segura
            </AppText>

            <AppText style={styles.securityDescription}>
              Utilizamos medidas de seguridad
              para proteger tus datos personales.
            </AppText>
          </View>

          <ChevronRight
            size={21}
            color="#7457E1"
            strokeWidth={2.3}
            style={
              showSecurityInfo
                ? styles.rotatedChevron
                : undefined
            }
          />
        </Pressable>

        {showSecurityInfo ? (
          <View style={styles.securityDetails}>
            <AppText style={styles.securityDetailsText}>
              Puedes revisar tus datos personales
              y actualizar tu contraseña desde
              esta pantalla.
            </AppText>
          </View>
        ) : null}

        {/* MENSAJES */}

        {success ? (
          <View style={styles.successCard}>
            <CheckCircle2
              size={18}
              color="#16A34A"
            />

            <AppText style={styles.successText}>
              {success}
            </AppText>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <AppText style={styles.errorText}>
              {error}
            </AppText>
          </View>
        ) : null}

        {info ? (
          <View style={styles.infoCard}>
            <AppText style={styles.infoText}>
              {info}
            </AppText>
          </View>
        ) : null}

        {/* SEGURIDAD */}

        <AppText
          weight="bold"
          style={styles.sectionLabel}
        >
          SEGURIDAD
        </AppText>

        <View style={styles.card}>
          <Pressable
            onPress={() => {
              setError(null);
              setSuccess(null);
              setInfo(null);

              setShowPasswordForm(
                (current) => !current
              );
            }}
            accessibilityRole="button"
            accessibilityLabel="Cambiar contraseña"
            accessibilityState={{
              expanded: showPasswordForm,
            }}
            style={({ pressed }) => [
              styles.menuItem,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.iconContainer}>
              <LockKeyhole
                size={25}
                color="#4931CE"
                strokeWidth={1.9}
              />
            </View>

            <View style={styles.menuContent}>
              <AppText
                weight="bold"
                style={styles.menuTitle}
              >
                Cambiar contraseña
              </AppText>

              <AppText
                style={styles.menuDescription}
              >
                Actualiza la contraseña de tu cuenta
              </AppText>
            </View>

            <View style={styles.chevronCircle}>
              <ChevronRight
                size={21}
                color="#68758B"
                strokeWidth={2.2}
              />
            </View>
          </Pressable>

          {/* FORMULARIO DE CONTRASEÑA */}

          {showPasswordForm ? (
            <View style={styles.passwordForm}>
              <AppText style={styles.inputLabel}>
                Contraseña actual
              </AppText>

              <View style={styles.inputContainer}>
                <TextInput
                  value={passwordActual}
                  onChangeText={setPasswordActual}
                  secureTextEntry={!showActual}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Contraseña actual"
                  placeholderTextColor={
                    Theme.colors.textMuted
                  }
                  style={styles.input}
                />

                <Pressable
                  onPress={() =>
                    setShowActual(
                      (current) => !current
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showActual
                      ? "Ocultar contraseña actual"
                      : "Mostrar contraseña actual"
                  }
                  style={styles.eyeButton}
                >
                  {showActual ? (
                    <EyeOff
                      size={19}
                      color={Theme.colors.textMuted}
                    />
                  ) : (
                    <Eye
                      size={19}
                      color={Theme.colors.textMuted}
                    />
                  )}
                </Pressable>
              </View>

              <AppText style={styles.inputLabel}>
                Nueva contraseña
              </AppText>

              <View style={styles.inputContainer}>
                <TextInput
                  value={passwordNueva}
                  onChangeText={setPasswordNueva}
                  secureTextEntry={!showNueva}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Mínimo 8 caracteres"
                  placeholderTextColor={
                    Theme.colors.textMuted
                  }
                  style={styles.input}
                />

                <Pressable
                  onPress={() =>
                    setShowNueva(
                      (current) => !current
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showNueva
                      ? "Ocultar nueva contraseña"
                      : "Mostrar nueva contraseña"
                  }
                  style={styles.eyeButton}
                >
                  {showNueva ? (
                    <EyeOff
                      size={19}
                      color={Theme.colors.textMuted}
                    />
                  ) : (
                    <Eye
                      size={19}
                      color={Theme.colors.textMuted}
                    />
                  )}
                </Pressable>
              </View>

              <AppText style={styles.inputLabel}>
                Confirmar contraseña
              </AppText>

              <View style={styles.inputContainer}>
                <TextInput
                  value={confirmarPassword}
                  onChangeText={setConfirmarPassword}
                  secureTextEntry={!showConfirmacion}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="Repite la nueva contraseña"
                  placeholderTextColor={
                    Theme.colors.textMuted
                  }
                  style={styles.input}
                />

                <Pressable
                  onPress={() =>
                    setShowConfirmacion(
                      (current) => !current
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmacion
                      ? "Ocultar confirmación"
                      : "Mostrar confirmación"
                  }
                  style={styles.eyeButton}
                >
                  {showConfirmacion ? (
                    <EyeOff
                      size={19}
                      color={Theme.colors.textMuted}
                    />
                  ) : (
                    <Eye
                      size={19}
                      color={Theme.colors.textMuted}
                    />
                  )}
                </Pressable>
              </View>

              <Pressable
                disabled={changingPassword}
                onPress={handleCambiarPassword}
                accessibilityRole="button"
                accessibilityLabel="Guardar nueva contraseña"
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                  changingPassword && styles.disabled,
                ]}
              >
                {changingPassword ? (
                  <ActivityIndicator
                    size="small"
                    color={Theme.colors.white}
                  />
                ) : (
                  <AppText
                    weight="bold"
                    style={styles.primaryButtonText}
                  >
                    Guardar nueva contraseña
                  </AppText>
                )}
              </Pressable>
            </View>
          ) : null}
        </View>

        {/* DATOS PERSONALES */}

        <AppText
          weight="bold"
          style={styles.sectionLabel}
        >
          DATOS PERSONALES
        </AppText>

        <View style={styles.card}>
          {/* NOMBRE */}

          <Pressable
            onPress={handleEditProfile}
            accessibilityRole="button"
            accessibilityLabel="Editar nombre"
            style={({ pressed }) => [
              styles.dataItem,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.dataIcon}>
              <User
                size={23}
                color="#4931CE"
                strokeWidth={1.9}
              />
            </View>

            <View style={styles.dataContent}>
              <AppText style={styles.dataLabel}>
                Nombre
              </AppText>

              <AppText
                weight="bold"
                style={styles.dataValue}
                numberOfLines={1}
              >
                {user?.name || "No disponible"}
              </AppText>
            </View>

            <View style={styles.chevronCircle}>
              <ChevronRight
                size={21}
                color="#68758B"
                strokeWidth={2.2}
              />
            </View>
          </Pressable>

          <View style={styles.divider} />

          {/* CORREO */}

          <Pressable
            onPress={handleEmailPress}
            accessibilityRole="button"
            accessibilityLabel="Información sobre el correo electrónico"
            style={({ pressed }) => [
              styles.dataItem,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.dataIcon}>
              <Mail
                size={23}
                color="#4931CE"
                strokeWidth={1.9}
              />
            </View>

            <View style={styles.dataContent}>
              <AppText style={styles.dataLabel}>
                Correo electrónico
              </AppText>

              <AppText
                weight="bold"
                style={styles.dataValue}
                numberOfLines={1}
              >
                {user?.email || "No disponible"}
              </AppText>
            </View>

            <View style={styles.chevronCircle}>
              <ChevronRight
                size={21}
                color="#68758B"
                strokeWidth={2.2}
              />
            </View>
          </Pressable>

          <View style={styles.divider} />

          {/* TELÉFONO */}

          <Pressable
            onPress={handleEditProfile}
            accessibilityRole="button"
            accessibilityLabel="Editar teléfono"
            style={({ pressed }) => [
              styles.dataItem,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.dataIcon}>
              <Phone
                size={23}
                color="#4931CE"
                strokeWidth={1.9}
              />
            </View>

            <View style={styles.dataContent}>
              <AppText style={styles.dataLabel}>
                Teléfono
              </AppText>

              <AppText
                weight="bold"
                style={styles.dataValue}
                numberOfLines={1}
              >
                {user?.telefono || "No registrado"}
              </AppText>
            </View>

            <View style={styles.chevronCircle}>
              <ChevronRight
                size={21}
                color="#68758B"
                strokeWidth={2.2}
              />
            </View>
          </Pressable>
        </View>

        {/* PRIVACIDAD */}

        <AppText
          weight="bold"
          style={styles.sectionLabel}
        >
          PRIVACIDAD
        </AppText>

        <View style={styles.card}>
          <Pressable
            onPress={() =>
              setShowPrivacyPolicy(
                (current) => !current
              )
            }
            accessibilityRole="button"
            accessibilityLabel="Política de privacidad"
            accessibilityState={{
              expanded: showPrivacyPolicy,
            }}
            style={({ pressed }) => [
              styles.menuItem,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.iconContainer}>
              <FileText
                size={25}
                color="#4931CE"
                strokeWidth={1.9}
              />
            </View>

            <View style={styles.menuContent}>
              <AppText
                weight="bold"
                style={styles.menuTitle}
              >
                Política de privacidad
              </AppText>

              <AppText
                style={styles.menuDescription}
              >
                Consulta cómo Trovia utiliza tus datos
              </AppText>
            </View>

            <View style={styles.chevronCircle}>
              <ChevronRight
                size={21}
                color="#68758B"
                strokeWidth={2.2}
              />
            </View>
          </Pressable>

          {showPrivacyPolicy ? (
            <View style={styles.policyContainer}>
              <View style={styles.policyHeader}>
                <ShieldCheck
                  size={19}
                  color={Theme.colors.primary}
                />

                <AppText
                  weight="bold"
                  style={styles.policyTitle}
                >
                  Tus datos en Trovia
                </AppText>
              </View>

              <AppText style={styles.policyText}>
                Trovia utiliza los datos de tu
                cuenta para identificarte,
                gestionar tus pedidos, guardar tus
                preferencias y permitir el
                funcionamiento de las funciones
                que utilizas dentro de la
                aplicación.
              </AppText>

              <AppText style={styles.policyText}>
                Las direcciones se utilizan para
                gestionar entregas. Los métodos
                de pago almacenados por Trovia no
                deben contener números completos
                de tarjeta ni códigos CVV.
              </AppText>

              <AppText style={styles.policyText}>
                Los datos relacionados con pedidos
                pueden conservarse cuando sean
                necesarios para mantener el
                historial transaccional de la
                plataforma.
              </AppText>
            </View>
          ) : null}
        </View>

        {/* BANNER INFERIOR */}

        <View style={styles.bottomBanner}>
          <View style={styles.bottomDecoration} />

          <View style={styles.bottomContent}>
            <AppText
              weight="bold"
              style={styles.bottomTitle}
            >
              Tu privacidad es importante
            </AppText>

            <AppText style={styles.bottomDescription}>
              En Trovia cuidamos tu información
              para brindarte una mejor experiencia.
            </AppText>
          </View>

          {/* IMAGEN INFERIOR */}

          <Image
            source={SEGURO_IMAGE}
            resizeMode="contain"
            style={styles.bottomImage}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    marginHorizontal: -4,
  },

  container: {
    paddingHorizontal: 0,
    paddingTop: 16,
    paddingBottom: 45,
  },

  /*
   * HEADER
   */

  header: {
    width: "100%",
    minHeight: 163,
    borderRadius: 8,
    position: "relative",
    overflow: "hidden",

    marginBottom: 18,
  },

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
   * IMAGEN SUPERIOR
   */

  headerImage: {
    position: "absolute",

    width: 90,
    height: 90,

    right: -2,
    top: 25,
  },

  backButton: {
    width: 48,
    height: 48,

    borderRadius: 24,

    backgroundColor: "#F0ECFF",

    justifyContent: "center",
    alignItems: "center",
  },

  headerText: {
    marginTop: 22,
    marginLeft: 8,
    zIndex: 1,
  },

  title: {
    fontSize: 26,
    lineHeight: 34,

    color: Theme.colors.text,
  },

  subtitle: {
    marginTop: 5,

    fontSize: 14,
    lineHeight: 20,

    color: Theme.colors.textSecondary,
  },

  /*
   * BANNER SUPERIOR
   */

  securityBanner: {
    minHeight: 91,

    borderWidth: 1,
    borderColor: "#E9E2FF",

    borderRadius: 20,

    backgroundColor: "#F8F6FF",

    paddingHorizontal: 13,
    paddingVertical: 14,

    flexDirection: "row",
    alignItems: "center",

    gap: 12,

    marginBottom: 12,
  },

  securityIcon: {
    width: 52,
    height: 52,

    borderRadius: 16,

    backgroundColor: "#EBE5FF",

    justifyContent: "center",
    alignItems: "center",
  },

  securityContent: {
    flex: 1,
  },

  securityTitle: {
    fontSize: 15,
    lineHeight: 21,

    color: "#4931CE",
  },

  securityDescription: {
    marginTop: 3,

    fontSize: 12,
    lineHeight: 18,

    color: Theme.colors.textSecondary,
  },

  rotatedChevron: {
    transform: [
      {
        rotate: "90deg",
      },
    ],
  },

  securityDetails: {
    padding: 14,

    borderRadius: 14,

    backgroundColor: "#F8F6FF",

    marginBottom: 12,
  },

  securityDetailsText: {
    fontSize: 12,
    lineHeight: 19,

    color: Theme.colors.textSecondary,
  },

  /*
   * SECCIONES
   */

  sectionLabel: {
    marginTop: 27,
    marginBottom: 13,

    fontSize: 13,
    lineHeight: 19,

    fontWeight: "700",
    letterSpacing: 1.3,

    color: "#69758B",
  },

  card: {
    width: "100%",

    borderRadius: 21,

    borderWidth: 1,
    borderColor: "#E8E5F0",

    backgroundColor: Theme.colors.white,

    overflow: "hidden",

    shadowColor: "#7665AC",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,

    elevation: 1,
  },

  /*
   * FILAS
   */

  menuItem: {
    minHeight: 85,

    paddingHorizontal: 14,
    paddingVertical: 14,

    flexDirection: "row",
    alignItems: "center",

    gap: 13,
  },

  iconContainer: {
    width: 48,
    height: 48,

    borderRadius: 15,

    backgroundColor: "#EEE9FF",

    justifyContent: "center",
    alignItems: "center",
  },

  menuContent: {
    flex: 1,
    minWidth: 0,
  },

  menuTitle: {
    fontSize: 15,
    lineHeight: 21,

    color: Theme.colors.text,
  },

  menuDescription: {
    marginTop: 4,

    fontSize: 12,
    lineHeight: 18,

    color: Theme.colors.textSecondary,
  },

  chevronCircle: {
    width: 32,
    height: 32,

    borderRadius: 16,

    backgroundColor: "#F3F0FF",

    justifyContent: "center",
    alignItems: "center",
  },

  /*
   * DATOS PERSONALES
   */

  dataItem: {
    minHeight: 83,

    paddingHorizontal: 14,
    paddingVertical: 12,

    flexDirection: "row",
    alignItems: "center",

    gap: 13,
  },

  dataIcon: {
    width: 48,
    height: 48,

    borderRadius: 15,

    backgroundColor: "#EEE9FF",

    justifyContent: "center",
    alignItems: "center",
  },

  dataContent: {
    flex: 1,
    minWidth: 0,
  },

  dataLabel: {
    fontSize: 12,
    lineHeight: 17,

    color: Theme.colors.textSecondary,
  },

  dataValue: {
    marginTop: 3,

    fontSize: 14,
    lineHeight: 21,

    color: Theme.colors.text,
  },

  divider: {
    height: 1,

    marginLeft: 75,

    backgroundColor: "#EEEBF5",
  },

  /*
   * FORMULARIO
   */

  passwordForm: {
    padding: 16,

    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
  },

  inputLabel: {
    marginBottom: 7,

    fontSize: 12,
    fontWeight: "600",

    color: Theme.colors.text,
  },

  inputContainer: {
    minHeight: 50,

    marginBottom: 16,

    borderRadius: 14,

    borderWidth: 1,
    borderColor: Theme.colors.border,

    backgroundColor: Theme.colors.white,

    flexDirection: "row",
    alignItems: "center",
  },

  input: {
    flex: 1,

    minHeight: 48,

    paddingHorizontal: 13,

    fontSize: 14,

    color: Theme.colors.text,
  },

  eyeButton: {
    width: 46,
    height: 48,

    justifyContent: "center",
    alignItems: "center",
  },

  primaryButton: {
    minHeight: 50,

    marginTop: 4,

    borderRadius: 14,

    backgroundColor: Theme.colors.primary,

    justifyContent: "center",
    alignItems: "center",
  },

  primaryButtonText: {
    fontSize: 13,
    color: Theme.colors.white,
  },

  /*
   * POLÍTICA DE PRIVACIDAD
   */

  policyContainer: {
    padding: 16,

    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
  },

  policyHeader: {
    flexDirection: "row",
    alignItems: "center",

    gap: 8,

    marginBottom: 12,
  },

  policyTitle: {
    fontSize: 14,
    color: Theme.colors.text,
  },

  policyText: {
    marginBottom: 12,

    fontSize: 12,
    lineHeight: 19,

    color: Theme.colors.textSecondary,
  },

  /*
   * BANNER INFERIOR
   */

  bottomBanner: {
    minHeight: 118,

    marginTop: 24,

    borderRadius: 22,

    backgroundColor: "#F0EBFF",

    paddingHorizontal: 17,
    paddingVertical: 18,

    flexDirection: "row",
    alignItems: "center",

    overflow: "hidden",
  },

  bottomDecoration: {
    position: "absolute",

    width: 148,
    height: 148,

    borderRadius: 74,

    right: -55,
    bottom: -65,

    backgroundColor: "#E3D9FF",
  },

  bottomContent: {
    flex: 1,

    paddingRight: 9,
    zIndex: 1,
  },

  bottomTitle: {
    fontSize: 15,
    lineHeight: 22,

    color: Theme.colors.text,
  },

  bottomDescription: {
    marginTop: 5,

    fontSize: 12,
    lineHeight: 19,

    color: Theme.colors.textSecondary,
  },

  /*
   * IMAGEN INFERIOR
   */

  bottomImage: {
    width: 80,
    height: 80,

    marginRight: -8,
  },

  /*
   * MENSAJES
   */

  successCard: {
    marginTop: 8,
    marginBottom: 12,

    padding: 13,

    borderRadius: 14,

    backgroundColor: "#F0FDF4",

    flexDirection: "row",
    alignItems: "center",

    gap: 8,
  },

  successText: {
    flex: 1,

    fontSize: 12,
    lineHeight: 18,

    color: "#15803D",
  },

  errorCard: {
    marginTop: 8,
    marginBottom: 12,

    padding: 13,

    borderRadius: 14,

    backgroundColor: "#FEF2F2",
  },

  errorText: {
    fontSize: 12,
    lineHeight: 18,

    color: "#B91C1C",
  },

  infoCard: {
    marginTop: 8,
    marginBottom: 12,

    padding: 13,

    borderRadius: 14,

    backgroundColor: "#F3F0FF",
  },

  infoText: {
    fontSize: 12,
    lineHeight: 18,

    color: "#4931CE",
  },

  pressed: {
    opacity: 0.7,
  },

  disabled: {
    opacity: 0.5,
  },
});