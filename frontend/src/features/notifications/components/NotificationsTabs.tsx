import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  useRef,
} from "react";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

type NotificationTab =
  | "active"
  | "history";

interface NotificationsTabsProps {
  activeTab?: NotificationTab;

  onChange?: (
    tab: NotificationTab
  ) => void;
}

export function NotificationsTabs({
  activeTab = "active",
  onChange,
}: NotificationsTabsProps) {
  const activeSelected =
    activeTab === "active";

  const historySelected =
    activeTab === "history";

  /*
   * =====================================================
   * ANIMACIONES
   * =====================================================
   */

  const activeScale = useRef(
    new Animated.Value(1)
  ).current;

  const activeTranslateY = useRef(
    new Animated.Value(0)
  ).current;

  const historyScale = useRef(
    new Animated.Value(1)
  ).current;

  const historyTranslateY = useRef(
    new Animated.Value(0)
  ).current;

  const animating = useRef(false);

  /*
   * =====================================================
   * ZOOM HACIA ARRIBA
   * =====================================================
   *
   * 1. El texto crece y sube.
   * 2. Cambia de pestaña en el punto más alto.
   * 3. El texto regresa con rebote.
   *
   * La nueva sección aparece ANTES
   * de que termine toda la animación.
   *
   * La línea violeta permanece fija.
   * =====================================================
   */

  function animateTab(
    tab: NotificationTab,
    scale: Animated.Value,
    translateY: Animated.Value
  ) {
    if (
      animating.current ||
      activeTab === tab
    ) {
      return;
    }

    animating.current = true;

    scale.stopAnimation();

    translateY.stopAnimation();

    scale.setValue(1);

    translateY.setValue(0);

    /*
     * PRIMERA FASE:
     *
     * El texto crece y sube.
     */

    Animated.parallel([
      Animated.timing(
        scale,
        {
          toValue: 1.12,

          duration: 115,

          easing:
            Easing.out(
              Easing.cubic
            ),

          useNativeDriver: true,
        }
      ),

      Animated.timing(
        translateY,
        {
          toValue: -5,

          duration: 115,

          easing:
            Easing.out(
              Easing.cubic
            ),

          useNativeDriver: true,
        }
      ),
    ]).start(
      ({ finished }) => {
        if (!finished) {
          animating.current = false;

          scale.setValue(1);

          translateY.setValue(0);

          return;
        }

        /*
         * SEGUNDA FASE:
         *
         * Cambiamos de pestaña AHORA.
         *
         * El texto todavía está
         * agrandado y elevado.
         */

        onChange?.(tab);

        /*
         * TERCERA FASE:
         *
         * El rebote se ejecuta mientras
         * la nueva sección ya se muestra.
         */

        Animated.parallel([
          Animated.spring(
            scale,
            {
              toValue: 1,

              friction: 5,

              tension: 150,

              useNativeDriver: true,
            }
          ),

          Animated.spring(
            translateY,
            {
              toValue: 0,

              friction: 5,

              tension: 150,

              useNativeDriver: true,
            }
          ),
        ]).start(() => {
          animating.current = false;
        });
      }
    );
  }

  /*
   * =====================================================
   * PRESIONAR PESTAÑAS
   * =====================================================
   */

  function handleActivePress() {
    animateTab(
      "active",
      activeScale,
      activeTranslateY
    );
  }

  function handleHistoryPress() {
    animateTab(
      "history",
      historyScale,
      historyTranslateY
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View style={styles.container}>
      {/* MIS ALERTAS ACTIVAS */}

      <Pressable
        style={({ pressed }) => [
          styles.tab,

          pressed &&
            styles.pressed,
        ]}
        onPress={handleActivePress}
        accessibilityRole="button"
        accessibilityLabel="Ver alertas activas"
        accessibilityState={{
          selected: activeSelected,
        }}
      >
        <Animated.View
          style={{
            transform: [
              {
                translateY:
                  activeTranslateY,
              },

              {
                scale:
                  activeScale,
              },
            ],
          }}
        >
          <AppText
            weight={
              activeSelected
                ? "bold"
                : "medium"
            }
            numberOfLines={1}
            style={[
              styles.text,

              activeSelected &&
                styles.activeText,
            ]}
          >
            Mis alertas activas
          </AppText>
        </Animated.View>

        {activeSelected && (
          <View
            style={
              styles.activeIndicator
            }
          />
        )}
      </Pressable>

      {/* HISTORIAL */}

      <Pressable
        style={({ pressed }) => [
          styles.tab,

          pressed &&
            styles.pressed,
        ]}
        onPress={handleHistoryPress}
        accessibilityRole="button"
        accessibilityLabel="Ver historial"
        accessibilityState={{
          selected: historySelected,
        }}
      >
        <Animated.View
          style={{
            transform: [
              {
                translateY:
                  historyTranslateY,
              },

              {
                scale:
                  historyScale,
              },
            ],
          }}
        >
          <AppText
            weight={
              historySelected
                ? "bold"
                : "medium"
            }
            numberOfLines={1}
            style={[
              styles.text,

              historySelected &&
                styles.activeText,
            ]}
          >
            Historial
          </AppText>
        </Animated.View>

        {historySelected && (
          <View
            style={
              styles.historyIndicator
            }
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",

    flexDirection: "row",

    borderBottomWidth: 1,

    borderBottomColor:
      Theme.colors.border,
  },

  tab: {
    flex: 1,

    height: 44,

    justifyContent: "center",

    alignItems: "center",

    position: "relative",
  },

  pressed: {
    opacity: 0.65,
  },

  text: {
    fontSize: 14,

    lineHeight: 19,

    color:
      Theme.colors.textSecondary,
  },

  activeText: {
    color:
      Theme.colors.primary,
  },

  activeIndicator: {
    position: "absolute",

    bottom: -1,

    width: 130,

    height: 3,

    borderRadius: 2,

    backgroundColor:
      Theme.colors.primary,
  },

  historyIndicator: {
    position: "absolute",

    bottom: -1,

    width: 70,

    height: 3,

    borderRadius: 2,

    backgroundColor:
      Theme.colors.primary,
  },
});