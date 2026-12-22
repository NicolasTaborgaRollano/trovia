import {
  StyleSheet,
  View,
} from "react-native";

import {
  ReceiptText,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CartSummaryCardProps {
  cantidadTotal: number;

  subtotal: number;
}

export function CartSummaryCard({
  cantidadTotal,
  subtotal,
}: CartSummaryCardProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * HEADER
       * =============================================== */}

      <View
        style={
          styles.header
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <ReceiptText
            size={20}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Resumen del pedido
        </AppText>
      </View>

      {/* ===============================================
       * PRODUCTOS
       * =============================================== */}

      <View
        style={
          styles.row
        }
      >
        <AppText
          style={
            styles.label
          }
        >
          Productos
        </AppText>

        <AppText
          weight="medium"
          style={
            styles.value
          }
        >
          {cantidadTotal}
        </AppText>
      </View>

      {/* ===============================================
       * SUBTOTAL
       * =============================================== */}

      <View
        style={
          styles.row
        }
      >
        <AppText
          style={
            styles.label
          }
        >
          Subtotal
        </AppText>

        <AppText
          weight="medium"
          style={
            styles.value
          }
        >
          Bs{" "}
          {subtotal.toFixed(
            2
          )}
        </AppText>
      </View>

      {/* ===============================================
       * ENVÍO
       * =============================================== */}

      <View
        style={
          styles.row
        }
      >
        <AppText
          style={
            styles.label
          }
        >
          Envío
        </AppText>

        <AppText
          style={
            styles.shippingValue
          }
        >
          Se calculará al continuar
        </AppText>
      </View>

      {/* ===============================================
       * DIVIDER
       * =============================================== */}

      <View
        style={
          styles.divider
        }
      />

      {/* ===============================================
       * TOTAL
       * =============================================== */}

      <View
        style={
          styles.totalRow
        }
      >
        <AppText
          weight="bold"
          style={
            styles.totalLabel
          }
        >
          Total
        </AppText>

        <AppText
          weight="bold"
          numberOfLines={1}
          style={
            styles.totalValue
          }
        >
          Bs{" "}
          {subtotal.toFixed(
            2
          )}
        </AppText>
      </View>
    </View>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      marginTop:
        2,

      paddingHorizontal:
        17,

      paddingTop:
        16,

      paddingBottom:
        17,

      borderWidth:
        1,

      borderColor:
        "#E8E4F2",

      borderRadius:
        22,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      marginBottom:
        18,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap:
        12,
    },

    iconContainer: {
      width:
        42,

      height:
        42,

      borderRadius:
        21,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    title: {
      flex:
        1,

      fontSize:
        17,

      lineHeight:
        22,

      color:
        Theme.colors.text,
    },

    /*
     * ===================================================
     * FILAS
     * ===================================================
     */

    row: {
      minHeight:
        28,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        12,
    },

    label: {
      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.textSecondary,
    },

    value: {
      flexShrink:
        0,

      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.text,
    },

    shippingValue: {
      flex:
        1,

      fontSize:
        11,

      lineHeight:
        15,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "right",
    },

    /*
     * ===================================================
     * DIVIDER
     * ===================================================
     */

    divider: {
      height:
        1,

      marginTop:
        12,

      marginBottom:
        12,

      backgroundColor:
        "#EBE8F1",
    },

    /*
     * ===================================================
     * TOTAL
     * ===================================================
     */

    totalRow: {
      minHeight:
        46,

      paddingHorizontal:
        12,

      borderRadius:
        13,

      backgroundColor:
        Theme.colors.catback,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        12,
    },

    totalLabel: {
      fontSize:
        17,

      lineHeight:
        22,

      color:
        Theme.colors.text,
    },

    totalValue: {
      flexShrink:
        0,

      fontSize:
        20,

      lineHeight:
        25,

      color:
        Theme.colors.primary,
    },
  });