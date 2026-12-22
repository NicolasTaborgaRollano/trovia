import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  LinearGradient,
} from "expo-linear-gradient";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

interface WelcomeContentProps {
  interactive?: boolean;
}

export function WelcomeContent({
  interactive = true,
}: WelcomeContentProps) {
  const {
    height,
  } =
    useWindowDimensions();

  /*
   * =====================================================
   * TAMAÑOS
   * =====================================================
   */

  const previousMapHeight =
    Math.min(
      Math.max(
        height *
          0.36,
        150
      ),
      350
    );

  const mapHeight =
    Math.min(
      Math.max(
        height *
          0.44,
        390
      ),
      430
    );

  const contentHeight =
    height -
    previousMapHeight;

  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleLogin() {
    if (
      !interactive
    ) {
      return;
    }

    router.push(
      "/(auth)/login"
    );
  }

  function handleRegister() {
    if (
      !interactive
    ) {
      return;
    }

    router.push(
      "/(auth)/register"
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.container
      }
      pointerEvents={
        interactive
          ? "auto"
          : "none"
      }
    >
      {/*
       * =================================================
       * DECORACIÓN SUPERIOR IZQUIERDA
       * =================================================
       */}

      <View
        style={
          styles.topLeftCircle
        }
      />

      {/*
       * =================================================
       * DECORACIÓN SUPERIOR DERECHA
       * =================================================
       */}

      <View
        style={
          styles.topRightCircle
        }
      >
        <View
          style={
            styles.topRightCircleInner
          }
        />
      </View>

      {/*
       * =================================================
       * CONTENIDO
       * =================================================
       */}

      <ScrollView
        style={
          styles.scrollView
        }
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={
          false
        }
        bounces={
          false
        }
        scrollEnabled={
          interactive
        }
      >
        {/*
         * ===============================================
         * ZONA PRINCIPAL
         * ===============================================
         */}

        <View
          style={[
            styles.contentArea,

            {
              minHeight:
                contentHeight,
            },
          ]}
        >
          <View
            style={
              styles.mainContent
            }
          >
            {/*
             * ===========================================
             * LOGO
             * ===========================================
             */}

            <Image
              source={require(
                "../../../assets/images/Extras/trovia.png"
              )}
              style={
                styles.logo
              }
              resizeMode="contain"
            />

            {/*
             * ===========================================
             * TÍTULO
             * ===========================================
             */}

            <AppText
              variant="h1"
              weight="bold"
              style={
                styles.title
              }
            >
              Bienvenido a Trovia
            </AppText>

            {/*
             * ===========================================
             * SUBTÍTULO
             * ===========================================
             */}

            <AppText
              variant="body"
              style={
                styles.subtitle
              }
            >
              Encuentra comercios, ofertas y
              experiencias cerca de ti.
            </AppText>

            {/*
             * ===========================================
             * BOTONES
             * ===========================================
             */}

            <View
              style={
                styles.buttons
              }
            >
              <Pressable
                onPress={
                  handleLogin
                }
                disabled={
                  !interactive
                }
                style={({
                  pressed,
                }) => [
                  styles.primaryButton,

                  pressed &&
                    interactive &&
                    styles.buttonPressed,
                ]}
              >
                <AppText
                  variant="body"
                  weight="bold"
                  style={
                    styles.primaryButtonText
                  }
                >
                  Iniciar sesión
                </AppText>
              </Pressable>

              <Pressable
                onPress={
                  handleRegister
                }
                disabled={
                  !interactive
                }
                style={({
                  pressed,
                }) => [
                  styles.secondaryButton,

                  pressed &&
                    interactive &&
                    styles.buttonPressed,
                ]}
              >
                <AppText
                  variant="body"
                  weight="bold"
                  style={
                    styles.secondaryButtonText
                  }
                >
                  Registrarse
                </AppText>
              </Pressable>
            </View>
          </View>
        </View>

        {/*
         * ===============================================
         * MAPA
         * ===============================================
         */}

        <View
          style={[
            styles.mapArea,

            {
              height:
                mapHeight,
            },
          ]}
        >
          <Image
            source={require(
              "../../../assets/images/Extras/mapa.png"
            )}
            style={
              styles.mapImage
            }
            resizeMode="cover"
          />

          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(255,255,255,1)",
              "rgba(255,255,255,0.96)",
              "rgba(255,255,255,0.82)",
              "rgba(255,255,255,0.55)",
              "rgba(255,255,255,0.28)",
              "rgba(255,255,255,0)",
            ]}
            locations={[
              0,
              0.15,
              0.32,
              0.52,
              0.72,
              1,
            ]}
            style={
              styles.mapFade
            }
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * PANTALLA
     * ===================================================
     */

    container: {
      flex: 1,

      width:
        "100%",

      backgroundColor:
        Theme.colors.white,

      overflow:
        "hidden",
    },

    scrollView: {
      flex: 1,

      width:
        "100%",
    },

    scrollContent: {
      width:
        "100%",

      flexGrow: 1,
    },

    /*
     * ===================================================
     * DECORACIONES
     * ===================================================
     */

    topLeftCircle: {
      position:
        "absolute",

      top: 20,

      left: -65,

      width: 145,

      height: 145,

      borderRadius: 73,

      backgroundColor:
        Theme.colors.catback,

      opacity: 0.75,

      zIndex: 1,
    },

    topRightCircle: {
      position:
        "absolute",

      top: 58,

      right: -130,

      width: 230,

      height: 230,

      borderRadius: 115,

      backgroundColor:
        Theme.colors.catback,

      opacity: 0.75,

      justifyContent:
        "center",

      alignItems:
        "center",

      zIndex: 1,
    },

    topRightCircleInner: {
      width: 145,

      height: 145,

      borderRadius: 73,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * ZONA CENTRAL
     * ===================================================
     */

    contentArea: {
      width:
        "100%",

      justifyContent:
        "flex-end",

      alignItems:
        "center",

      paddingTop: 90,

      paddingBottom: 12,

      zIndex: 5,
    },

    mainContent: {
      width:
        "100%",

      paddingHorizontal:
        30,

      alignItems:
        "center",
    },

    /*
     * ===================================================
     * LOGO
     * ===================================================
     */

    logo: {
      width: 135,

      height: 60,

      marginBottom: -5,
    },

    /*
     * ===================================================
     * TEXTOS
     * ===================================================
     */

    title: {
      fontSize: 24,

      lineHeight: 29,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop: 6,

      maxWidth: 300,

      fontSize: 14,

      lineHeight: 20,

      textAlign:
        "center",

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * BOTONES
     * ===================================================
     */

    buttons: {
      width:
        "100%",

      maxWidth: 345,

      marginTop: 24,

      gap: 8,
    },

    primaryButton: {
      width:
        "100%",

      minHeight: 48,

      paddingHorizontal: 22,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.primary,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    primaryButtonText: {
      fontSize: 14,

      color:
        Theme.colors.white,
    },

    secondaryButton: {
      width:
        "100%",

      minHeight: 48,

      paddingHorizontal: 22,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.white,

      borderWidth: 2,

      borderColor:
        Theme.colors.primary,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    secondaryButtonText: {
      fontSize: 14,

      color:
        Theme.colors.primary,
    },

    buttonPressed: {
      opacity: 0.72,

      transform: [
        {
          scale: 0.99,
        },
      ],
    },

    /*
     * ===================================================
     * MAPA
     * ===================================================
     */

    mapArea: {
      width:
        "100%",

      marginTop: -10,

      flexShrink: 0,

      overflow:
        "hidden",

      backgroundColor:
        Theme.colors.white,
    },

    mapImage: {
      width:
        "100%",

      height:
        "100%",
    },

    mapFade: {
      position:
        "absolute",

      top: 0,

      left: 0,

      right: 0,

      height: 120,
    },
  });