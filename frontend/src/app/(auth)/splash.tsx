import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import {
  useEffect,
  useRef,
} from "react";

import {
  router,
} from "expo-router";

import {
  AppText,
} from "@/components/Text";

import {
  WelcomeContent,
} from "@/auth/components/WelcomeContent";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * PORTAL
 * =====================================================
 *
 * Estos dos valores mueven el punto
 * desde donde nace el portal.
 *
 * Después de verlo en pantalla podemos
 * afinar únicamente estos números.
 */

const PORTAL_OFFSET_X =
  -20;

const PORTAL_OFFSET_Y =
  -30;

/*
 * Tamaño inicial del hueco.
 */

const PORTAL_INITIAL_SIZE =
  18;

export default function SplashScreen() {
  const {
    width:
      screenWidth,

    height:
      screenHeight,
  } =
    useWindowDimensions();

  /*
   * =====================================================
   * LOGO
   * =====================================================
   */

  const logoOpacity =
    useRef(
      new Animated.Value(
        0
      )
    ).current;

  const logoScale =
    useRef(
      new Animated.Value(
        0.88
      )
    ).current;

  const logoTranslateY =
    useRef(
      new Animated.Value(
        12
      )
    ).current;

  /*
   * =====================================================
   * TÍTULO
   * =====================================================
   */

  const titleOpacity =
    useRef(
      new Animated.Value(
        0
      )
    ).current;

  const titleTranslateY =
    useRef(
      new Animated.Value(
        10
      )
    ).current;

  /*
   * =====================================================
   * SUBTÍTULO
   * =====================================================
   */

  const subtitleOpacity =
    useRef(
      new Animated.Value(
        0
      )
    ).current;

  const subtitleTranslateY =
    useRef(
      new Animated.Value(
        10
      )
    ).current;

  /*
   * =====================================================
   * DECORACIÓN
   * =====================================================
   */

  const decorationOpacity =
    useRef(
      new Animated.Value(
        0.48
      )
    ).current;

  /*
   * =====================================================
   * PORTAL
   * =====================================================
   */

  const portalOpacity =
    useRef(
      new Animated.Value(
        0
      )
    ).current;

  const portalSize =
    useRef(
      new Animated.Value(
        PORTAL_INITIAL_SIZE
      )
    ).current;

  /*
   * =====================================================
   * CENTRO DEL PORTAL
   * =====================================================
   */

  const portalCenterX =
    screenWidth /
      2 +
    PORTAL_OFFSET_X;

  const portalCenterY =
    screenHeight /
      2 +
    PORTAL_OFFSET_Y;

  /*
   * =====================================================
   * TAMAÑO FINAL
   * =====================================================
   *
   * Tiene que ser suficientemente grande
   * para cubrir incluso las esquinas
   * de la pantalla.
   */

  const finalPortalSize =
    Math.max(
      screenWidth,
      screenHeight
    ) *
    2.6;

  /*
   * =====================================================
   * CÁLCULOS ANIMADOS
   * =====================================================
   */

  const halfPortalSize =
    Animated.divide(
      portalSize,
      2
    );

  /*
   * El View del portal tiene:
   *
   * left = centro X
   * top  = centro Y
   *
   * y luego lo movemos la mitad
   * de su propio tamaño.
   */

  const portalTranslateX =
    Animated.multiply(
      halfPortalSize,
      -1
    );

  const portalTranslateY =
    Animated.multiply(
      halfPortalSize,
      -1
    );

  /*
   * =====================================================
   * WELCOME DENTRO DEL PORTAL
   * =====================================================
   *
   * Este cálculo es importante.
   *
   * Aunque el círculo cambie de tamaño,
   * Welcome siempre permanece anclado
   * a las coordenadas reales de pantalla.
   *
   * Lo único que cambia es cuánto del
   * Welcome deja ver el círculo.
   */

  const welcomeTranslateX =
    Animated.add(
      halfPortalSize,
      -portalCenterX
    );

  const welcomeTranslateY =
    Animated.add(
      halfPortalSize,
      -portalCenterY
    );

  /*
   * =====================================================
   * ANIMACIÓN
   * =====================================================
   */

  useEffect(() => {
    let mounted =
      true;

    const animation =
      Animated.sequence([
        /*
         * =================================================
         * 1. LOGO
         * =================================================
         */

        Animated.parallel([
          Animated.timing(
            logoOpacity,
            {
              toValue:
                1,

              duration:
                420,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),

          Animated.timing(
            logoScale,
            {
              toValue:
                1,

              duration:
                520,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),

          Animated.timing(
            logoTranslateY,
            {
              toValue:
                0,

              duration:
                520,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),
        ]),

        /*
         * =================================================
         * 2. TÍTULO
         * =================================================
         */

        Animated.parallel([
          Animated.timing(
            titleOpacity,
            {
              toValue:
                1,

              duration:
                300,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),

          Animated.timing(
            titleTranslateY,
            {
              toValue:
                0,

              duration:
                360,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),
        ]),

        /*
         * =================================================
         * 3. SUBTÍTULO
         * =================================================
         */

        Animated.parallel([
          Animated.timing(
            subtitleOpacity,
            {
              toValue:
                1,

              duration:
                280,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),

          Animated.timing(
            subtitleTranslateY,
            {
              toValue:
                0,

              duration:
                340,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),
        ]),

        /*
         * =================================================
         * 4. PAUSA
         * =================================================
         */

        Animated.delay(
          1000
        ),

        /*
         * =================================================
         * 5. TEXTOS DESAPARECEN
         * =================================================
         */

        Animated.parallel([
          Animated.timing(
            titleOpacity,
            {
              toValue:
                0,

              duration:
                180,

              easing:
                Easing.in(
                  Easing.quad
                ),

              useNativeDriver:
                false,
            }
          ),

          Animated.timing(
            subtitleOpacity,
            {
              toValue:
                0,

              duration:
                180,

              easing:
                Easing.in(
                  Easing.quad
                ),

              useNativeDriver:
                false,
            }
          ),
        ]),

        /*
         * =================================================
         * 6. PEQUEÑO ACERCAMIENTO
         * =================================================
         */

        Animated.parallel([
          Animated.timing(
            logoScale,
            {
              toValue:
                1.08,

              duration:
                200,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                false,
            }
          ),

          /*
           * Empieza a aparecer Welcome
           * dentro del hueco.
           */

          Animated.timing(
            portalOpacity,
            {
              toValue:
                1,

              duration:
                120,

              useNativeDriver:
                false,
            }
          ),
        ]),

        /*
         * =================================================
         * 7. ABRIR EL PORTAL
         * =================================================
         */

        Animated.parallel([
          /*
           * La ventana circular aumenta.
           */

          Animated.timing(
            portalSize,
            {
              toValue:
                finalPortalSize,

              duration:
                1100,

              easing:
                Easing.bezier(
                  0.55,
                  0,
                  0.15,
                  1
                ),

              useNativeDriver:
                false,
            }
          ),

          /*
           * Logo original desaparece
           * gradualmente detrás del portal.
           */

          Animated.sequence([
            Animated.delay(
              250
            ),

            Animated.timing(
              logoOpacity,
              {
                toValue:
                  0,

                duration:
                  420,

                easing:
                  Easing.in(
                    Easing.quad
                  ),

                useNativeDriver:
                  false,
              }
            ),
          ]),

          /*
           * Círculo decorativo desaparece.
           */

          Animated.sequence([
            Animated.delay(
              180
            ),

            Animated.timing(
              decorationOpacity,
              {
                toValue:
                  0,

                duration:
                  450,

                easing:
                  Easing.in(
                    Easing.quad
                  ),

                useNativeDriver:
                  false,
              }
            ),
          ]),
        ]),

        /*
         * =================================================
         * 8. WELCOME COMPLETO
         * =================================================
         *
         * Importante:
         *
         * No cambiamos de ruta inmediatamente.
         *
         * Durante estos milisegundos ya estás
         * viendo Welcome completo dentro del Splash.
         */

        Animated.delay(
          400
        ),
      ]);

    animation.start(
      ({
        finished,
      }) => {
        if (
          finished &&
          mounted
        ) {
          router.replace(
            "/(auth)/welcome"
          );
        }
      }
    );

    return () => {
      mounted =
        false;

      animation.stop();
    };
  }, [
    decorationOpacity,
    finalPortalSize,
    logoOpacity,
    logoScale,
    logoTranslateY,
    portalOpacity,
    portalSize,
    subtitleOpacity,
    subtitleTranslateY,
    titleOpacity,
    titleTranslateY,
  ]);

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
    >
      {/*
       * =================================================
       * FONDO DECORATIVO
       * =================================================
       */}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.backgroundCircle,

          {
            opacity:
              decorationOpacity,
          },
        ]}
      />

      {/*
       * =================================================
       * SPLASH
       * =================================================
       */}

      <View
        style={
          styles.content
        }
      >
        {/*
         * ===============================================
         * LOGO
         * ===============================================
         */}

        <Animated.Image
          source={require(
            "../../../assets/images/Extras/trovia.png"
          )}
          resizeMode="contain"
          style={[
            styles.logo,

            {
              opacity:
                logoOpacity,

              transform: [
                {
                  translateY:
                    logoTranslateY,
                },

                {
                  scale:
                    logoScale,
                },
              ],
            },
          ]}
        />

        {/*
         * ===============================================
         * TÍTULO
         * ===============================================
         */}

        <Animated.View
          style={[
            styles.titleContainer,

            {
              opacity:
                titleOpacity,

              transform: [
                {
                  translateY:
                    titleTranslateY,
                },
              ],
            },
          ]}
        >
          <AppText
            variant="h2"
            weight="bold"
            style={
              styles.title
            }
          >
            Bienvenido a Trovia
          </AppText>
        </Animated.View>

        {/*
         * ===============================================
         * SUBTÍTULO
         * ===============================================
         */}

        <Animated.View
          style={[
            styles.subtitleContainer,

            {
              opacity:
                subtitleOpacity,

              transform: [
                {
                  translateY:
                    subtitleTranslateY,
                },
              ],
            },
          ]}
        >
          <AppText
            variant="body"
            style={
              styles.subtitle
            }
          >
            Busca, descubre y encuentra
            tu estilo
          </AppText>
        </Animated.View>
      </View>

      {/*
       * =================================================
       * PORTAL
       * =================================================
       */}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.portal,

          {
            left:
              portalCenterX,

            top:
              portalCenterY,

            width:
              portalSize,

            height:
              portalSize,

            opacity:
              portalOpacity,

            transform: [
              {
                translateX:
                  portalTranslateX,
              },

              {
                translateY:
                  portalTranslateY,
              },
            ],
          },
        ]}
      >
        {/*
         * ===============================================
         * WELCOME REAL
         * ===============================================
         */}

        <Animated.View
          style={[
            styles.welcomePreview,

            {
              width:
                screenWidth,

              height:
                screenHeight,

              transform: [
                {
                  translateX:
                    welcomeTranslateX,
                },

                {
                  translateY:
                    welcomeTranslateY,
                },
              ],
            },
          ]}
        >
          <WelcomeContent
            interactive={
              false
            }
          />
        </Animated.View>
      </Animated.View>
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
      flex:
        1,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",

      overflow:
        "hidden",
    },

    /*
     * ===================================================
     * DECORACIÓN
     * ===================================================
     */

    backgroundCircle: {
      position:
        "absolute",

      width:
        310,

      height:
        310,

      borderRadius:
        155,

      backgroundColor:
        Theme.colors.catback,
    },

    /*
     * ===================================================
     * SPLASH
     * ===================================================
     */

    content: {
      width:
        "100%",

      alignItems:
        "center",

      justifyContent:
        "center",

      paddingHorizontal:
        28,

      zIndex:
        2,
    },

    /*
     * ===================================================
     * LOGO
     * ===================================================
     */

    logo: {
      width:
        250,

      height:
        105,
    },

    /*
     * ===================================================
     * TÍTULO
     * ===================================================
     */

    titleContainer: {
      marginTop:
        2,
    },

    title: {
      fontSize:
        25,

      lineHeight:
        31,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * SUBTÍTULO
     * ===================================================
     */

    subtitleContainer: {
      marginTop:
        7,
    },

    subtitle: {
      maxWidth:
        300,

      fontSize:
        14,

      lineHeight:
        20,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * PORTAL
     * ===================================================
     */

    portal: {
      position:
        "absolute",

      /*
       * Un radio enorme garantiza
       * que siempre sea circular.
       */

      borderRadius:
        9999,

      overflow:
        "hidden",

      backgroundColor:
        Theme.colors.white,

      zIndex:
        20,
    },

    /*
     * ===================================================
     * WELCOME PREVIEW
     * ===================================================
     */

    welcomePreview: {
      position:
        "absolute",

      top:
        0,

      left:
        0,
    },
  });