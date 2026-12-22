import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  ChevronDown,
  Phone,
} from "lucide-react-native";

import { LinearGradient } from "expo-linear-gradient";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface PhoneSectionProps {
  telefono: string;

  guardando: boolean;

  onChangeText: (
    value: string
  ) => void;

  onSave: () => void;
}

export function PhoneSection({
  telefono,
  guardando,
  onChangeText,
  onSave,
}: PhoneSectionProps) {
  const disabled =
    !telefono.trim() ||
    guardando;

  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
        } as any)
      : null;

  return (
    <View style={styles.container}>
      {/*
       * =================================================
       * HEADER
       * =================================================
       */}

      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Phone
            size={22}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View style={styles.headerText}>
          <AppText
            weight="bold"
            style={styles.title}
          >
            Número de celular
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Lo usaremos para comunicarnos durante la entrega.
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * TELÉFONO
       * =================================================
       */}

      <View style={styles.phoneRow}>
        <View style={styles.country}>
          <AppText style={styles.flag}>
            🇧🇴
          </AppText>

          <ChevronDown
            size={17}
            color="#34364A"
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.inputWrapper
          }
        >
          <TextInput
            value={telefono}
            onChangeText={(
              value
            ) => {
              const digits =
                value
                  .replace(
                    /\D/g,
                    ""
                  )
                  .slice(
                    0,
                    12
                  );

              onChangeText(
                digits
              );
            }}
            placeholder="71234567"
            placeholderTextColor="#A4A4B3"
            keyboardType="phone-pad"
            editable={!guardando}
            maxLength={12}
            style={[
              styles.input,
              webInputStyle,
            ]}
          />
        </View>
      </View>

      {/*
       * =================================================
       * GUARDAR
       * =================================================
       */}

      <Pressable
        disabled={disabled}
        onPress={onSave}
        accessibilityRole="button"
        accessibilityLabel="Guardar celular"
        style={({
          pressed,
        }) => [
          styles.button,

          disabled &&
            styles.buttonDisabled,

          pressed &&
            !disabled &&
            styles.buttonPressed,
        ]}
      >
        <LinearGradient
          colors={[
            "#6C31FF",
            "#4E0EE8",
          ]}
          start={{
            x: 0,
            y: 0.5,
          }}
          end={{
            x: 1,
            y: 0.5,
          }}
          style={
            styles.gradient
          }
        >
          {guardando ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : (
            <>
              <Phone
                size={19}
                color="#FFFFFF"
                strokeWidth={2}
              />

              <AppText
                weight="bold"
                style={
                  styles.buttonText
                }
              >
                Guardar celular
              </AppText>
            </>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 17,

      borderWidth: 1,
      borderColor:
        "#E9E6F0",

      borderRadius: 20,

      backgroundColor:
        Theme.colors.white,

      marginBottom: 14,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      width: "100%",

      flexDirection: "row",
      alignItems: "center",

      marginBottom: 16,
    },

    headerIcon: {
      width: 48,
      height: 48,

      borderRadius: 15,

      marginRight: 12,

      backgroundColor:
        Theme.colors.catback,

      alignItems: "center",
      justifyContent: "center",
    },

    headerText: {
      flex: 1,
      minWidth: 0,
    },

    title: {
      fontSize: 18,
      lineHeight: 23,

      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 3,

      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * TELÉFONO
     * ===================================================
     */

    phoneRow: {
      width: "100%",

      height: 54,

      flexDirection: "row",

      borderWidth: 1,
      borderColor:
        "#E7E4EC",

      borderRadius: 14,

      overflow: "hidden",

      backgroundColor:
        Theme.colors.white,
    },

    country: {
      width: 92,

      height: "100%",

      paddingHorizontal: 13,

      borderRightWidth: 1,
      borderRightColor:
        "#E7E4EC",

      flexDirection: "row",

      alignItems: "center",
      justifyContent:
        "space-between",
    },

    flag: {
      fontSize: 23,
      lineHeight: 28,
    },

    inputWrapper: {
      flex: 1,
      minWidth: 0,

      justifyContent:
        "center",
    },

    input: {
      flex: 1,

      width: "100%",

      paddingHorizontal: 16,
      paddingVertical: 0,

      borderWidth: 0,

      backgroundColor:
        "transparent",

      fontSize: 15,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * BOTÓN
     * ===================================================
     */

    button: {
      width: "100%",

      height: 52,

      marginTop: 14,

      borderRadius: 15,

      overflow: "hidden",

      shadowColor:
        Theme.colors.primary,

      shadowOffset: {
        width: 0,
        height: 5,
      },

      shadowOpacity: 0.14,

      shadowRadius: 10,

      elevation: 3,
    },

    gradient: {
      flex: 1,

      flexDirection: "row",

      alignItems: "center",
      justifyContent: "center",

      gap: 9,
    },

    buttonText: {
      fontSize: 15,
      lineHeight: 19,

      color: "#FFFFFF",
    },

    buttonDisabled: {
      opacity: 0.48,
    },

    buttonPressed: {
      opacity: 0.88,

      transform: [
        {
          scale: 0.99,
        },
      ],
    },
  });