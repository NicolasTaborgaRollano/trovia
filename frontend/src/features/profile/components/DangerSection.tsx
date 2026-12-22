import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  useState,
} from "react";

import {
  ChevronRight,
  Trash2,
  X,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

interface DangerSectionProps {
  onDeleteAccount?: (
    passwordActual: string
  ) => Promise<void>;
}

export function DangerSection({
  onDeleteAccount,
}: DangerSectionProps) {
  const [
    modalVisible,
    setModalVisible,
  ] = useState(false);

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /*
   * =====================================================
   * ABRIR MODAL
   * =====================================================
   */

  function handleOpenModal() {
    if (!onDeleteAccount) {
      return;
    }

    setPassword("");
    setError(null);
    setModalVisible(true);
  }

  /*
   * =====================================================
   * CERRAR MODAL
   * =====================================================
   */

  function handleCloseModal() {
    if (deleting) {
      return;
    }

    setModalVisible(false);
    setPassword("");
    setError(null);
  }

  /*
   * =====================================================
   * CONFIRMAR ELIMINACIÓN
   * =====================================================
   */

  async function handleConfirmDelete() {
    if (
      deleting ||
      !onDeleteAccount
    ) {
      return;
    }

    if (!password.trim()) {
      setError(
        "Ingresa tu contraseña actual para continuar."
      );

      return;
    }

    try {
      setDeleting(true);
      setError(null);

      await onDeleteAccount(
        password
      );

      setModalVisible(false);
      setPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar la cuenta. Inténtalo nuevamente."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      {/*
       * ===================================================
       * SECCIÓN ADMINISTRAR CUENTA
       * ===================================================
       */}

      <View style={styles.container}>
        <AppText
          weight="bold"
          style={styles.sectionTitle}
        >
          Administrar cuenta
        </AppText>

        <Pressable
          onPress={handleOpenModal}
          disabled={!onDeleteAccount}
          accessibilityRole="button"
          accessibilityLabel="Eliminar cuenta"
          accessibilityState={{
            disabled: !onDeleteAccount,
          }}
          style={({ pressed }) => [
            styles.card,

            pressed &&
              onDeleteAccount &&
              styles.pressed,
          ]}
        >
          <View style={styles.iconContainer}>
            <Trash2
              size={22}
              color="#D72D49"
              strokeWidth={2}
            />
          </View>

          <View style={styles.content}>
            <AppText
              weight="bold"
              style={styles.label}
            >
              Eliminar cuenta
            </AppText>

            <AppText
              style={styles.description}
            >
              Desactiva tu cuenta y anonimiza
              tus datos de perfil.
            </AppText>
          </View>

          <ChevronRight
            size={21}
            color="#8990A2"
            strokeWidth={2}
          />
        </Pressable>
      </View>

      {/*
       * ===================================================
       * MODAL DE CONFIRMACIÓN
       * ===================================================
       */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <KeyboardAvoidingView
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            {/*
             * HEADER
             */}

            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <Trash2
                  size={25}
                  color="#D72D49"
                  strokeWidth={2}
                />
              </View>

              <Pressable
                onPress={handleCloseModal}
                disabled={deleting}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                hitSlop={10}
                style={styles.closeButton}
              >
                <X
                  size={20}
                  color={Theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            {/*
             * TÍTULO Y ADVERTENCIA
             */}

            <AppText
              weight="bold"
              style={styles.modalTitle}
            >
              ¿Eliminar tu cuenta?
            </AppText>

            <AppText
              style={styles.modalDescription}
            >
              Esta acción no se puede deshacer.
              Tu nombre, correo y teléfono
              serán anonimizados y perderás
              el acceso a tu cuenta.
            </AppText>

            <AppText
              style={styles.modalNote}
            >
              Algunos registros relacionados,
              como pedidos, pueden conservarse.
            </AppText>

            {/*
             * CONTRASEÑA
             */}

            <AppText
              weight="bold"
              style={styles.passwordLabel}
            >
              Confirma con tu contraseña
            </AppText>

            <TextInput
              value={password}
              onChangeText={(value) => {
                setPassword(value);

                if (error) {
                  setError(null);
                }
              }}
              placeholder="Contraseña actual"
              placeholderTextColor={
                Theme.colors.textMuted
              }
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!deleting}
              returnKeyType="done"
              onSubmitEditing={handleConfirmDelete}
              style={styles.passwordInput}
            />

            {/*
             * ERROR
             */}

            {error ? (
              <View style={styles.errorBox}>
                <AppText style={styles.errorText}>
                  {error}
                </AppText>
              </View>
            ) : null}

            {/*
             * BOTONES
             */}

            <View style={styles.modalActions}>
              <Pressable
                onPress={handleCloseModal}
                disabled={deleting}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.cancelButton,

                  pressed &&
                    styles.pressed,
                ]}
              >
                <AppText
                  weight="bold"
                  style={styles.cancelText}
                >
                  Cancelar
                </AppText>
              </Pressable>

              <Pressable
                onPress={handleConfirmDelete}
                disabled={deleting}
                accessibilityRole="button"
                accessibilityLabel="Confirmar eliminación de cuenta"
                style={({ pressed }) => [
                  styles.deleteButton,

                  pressed &&
                    !deleting &&
                    styles.pressed,

                  deleting &&
                    styles.disabled,
                ]}
              >
                {deleting ? (
                  <ActivityIndicator
                    size="small"
                    color={Theme.colors.white}
                  />
                ) : (
                  <AppText
                    weight="bold"
                    style={styles.deleteText}
                  >
                    Eliminar
                  </AppText>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  /*
   * =====================================================
   * SECCIÓN ORIGINAL
   * =====================================================
   */

  container: {
    width: "100%",
    paddingHorizontal: 10,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 21,
    lineHeight: 28,
    color: Theme.colors.text,
    marginBottom: 12,
  },

  card: {
    width: "100%",
    minHeight: 75,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: "#E9E6F0",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconContainer: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#FFEAF0",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    flex: 1,
    minWidth: 0,
  },

  label: {
    fontSize: 14,
    lineHeight: 20,
    color: "#D72D49",
    marginBottom: 2,
  },

  description: {
    fontSize: 11,
    lineHeight: 16,
    color: Theme.colors.textSecondary,
  },

  pressed: {
    backgroundColor: "#FFF5F7",
  },

  /*
   * =====================================================
   * MODAL
   * =====================================================
   */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,16,30,0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Theme.colors.white,
    borderRadius: 24,
    padding: 22,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },

  modalIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: "#FFEAF0",
    alignItems: "center",
    justifyContent: "center",
  },

  closeButton: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  modalTitle: {
    fontSize: 21,
    lineHeight: 28,
    color: Theme.colors.text,
    marginBottom: 10,
  },

  modalDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: Theme.colors.textSecondary,
  },

  modalNote: {
    marginTop: 8,
    fontSize: 11,
    lineHeight: 17,
    color: Theme.colors.textMuted,
  },

  passwordLabel: {
    marginTop: 22,
    marginBottom: 9,
    fontSize: 13,
    color: Theme.colors.text,
  },

  passwordInput: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: "#FCFCFC",
    color: Theme.colors.text,
    fontSize: 14,
  },

  errorBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#FFF0F2",
  },

  errorText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#C62846",
  },

  modalActions: {
    marginTop: 22,
    flexDirection: "row",
    gap: 10,
  },

  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    justifyContent: "center",
    alignItems: "center",
  },

  cancelText: {
    fontSize: 13,
    color: Theme.colors.text,
  },

  deleteButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: "#D72D49",
    justifyContent: "center",
    alignItems: "center",
  },

  deleteText: {
    fontSize: 13,
    color: Theme.colors.white,
  },

  disabled: {
    opacity: 0.6,
  },
});