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

import {
  router,
} from "expo-router";

import {
  Heart,
  ShoppingCart,
} from "lucide-react-native";

import {
  Theme,
} from "@/theme";

export function HomeHeader() {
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
            useNativeDriver: false,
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
            useNativeDriver: false,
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
            useNativeDriver: false,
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
            useNativeDriver: false,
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
            onPress={
              handleFavoritosPress
            }
            accessibilityRole="button"
            accessibilityLabel="Ver favoritos"
            hitSlop={10}
            style={({ pressed }) => [
              styles.iconButton,

              pressed &&
                styles.iconButtonPressed,
            ]}
          >
            <Heart
              size={20}
              color={
                Theme.colors.text
              }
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
            onPress={
              handleCarritoPress
            }
            accessibilityRole="button"
            accessibilityLabel="Ver carrito"
            hitSlop={10}
            style={({ pressed }) => [
              styles.iconButton,

              pressed &&
                styles.iconButtonPressed,
            ]}
          >
            <ShoppingCart
              size={20}
              color={
                Theme.colors.text
              }
              strokeWidth={2}
            />
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",

    height: 78,

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    marginBottom: 4,
  },

  /*
   * Logo horizontal similar
   * al diseño de referencia.
   */
  logo: {
    width: 100,
    height: 48,

    marginLeft: 0,
  },

  actions: {
    flexDirection: "row",

    alignItems: "center",

    gap: 0,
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
});