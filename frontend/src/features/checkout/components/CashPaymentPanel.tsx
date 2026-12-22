import {
  StyleSheet,
  View,
} from "react-native";

import {
  Banknote,
  CircleCheck,
  Info,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CashPaymentPanelProps {
  total?: number | null;
}

function formatPrice(
  value: number
) {
  return `Bs ${value.toFixed(
    2
  )}`;
}

export function CashPaymentPanel({
  total = null,
}: CashPaymentPanelProps) {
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
          <Banknote
            size={24}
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
            Pago en efectivo
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Paga cuando recibas tu pedido.
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * INFORMACIÓN PRINCIPAL
       * =================================================
       */}

      <View
        style={
          styles.infoCard
        }
      >
        <View
          style={
            styles.checkIcon
          }
        >
          <CircleCheck
            size={25}
            color="#20A66A"
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.infoContent
          }
        >
          <AppText
            weight="bold"
            style={
              styles.infoTitle
            }
          >
            Paga al momento de la entrega
          </AppText>

          <AppText
            style={
              styles.infoText
            }
          >
            Entrega el pago directamente cuando recibas tu pedido.
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * TOTAL
       * =================================================
       */}

      {total !== null && (
        <View
          style={
            styles.totalContainer
          }
        >
          <AppText
            style={
              styles.totalLabel
            }
          >
            Total a pagar
          </AppText>

          <AppText
            weight="bold"
            style={
              styles.totalValue
            }
          >
            {formatPrice(
              total
            )}
          </AppText>
        </View>
      )}

      {/*
       * =================================================
       * AVISO
       * =================================================
       */}

      <View
        style={
          styles.notice
        }
      >
        <View
          style={
            styles.noticeIcon
          }
        >
          <Info
            size={18}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <AppText
          style={
            styles.noticeText
          }
        >
          Confirma el monto de tu pedido antes de realizar el pago.
        </AppText>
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

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      width: "100%",

      marginBottom: 16,

      flexDirection: "row",

      alignItems: "center",
    },

    headerIcon: {
      width: 46,
      height: 46,

      marginRight: 11,

      borderRadius: 14,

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
     * INFORMACIÓN
     * ===================================================
     */

    infoCard: {
      width: "100%",

      minHeight: 78,

      paddingHorizontal: 13,
      paddingVertical: 12,

      borderRadius: 15,

      backgroundColor:
        "#F2FBF7",

      flexDirection: "row",

      alignItems: "center",
    },

    checkIcon: {
      width: 42,
      height: 42,

      marginRight: 11,

      borderRadius: 13,

      backgroundColor:
        "#E0F6E9",

      alignItems: "center",
      justifyContent: "center",
    },

    infoContent: {
      flex: 1,
      minWidth: 0,
    },

    infoTitle: {
      fontSize: 13,
      lineHeight: 18,

      color:
        Theme.colors.text,
    },

    infoText: {
      marginTop: 3,

      fontSize: 10.5,
      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * TOTAL
     * ===================================================
     */

    totalContainer: {
      width: "100%",

      minHeight: 56,

      marginTop: 14,

      paddingHorizontal: 14,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      flexDirection: "row",

      alignItems: "center",

      justifyContent:
        "space-between",

      gap: 12,
    },

    totalLabel: {
      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    totalValue: {
      fontSize: 17,
      lineHeight: 22,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * AVISO
     * ===================================================
     */

    notice: {
      width: "100%",

      marginTop: 14,

      paddingHorizontal: 12,
      paddingVertical: 11,

      borderRadius: 14,

      backgroundColor:
        "#F9F7FF",

      flexDirection: "row",

      alignItems: "center",
    },

    noticeIcon: {
      width: 34,
      height: 34,

      marginRight: 9,

      borderRadius: 11,

      backgroundColor:
        Theme.colors.catback,

      alignItems: "center",

      justifyContent: "center",
    },

    noticeText: {
      flex: 1,

      fontSize: 10,
      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },
  });