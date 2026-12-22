import {
  StyleSheet,
  Switch,
  View,
} from "react-native";

import {
  Percent,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * PROPS
 * =====================================================
 */

interface OfferFilterSectionProps {
  selected: boolean;

  onToggle: () => void;
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function OfferFilterSection({
  selected,
  onToggle,
}: OfferFilterSectionProps) {
  return (
    <View style={styles.section}>
      {/*
       * ===============================================
       * ENCABEZADO
       * ===============================================
       */}

      <View style={styles.header}>
        <Percent
          size={22}
          strokeWidth={1.9}
          color={Theme.colors.text}
        />

        <AppText
          weight="bold"
          style={styles.title}
        >
          Ofertas
        </AppText>
      </View>

      {/*
       * ===============================================
       * TARJETA DE OFERTAS
       * ===============================================
       */}

      <View style={styles.offerCard}>
        {/*
         * =============================================
         * INFORMACIÓN
         * =============================================
         */}

        <View style={styles.content}>
          <AppText
            weight="medium"
            style={styles.offerTitle}
          >
            Solo productos en oferta
          </AppText>

          <AppText
            style={styles.description}
          >
            Mostrar productos con precio reducido
          </AppText>
        </View>

        {/*
         * =============================================
         * INTERRUPTOR
         * =============================================
         */}

        <Switch
          value={selected}
          onValueChange={onToggle}
          accessibilityLabel="Solo productos en oferta"
          trackColor={{
            false: "#DED9E9",
            true: "#D6C4FF",
          }}
          thumbColor={
            selected
              ? Theme.colors.primary
              : Theme.colors.white
          }
          ios_backgroundColor="#DED9E9"
        />
      </View>
    </View>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles = StyleSheet.create({
  /*
   * ===================================================
   * SECCIÓN
   * ===================================================
   */

  section: {
    width: "100%",

    marginBottom: 28,
  },

  /*
   * ===================================================
   * ENCABEZADO
   * ===================================================
   */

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

  /*
   * ===================================================
   * TARJETA
   * ===================================================
   */

  offerCard: {
    width: "100%",

    minHeight: 84,

    paddingHorizontal: 16,

    paddingVertical: 15,

    borderRadius: 17,

    backgroundColor: "#F1E9FF",

    flexDirection: "row",

    alignItems: "center",

    gap: 12,
  },

  /*
   * ===================================================
   * CONTENIDO
   * ===================================================
   */

  content: {
    flex: 1,

    minWidth: 0,
  },

  offerTitle: {
    fontSize: 14,

    lineHeight: 20,

    color: Theme.colors.text,
  },

  description: {
    marginTop: 5,

    fontSize: 11,

    lineHeight: 16,

    color: Theme.colors.textSecondary,
  },
});