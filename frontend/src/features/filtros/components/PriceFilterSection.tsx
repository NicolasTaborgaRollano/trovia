import {
  Platform,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  CircleDollarSign,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface PriceFilterSectionProps {
  minValue: string;
  maxValue: string;

  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}

export function PriceFilterSection({
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
}: PriceFilterSectionProps) {
  /*
   * ===============================================
   * QUITAR RECUADRO DE ENFOQUE EN WEB
   * ===============================================
   */

  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
          outlineStyle: "none",
          outlineWidth: 0,
          boxShadow: "none",
          border: "none",
        } as any)
      : null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <CircleDollarSign
          size={22}
          strokeWidth={1.9}
          color={Theme.colors.text}
        />

        <AppText
          weight="bold"
          style={styles.title}
        >
          Precio
        </AppText>
      </View>

      <View style={styles.priceRow}>
        {/* PRECIO MÍNIMO */}

        <View style={styles.priceColumn}>
          <AppText style={styles.inputLabel}>
            Mínimo
          </AppText>

          <View style={styles.inputContainer}>
            <AppText
              weight="medium"
              style={styles.currency}
            >
              Bs
            </AppText>

            <TextInput
              value={minValue}
              onChangeText={onMinChange}
              placeholder="0"
              placeholderTextColor={
                Theme.colors.textMuted
              }
              keyboardType="decimal-pad"
              accessibilityLabel="Precio mínimo"
              style={[
                styles.input,
                webInputStyle,
              ]}
            />
          </View>
        </View>

        {/* PRECIO MÁXIMO */}

        <View style={styles.priceColumn}>
          <AppText style={styles.inputLabel}>
            Máximo
          </AppText>

          <View style={styles.inputContainer}>
            <AppText
              weight="medium"
              style={styles.currency}
            >
              Bs
            </AppText>

            <TextInput
              value={maxValue}
              onChangeText={onMaxChange}
              placeholder="1000"
              placeholderTextColor={
                Theme.colors.textMuted
              }
              keyboardType="decimal-pad"
              accessibilityLabel="Precio máximo"
              style={[
                styles.input,
                webInputStyle,
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
    marginBottom: 28,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 15,
  },

  title: {
    fontSize: 19,
    lineHeight: 25,
    color: Theme.colors.text,
  },

  priceRow: {
    flexDirection: "row",
    gap: 12,
  },

  priceColumn: {
    flex: 1,
    minWidth: 0,
  },

  inputLabel: {
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.textSecondary,
    marginBottom: 8,
  },

  inputContainer: {
    width: "100%",
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E8E6EF",
    backgroundColor: Theme.colors.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 7,
  },

  currency: {
    fontSize: 13,
    lineHeight: 18,
    color: Theme.colors.textSecondary,
  },

  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingVertical: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 14,
    color: Theme.colors.text,
  },
});