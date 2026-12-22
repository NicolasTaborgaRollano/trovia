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
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  User,
} from "lucide-react-native";

import { useEffect, useState } from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";
import { useAuth } from "@/store/AuthContext";

// La ilustración pertenece al encabezado, NO al fondo del formulario.
const EDITAR_ILLUSTRATION = require(
  "../../assets/images/Extras/Editar.png"
);

export default function EditarPerfilScreen() {
  const { user, actualizarPerfil } = useAuth();

  const [name, setName] = useState("");
  const [telefono, setTelefono] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    setName(user.name ?? "");
    setTelefono(user.telefono ?? "");
  }, [user]);

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(tabs)/profile");
  }

  async function handleSave() {
    if (saving) {
      return;
    }

    setError(null);
    setSuccess(null);

    const cleanName = name.trim();
    const cleanTelefono = telefono.trim();

    if (!cleanName) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (cleanName.length < 2) {
      setError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    if (cleanTelefono && cleanTelefono.length < 6) {
      setError("El teléfono no es válido.");
      return;
    }

    try {
      setSaving(true);

      const updated = await actualizarPerfil({
        name: cleanName,
        telefono: cleanTelefono || null,
      });

      if (!updated) {
        setError("No se pudo actualizar el perfil.");
        return;
      }

      setSuccess("Perfil actualizado correctamente.");
    } catch (err) {
      console.error("Error guardando perfil:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el perfil."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.screen}>
        {/* Formas suaves del fondo de la pantalla. */}
        <View pointerEvents="none" style={styles.topDecoration} />
        <View pointerEvents="none" style={styles.topDecorationInner} />
        <View pointerEvents="none" style={styles.bottomDecoration} />
        <View pointerEvents="none" style={styles.bottomDecorationInner} />

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.container}
        >
          {/* ENCABEZADO: flecha arriba, título debajo e imagen a la derecha. */}
          <View style={styles.header}>
            <Pressable
              onPress={handleGoBack}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              hitSlop={10}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft
                size={25}
                color={Theme.colors.primary}
                strokeWidth={2.3}
              />
            </Pressable>

            <View pointerEvents="none" style={styles.illustrationArea}>
              <Image
                source={EDITAR_ILLUSTRATION}
                resizeMode="contain"
                style={styles.illustration}
              />
            </View>

            <View style={styles.headerContent}>
              <AppText weight="bold" style={styles.title}>
                Editar perfil
              </AppText>

              <AppText style={styles.subtitle}>
                Actualiza tus datos personales
              </AppText>
            </View>
          </View>

          {success ? (
            <View style={styles.successCard}>
              <CheckCircle2 size={18} color="#16A34A" />
              <AppText style={styles.successText}>{success}</AppText>
            </View>
          ) : null}

          {error ? (
            <View style={styles.errorCard}>
              <AppText style={styles.errorText}>{error}</AppText>
            </View>
          ) : null}

          {/* FORMULARIO BLANCO. La imagen no está dentro de esta tarjeta. */}
          <View style={styles.card}>
            {/* NOMBRE */}
            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
                <User
                  size={22}
                  color={Theme.colors.primary}
                  strokeWidth={2}
                />
              </View>

              <View style={styles.fieldBody}>
                <AppText weight="bold" style={styles.label}>
                  Nombre
                </AppText>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Tu nombre"
                  placeholderTextColor={Theme.colors.textMuted}
                  autoCapitalize="words"
                  style={styles.input}
                />
              </View>
            </View>

            {/* TELÉFONO */}
            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
                <Phone
                  size={22}
                  color={Theme.colors.primary}
                  strokeWidth={2}
                />
              </View>

              <View style={styles.fieldBody}>
                <AppText weight="bold" style={styles.label}>
                  Teléfono
                </AppText>
                <TextInput
                  value={telefono}
                  onChangeText={setTelefono}
                  placeholder="Tu teléfono"
                  placeholderTextColor={Theme.colors.textMuted}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
                <AppText style={styles.helper}>
                  Puedes dejarlo vacío si no deseas registrar un teléfono.
                </AppText>
              </View>
            </View>

            {/* CORREO ELECTRÓNICO: solo lectura. */}
            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
                <Mail
                  size={22}
                  color={Theme.colors.primary}
                  strokeWidth={2}
                />
              </View>

              <View style={styles.fieldBody}>
                <AppText weight="bold" style={styles.label}>
                  Correo electrónico
                </AppText>
                <View style={styles.readOnlyInput}>
                  <AppText numberOfLines={1} style={styles.readOnlyText}>
                    {user?.email ?? "No disponible"}
                  </AppText>
                </View>
                <AppText style={styles.helper}>
                  El cambio de correo requerirá verificación y todavía no está habilitado.
                </AppText>
              </View>
            </View>
          </View>

          {/* GUARDAR */}
          <Pressable
            disabled={saving}
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel="Guardar cambios"
            style={({ pressed }) => [
              styles.saveButton,
              pressed && !saving && styles.pressed,
              saving && styles.disabled,
            ]}
          >
            <View pointerEvents="none" style={styles.buttonDecorationLeft} />
            <View pointerEvents="none" style={styles.buttonDecorationRight} />

            {saving ? (
              <ActivityIndicator size="small" color={Theme.colors.white} />
            ) : (
              <>
                <AppText weight="bold" style={styles.saveButtonText}>
                  Guardar cambios
                </AppText>
                <ArrowRight
                  size={22}
                  color={Theme.colors.white}
                  strokeWidth={2}
                  style={styles.saveArrow}
                />
              </>
            )}
          </Pressable>
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FBFAFF",
    position: "relative",
    overflow: "hidden",
  },

  // Adornos solo fuera de la tarjeta, como en la referencia.
  topDecoration: {
    position: "absolute",
    width: 350,
    height: 350,
    borderRadius: 175,
    right: -195,
    top: -204,
    backgroundColor: "#F2EEFF",
  },
  topDecorationInner: {
    position: "absolute",
    width: 245,
    height: 245,
    borderRadius: 123,
    right: -170,
    top: -126,
    backgroundColor: "#F5F2FF",
  },
  bottomDecoration: {
    position: "absolute",
    width: 470,
    height: 470,
    borderRadius: 235,
    left: -260,
    bottom: -320,
    backgroundColor: "#F0EBFF",
  },
  bottomDecorationInner: {
    position: "absolute",
    width: 325,
    height: 325,
    borderRadius: 163,
    left: -176,
    bottom: -241,
    backgroundColor: "#F5F1FF",
  },

  scrollView: {
    flex: 1,
    backgroundColor: "transparent",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 2,
    paddingTop: 30,
    paddingBottom: 48,
  },

  header: {
    position: "relative",
    minHeight: 144,
    marginBottom: 32,
    zIndex: 1,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F0ECFF",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  illustrationArea: {
    position: "absolute",
    width: 150,
    height: 150,
    right: -3,
    top: 12,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 0,
  },
  illustration: {
    width: "100%",
    height: "100%",
  },
  headerContent: {
    marginTop: 22,
    paddingRight: 105,
    zIndex: 1,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    color: "#151729",
  },
  subtitle: {
    marginTop: 7,
    fontSize: 14,
    lineHeight: 21,
    color: Theme.colors.textSecondary,
  },

  card: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderRadius: 24,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: "#F2EFFA",
    gap: 22,
    marginBottom: 18,
  },
  fieldRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  fieldIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#F0ECFF",
    alignItems: "center",
    justifyContent: "center",
  },
  fieldBody: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    marginTop: 5,
    marginBottom: 11,
    fontSize: 14,
    lineHeight: 20,
    color: "#181A2C",
  },
  input: {
    width: "100%",
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DEDAEA",
    backgroundColor: Theme.colors.white,
    fontSize: 14,
    color: Theme.colors.text,
  },
  readOnlyInput: {
    width: "100%",
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0DCF4",
    backgroundColor: "#F0F2FF",
    justifyContent: "center",
  },
  readOnlyText: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },
  helper: {
    marginTop: 8,
    fontSize: 11,
    lineHeight: 17,
    color: Theme.colors.textMuted,
  },

  saveButton: {
    position: "relative",
    width: "100%",
    minHeight: 56,
    borderRadius: 15,
    backgroundColor: "#5D38EA",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#6042D9",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.13,
    shadowRadius: 10,
    elevation: 3,
  },
  buttonDecorationLeft: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    left: -44,
    top: -86,
    backgroundColor: "rgba(173,153,255,0.28)",
  },
  buttonDecorationRight: {
    position: "absolute",
    width: 115,
    height: 115,
    borderRadius: 58,
    right: -51,
    bottom: -72,
    backgroundColor: "rgba(165,130,255,0.24)",
  },
  saveButtonText: {
    fontSize: 15,
    lineHeight: 20,
    color: Theme.colors.white,
  },
  saveArrow: {
    position: "absolute",
    right: 19,
  },

  successCard: {
    marginBottom: 16,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#F0FDF4",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  successText: {
    flex: 1,
    fontSize: 11,
    color: "#15803D",
  },
  errorCard: {
    marginBottom: 16,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    fontSize: 11,
    color: "#B91C1C",
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.5,
  },
});