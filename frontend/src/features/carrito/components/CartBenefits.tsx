import {
  StyleSheet,
  View,
} from "react-native";

import {
  Heart,
  ShieldCheck,
  Truck,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CartBenefitsProps {
  variant?: "default" | "productDetail";
  compact?: boolean;
}

export function CartBenefits({
  variant = "default",
  compact = false,
}: CartBenefitsProps) {
  const productDetail = variant === "productDetail";
  const compactProductDetail = productDetail && compact;

  return (
    <View
      style={[
        styles.container,
        productDetail && styles.productContainer,
        compactProductDetail && styles.productContainerCompact,
      ]}
    >
      {/* ===============================================
       * COMPRA
       * =============================================== */}

      <View
        style={[styles.item, productDetail && styles.productItem]}
      >
        <ShieldCheck
          size={productDetail ? (compactProductDetail ? 24 : 29) : 27}
          color={productDetail ? "#111111" : "#74779B"}
          strokeWidth={1.8}
        />

        <AppText
          weight="medium"
          style={[
            styles.title,
            productDetail && styles.productTitle,
            compactProductDetail && styles.productTitleCompact,
          ]}
        >
          Compra sencilla
        </AppText>

        <AppText
          numberOfLines={productDetail ? 2 : undefined}
          style={[
            styles.description,
            productDetail && styles.productDescription,
            compactProductDetail && styles.productDescriptionCompact,
          ]}
        >
          Todo en un solo lugar
        </AppText>
      </View>

      {productDetail && (
        <View
          style={[
            styles.productDivider,
            compactProductDetail && styles.productDividerCompact,
          ]}
        />
      )}

      {/* ===============================================
       * SEGUIMIENTO
       * =============================================== */}

      <View
        style={[styles.item, productDetail && styles.productItem]}
      >
        <Truck
          size={productDetail ? (compactProductDetail ? 24 : 30) : 28}
          color={productDetail ? "#111111" : "#74779B"}
          strokeWidth={1.8}
        />

        <AppText
          weight="medium"
          style={[
            styles.title,
            productDetail && styles.productTitle,
            compactProductDetail && styles.productTitleCompact,
          ]}
        >
          Sigue tu pedido
        </AppText>

        <AppText
          numberOfLines={productDetail ? 2 : undefined}
          style={[
            styles.description,
            productDetail && styles.productDescription,
            compactProductDetail && styles.productDescriptionCompact,
          ]}
        >
          Consulta su estado
        </AppText>
      </View>

      {productDetail && (
        <View
          style={[
            styles.productDivider,
            compactProductDetail && styles.productDividerCompact,
          ]}
        />
      )}

      {/* ===============================================
       * FAVORITOS
       * =============================================== */}

      <View
        style={[styles.item, productDetail && styles.productItem]}
      >
        <Heart
          size={productDetail ? (compactProductDetail ? 24 : 29) : 27}
          color={productDetail ? "#111111" : "#74779B"}
          strokeWidth={1.8}
        />

        <AppText
          weight="medium"
          style={[
            styles.title,
            productDetail && styles.productTitle,
            compactProductDetail && styles.productTitleCompact,
          ]}
        >
          Guarda favoritos
        </AppText>

        <AppText
          numberOfLines={productDetail ? 2 : undefined}
          style={[
            styles.description,
            productDetail && styles.productDescription,
            compactProductDetail && styles.productDescriptionCompact,
          ]}
        >
          Encuentra lo que te gusta
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      marginTop:
        19,

      paddingHorizontal:
        2,

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      justifyContent:
        "space-between",

      gap:
        8,
    },

    productContainer: {
      marginTop: 0,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: "#F0F0F2",
      borderRadius: 20,
      backgroundColor: Theme.colors.white,
      alignItems: "center",
      gap: 0,
    },

    productContainerCompact: {
      paddingHorizontal: 6,
      paddingVertical: 8,
    },

    item: {
      flex:
        1,

      minWidth:
        0,

      alignItems:
        "center",
    },

    productItem: {
      paddingHorizontal: 4,
    },

    productDivider: {
      width: 1,
      height: 40,
      marginHorizontal: 5,
      backgroundColor: "#D9D9DE",
    },

    productDividerCompact: {
      height: 32,
      marginHorizontal: 2,
    },

    title: {
      marginTop:
        8,

      fontSize:
        11.5,

      lineHeight:
        15,

      color:
        "#666B89",

      textAlign:
        "center",
    },

    productTitle: {
      marginTop: 4,
      fontSize: 13,
      lineHeight: 18,
      color: "#111111",
    },

    productTitleCompact: {
      marginTop: 3,
      fontSize: 12,
      lineHeight: 16,
    },

    description: {
      maxWidth:
        108,

      marginTop:
        3,

      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    productDescription: {
      maxWidth: 150,
      marginTop: 0,
      fontSize: 11,
      lineHeight: 14,
    },

    productDescriptionCompact: {
      maxWidth: 86,
      fontSize: 10,
      lineHeight: 12,
    },
  });
