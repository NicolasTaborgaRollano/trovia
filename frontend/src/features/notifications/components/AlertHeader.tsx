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
  Plus,
} from "lucide-react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

interface AlertHeaderProps {
  onNewAlertPress: () => void;
}

export function AlertHeader({
  onNewAlertPress,
}: AlertHeaderProps) {
  /*
   * =====================================================
   * ANIMACIÓN NUEVA ALERTA
   * =====================================================
   *
   * Zoom hacia adentro:
   * 1 -> 0.94 -> 1
   *
   * 1. El botón se encoge.
   * 2. Abre la nueva pantalla en el punto máximo.
   * 3. Regresa a su tamaño original.
   *
   * No espera a terminar el rebote
   * para ejecutar la navegación.
   * =====================================================
   */

  const buttonScale = useRef(
    new Animated.Value(1)
  ).current;

  const navigating = useRef(false);

  function handleAnimatedNewAlertPress() {
    if (navigating.current) {
      return;
    }

    navigating.current = true;

    buttonScale.stopAnimation();

    buttonScale.setValue(1);

    /*
     * PRIMERA FASE:
     * Zoom hacia adentro.
     */

    Animated.timing(
      buttonScale,
      {
        toValue: 0.94,

        duration: 110,

        easing: Easing.out(
          Easing.cubic
        ),

        useNativeDriver: true,
      }
    ).start(
      ({ finished }) => {
        if (!finished) {
          navigating.current = false;

          buttonScale.setValue(1);

          return;
        }

        /*
         * SEGUNDA FASE:
         *
         * Navegar cuando el botón
         * está en su tamaño mínimo.
         */

        onNewAlertPress();

        /*
         * TERCERA FASE:
         *
         * Recuperar el tamaño original
         * sin retrasar la navegación.
         */

        Animated.spring(
          buttonScale,
          {
            toValue: 1,

            friction: 5,

            tension: 150,

            useNativeDriver: true,
          }
        ).start(() => {
          navigating.current = false;
        });
      }
    );
  }

  return (
    <View style={styles.container}>
      {/* MISMA ZONA SUPERIOR QUE EXPLORE */}

      <View style={styles.topRow}>
        <Image
          source={require(
            "../../../../assets/images/Extras/trovia.png"
          )}
          resizeMode="contain"
          style={styles.logo}
        />
      </View>

      {/* TÍTULO + NUEVA ALERTA */}

      <View style={styles.titleRow}>
        <AppText
          weight="bold"
          style={styles.title}
        >
          Mis alertas
        </AppText>

        <Animated.View
          style={{
            transform: [
              {
                scale: buttonScale,
              },
            ],
          }}
        >
          <Pressable
            onPress={
              handleAnimatedNewAlertPress
            }
            style={({ pressed }) => [
              styles.newAlertButton,

              pressed &&
                styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Crear nueva alerta"
          >
            <Plus
              size={16}
              color={Theme.colors.white}
              strokeWidth={2.5}
            />

            <AppText
              weight="bold"
              style={
                styles.newAlertButtonText
              }
            >
              Nueva alerta
            </AppText>
          </Pressable>
        </Animated.View>
      </View>

      {/* SUBTÍTULO */}

      <AppText
        numberOfLines={1}
        style={styles.subtitle}
      >
        Sube lo que buscas y te avisaremos.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,

    backgroundColor:
      "transparent",
  },

  /*
   * MISMA ALTURA BASE
   * QUE HOME / EXPLORE
   */
  topRow: {
    width: "100%",

    height: 78,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor:
      "transparent",

    /*
     * Evita que título y subtítulo
     * bajen por la altura de 78.
     */
    marginBottom: -35,
  },

  logo: {
    width: 100,

    height: 48,

    /*
     * Misma subida que Explore.
     */
    transform: [
      {
        translateY: -10,
      },
    ],

    backgroundColor:
      "transparent",
  },

  /*
   * TÍTULO
   */
  titleRow: {
    width: "100%",

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    backgroundColor:
      "transparent",
  },

  title: {
    flex: 1,

    fontSize: 20,

    lineHeight: 26,

    color:
      Theme.colors.text,
  },

  /*
   * SUBTÍTULO
   */
  subtitle: {
    marginTop: 0,

    fontSize: 13,

    lineHeight: 18,

    color:
      Theme.colors.textSecondary,
  },

  /*
   * BOTÓN
   */
  newAlertButton: {
    height: 38,

    paddingHorizontal: 12,

    borderRadius: 10,

    backgroundColor:
      Theme.colors.primary,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 4,
  },

  newAlertButtonText: {
    fontSize: 11,

    color:
      Theme.colors.white,
  },

  buttonPressed: {
    opacity: 0.75,
  },
});