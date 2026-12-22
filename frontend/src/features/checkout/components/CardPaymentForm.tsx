import {
  Platform,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  Info,
  LockKeyhole,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CardPaymentFormProps {
  numeroTarjeta: string;

  vencimiento: string;

  cvv: string;

  nombreTarjeta: string;

  disabled?: boolean;

  onNumeroTarjetaChange: (
    value: string
  ) => void;

  onVencimientoChange: (
    value: string
  ) => void;

  onCvvChange: (
    value: string
  ) => void;

  onNombreTarjetaChange: (
    value: string
  ) => void;
}

function formatCardNumber(
  value: string
) {
  const digits =
    value
      .replace(
        /\D/g,
        ""
      )
      .slice(
        0,
        16
      );

  return digits
    .replace(
      /(.{4})/g,
      "$1 "
    )
    .trim();
}

function formatExpiration(
  value: string
) {
  const digits =
    value
      .replace(
        /\D/g,
        ""
      )
      .slice(
        0,
        4
      );

  if (
    digits.length <= 2
  ) {
    return digits;
  }

  return `${digits.slice(
    0,
    2
  )}/${digits.slice(
    2
  )}`;
}

export function CardPaymentForm({
  numeroTarjeta,
  vencimiento,
  cvv,
  nombreTarjeta,
  disabled = false,
  onNumeroTarjetaChange,
  onVencimientoChange,
  onCvvChange,
  onNombreTarjetaChange,
}: CardPaymentFormProps) {
  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
        } as any)
      : null;

  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * =================================================
       * HEADER
       * =================================================
       */}

      <View
        style={
          styles.header
        }
      >
        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Datos de la tarjeta
        </AppText>

        <View
          style={
            styles.secureBadge
          }
        >
          <LockKeyhole
            size={14}
            color="#21B573"
            strokeWidth={2}
          />

          <AppText
            weight="medium"
            style={
              styles.secureText
            }
          >
            Pago 100% seguro
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * NÚMERO DE TARJETA
       * =================================================
       */}

      <View
        style={
          styles.field
        }
      >
        <AppText
          style={
            styles.label
          }
        >
          Número de tarjeta
        </AppText>

        <View
          style={
            styles.cardNumberInput
          }
        >
          <TextInput
            value={
              numeroTarjeta
            }
            onChangeText={(
              value
            ) => {
              onNumeroTarjetaChange(
                formatCardNumber(
                  value
                )
              );
            }}
            placeholder="1234 5678 9012 3456"
            placeholderTextColor="#A6A4B2"
            keyboardType="numeric"
            editable={
              !disabled
            }
            maxLength={19}
            style={[
              styles.input,
              styles.cardInput,
              webInputStyle,
            ]}
          />

          <View
            style={
              styles.brands
            }
          >
            <AppText
              weight="bold"
              style={
                styles.visa
              }
            >
              VISA
            </AppText>

            <View
              style={
                styles.mastercard
              }
            >
              <View
                style={
                  styles.mastercardCircle
                }
              />

              <View
                style={[
                  styles.mastercardCircle,
                  styles.mastercardSecond,
                ]}
              />
            </View>

            <AppText
              weight="bold"
              style={
                styles.amex
              }
            >
              AMEX
            </AppText>
          </View>
        </View>
      </View>

      {/*
       * =================================================
       * VENCIMIENTO + CVV
       * =================================================
       */}

      <View
        style={
          styles.row
        }
      >
        <View
          style={
            styles.halfField
          }
        >
          <AppText
            style={
              styles.label
            }
          >
            Fecha de expiración
          </AppText>

          <TextInput
            value={
              vencimiento
            }
            onChangeText={(
              value
            ) => {
              onVencimientoChange(
                formatExpiration(
                  value
                )
              );
            }}
            placeholder="MM/AA"
            placeholderTextColor="#A6A4B2"
            keyboardType="numeric"
            editable={
              !disabled
            }
            maxLength={5}
            style={[
              styles.input,
              webInputStyle,
            ]}
          />
        </View>

        <View
          style={
            styles.halfField
          }
        >
          <AppText
            style={
              styles.label
            }
          >
            Código de seguridad
          </AppText>

          <View
            style={
              styles.cvvWrapper
            }
          >
            <TextInput
              value={
                cvv
              }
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
                      4
                    );

                onCvvChange(
                  digits
                );
              }}
              placeholder="CVV"
              placeholderTextColor="#A6A4B2"
              keyboardType="numeric"
              secureTextEntry
              editable={
                !disabled
              }
              maxLength={4}
              style={[
                styles.input,
                styles.cvvInput,
                webInputStyle,
              ]}
            />

            <Info
              size={17}
              color={
                Theme.colors.textMuted
              }
              strokeWidth={1.8}
              style={
                styles.cvvIcon
              }
            />
          </View>
        </View>
      </View>

      {/*
       * =================================================
       * NOMBRE
       * =================================================
       */}

      <View
        style={[
          styles.field,
          styles.nameField,
        ]}
      >
        <AppText
          style={
            styles.label
          }
        >
          Nombre en la tarjeta
        </AppText>

        <TextInput
          value={
            nombreTarjeta
          }
          onChangeText={
            onNombreTarjetaChange
          }
          placeholder="Como aparece en la tarjeta"
          placeholderTextColor="#A6A4B2"
          autoCapitalize="words"
          editable={
            !disabled
          }
          style={[
            styles.input,
            webInputStyle,
          ]}
        />
      </View>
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
        "#ECE9F2",

      borderRadius: 20,

      backgroundColor:
        Theme.colors.white,

      marginBottom: 14,
    },

    header: {
      width: "100%",

      marginBottom: 15,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap: 10,
    },

    title: {
      flex: 1,

      fontSize: 17,
      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    secureBadge: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 5,
    },

    secureText: {
      fontSize: 10,
      lineHeight: 14,

      color: "#21B573",
    },

    field: {
      width: "100%",

      marginBottom: 13,
    },

    nameField: {
      marginBottom: 0,
    },

    label: {
      marginBottom: 7,

      fontSize: 11.5,
      lineHeight: 16,

      color:
        Theme.colors.textSecondary,
    },

    input: {
      width: "100%",

      height: 50,

      paddingHorizontal: 13,
      paddingVertical: 0,

      borderWidth: 1,
      borderColor:
        "#E4E1E9",

      borderRadius: 13,

      backgroundColor:
        Theme.colors.white,

      fontSize: 14,

      color:
        Theme.colors.text,
    },

    cardNumberInput: {
      width: "100%",

      position: "relative",

      justifyContent:
        "center",
    },

    cardInput: {
      paddingRight: 128,
    },

    brands: {
      position: "absolute",

      right: 12,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 7,

      pointerEvents:
        "none",
    },

    visa: {
      fontSize: 11,

      fontStyle:
        "italic",

      color: "#1939A5",
    },

    mastercard: {
      width: 27,

      height: 16,

      position:
        "relative",
    },

    mastercardCircle: {
      position:
        "absolute",

      left: 0,

      width: 16,
      height: 16,

      borderRadius: 8,

      backgroundColor:
        "#F04438",
    },

    mastercardSecond: {
      left: 11,

      backgroundColor:
        "#F79009",

      opacity: 0.9,
    },

    amex: {
      paddingHorizontal: 3,
      paddingVertical: 2,

      borderRadius: 2,

      backgroundColor:
        "#168DD0",

      fontSize: 7,
      lineHeight: 9,

      color: "#FFFFFF",
    },

    row: {
      width: "100%",

      marginBottom: 13,

      flexDirection:
        "row",

      gap: 11,
    },

    halfField: {
      flex: 1,

      minWidth: 0,
    },

    cvvWrapper: {
      position: "relative",

      justifyContent:
        "center",
    },

    cvvInput: {
      paddingRight: 40,
    },

    cvvIcon: {
      position: "absolute",

      right: 13,
    },
  });