import {
  StyleSheet,
  View,
} from "react-native";

import {
  CreditCard,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  PaymentMethod,
  PaymentMethodCard,
} from "./PaymentMethodCard";

interface PaymentMethodsSectionProps {
  selectedMethod: PaymentMethod;

  onChange: (
    method: PaymentMethod
  ) => void;
}

export function PaymentMethodsSection({
  selectedMethod,
  onChange,
}: PaymentMethodsSectionProps) {
  return (
    <View style={styles.container}>
      {/*
       * =================================================
       * HEADER
       * =================================================
       */}

      <View style={styles.header}>
        <View
          style={
            styles.headerIcon
          }
        >
          <CreditCard
            size={22}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.headerText
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Método de pago
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Selecciona cómo quieres pagar tu pedido
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * MÉTODOS
       * =================================================
       */}

      <View
        style={
          styles.methods
        }
      >
        <PaymentMethodCard
          method="card"
          title="Tarjeta de crédito o débito"
          description="Visa, Mastercard, American Express"
          selected={
            selectedMethod ===
            "card"
          }
          onPress={() =>
            onChange(
              "card"
            )
          }
        />

        <PaymentMethodCard
          method="qr"
          title="Pago con QR"
          description="Escanea y paga desde tu banca móvil"
          selected={
            selectedMethod ===
            "qr"
          }
          onPress={() =>
            onChange(
              "qr"
            )
          }
        />

        <PaymentMethodCard
          method="cash"
          title="Efectivo"
          description="Paga al recibir tu pedido"
          selected={
            selectedMethod ===
            "cash"
          }
          onPress={() =>
            onChange(
              "cash"
            )
          }
        />
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingHorizontal: 14,

      paddingTop: 15,

      paddingBottom: 14,

      borderWidth: 1,

      borderColor:
        "#ECE9F2",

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

      marginBottom: 14,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    headerIcon: {
      width: 46,

      height: 46,

      borderRadius: 14,

      marginRight: 11,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    headerText: {
      flex: 1,

      minWidth: 0,
    },

    title: {
      fontSize: 17,

      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 2,

      fontSize: 11,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * MÉTODOS
     * ===================================================
     */

    methods: {
      width: "100%",

      gap: 9,
    },
  });