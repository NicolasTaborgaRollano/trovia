import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  useRef,
} from "react";

import { router } from "expo-router";

import {
  Heart,
  ShoppingCart,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

export function ExploreHeader() {
  /*
   * =====================================================
   * ANIMACIONES
   * =====================================================
   */

  const favoritosScale = useRef(
    new Animated.Value(1)
  ).current;

  const favoritosTranslateY = useRef(
    new Animated.Value(0)
  ).current;

  const carritoScale = useRef(
    new Animated.Value(1)
  ).current;

  const carritoTranslateY = useRef(
    new Animated.Value(0)
  ).current;

  const navigating = useRef(false);

  /*
   * =====================================================
   * ZOOM HACIA ARRIBA
   * =====================================================
   */

  function animateButton(
    scale: Animated.Value,
    translateY: Animated.Value,
    onComplete: () => void
  ) {
    if (navigating.current) {
      return;
    }

    navigating.current = true;

    scale.stopAnimation();

    translateY.stopAnimation();

    scale.setValue(1);

    translateY.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(
          scale,
          {
            toValue: 1.2,

            duration: 100,

            easing: Easing.out(
              Easing.cubic
            ),

            useNativeDriver: true,
          }
        ),

        Animated.timing(
          translateY,
          {
            toValue: -6,

            duration: 100,

            easing: Easing.out(
              Easing.cubic
            ),

            useNativeDriver: true,
          }
        ),
      ]),

      Animated.parallel([
        Animated.timing(
          scale,
          {
            toValue: 1,

            duration: 120,

            easing: Easing.out(
              Easing.back(1.5)
            ),

            useNativeDriver: true,
          }
        ),

        Animated.timing(
          translateY,
          {
            toValue: 0,

            duration: 120,

            easing: Easing.out(
              Easing.back(1.5)
            ),

            useNativeDriver: true,
          }
        ),
      ]),
    ]).start(
      ({ finished }) => {
        navigating.current = false;

        if (finished) {
          onComplete();
        }
      }
    );
  }

  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleFavoritosPress() {
    animateButton(
      favoritosScale,
      favoritosTranslateY,
      () => {
        router.push("/favoritos");
      }
    );
  }

  function handleCarritoPress() {
    animateButton(
      carritoScale,
      carritoTranslateY,
      () => {
        router.push("/carrito");
      }
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Image
          source={require(
            "../../../../assets/images/Extras/trovia.png"
          )}
          resizeMode="contain"
          style={styles.logo}
        />

        <View style={styles.actions}>
          {/* FAVORITOS */}

          <Animated.View
            style={{
              transform: [
                {
                  translateY:
                    favoritosTranslateY,
                },

                {
                  scale:
                    favoritosScale,
                },
              ],
            }}
          >
            <Pressable
              style={({ pressed }) => [
                styles.iconButton,

                pressed &&
                  styles.iconButtonPressed,
              ]}
              onPress={handleFavoritosPress}
              accessibilityRole="button"
              accessibilityLabel="Ver favoritos"
              hitSlop={10}
            >
              <Heart
                size={20}
                color={Theme.colors.text}
                strokeWidth={2}
              />
            </Pressable>
          </Animated.View>

          {/* CARRITO */}

          <Animated.View
            style={{
              transform: [
                {
                  translateY:
                    carritoTranslateY,
                },

                {
                  scale:
                    carritoScale,
                },
              ],
            }}
          >
            <Pressable
              style={({ pressed }) => [
                styles.iconButton,

                pressed &&
                  styles.iconButtonPressed,
              ]}
              onPress={handleCarritoPress}
              accessibilityRole="button"
              accessibilityLabel="Ver carrito"
              hitSlop={10}
            >
              <ShoppingCart
                size={20}
                color={Theme.colors.text}
                strokeWidth={2}
              />
            </Pressable>
          </Animated.View>
        </View>
      </View>

      <View style={styles.textContainer}>
        <AppText
          weight="bold"
          style={styles.title}
        >
          Explorar tiendas
        </AppText>

        <AppText
          numberOfLines={1}
          style={styles.subtitle}
        >
          Descubre tiendas locales y apoya lo nuestro.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },

  topRow: {
    width: "100%",
    height: 78,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    /*
     * Recupera la posición original
     * del título y subtítulo.
     */
    marginBottom: -22,
  },

  logo: {
    width: 100,
    height: 48,

    /*
     * Sube un poco el logo.
     */
    transform: [
      {
        translateY: -4,
      },
    ],
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,

    /*
     * Subimos también los iconos
     * para que sigan alineados con el logo.
     */
    transform: [
      {
        translateY: -4,
      },
    ],
  },

  iconButton: {
    width: 36,
    height: 36,

    justifyContent: "center",
    alignItems: "center",
  },

  iconButtonPressed: {
    opacity: 0.55,
  },

  textContainer: {
    width: "100%",
  },

  title: {
    fontSize: 20,
    lineHeight: 26,

    color: Theme.colors.text,
  },

  subtitle: {
    marginTop: 0,

    fontSize: 13,
    lineHeight: 18,

    color:
      Theme.colors.textSecondary,
  },
});