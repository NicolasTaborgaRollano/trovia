import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  ArrowLeft,
} from "lucide-react-native";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  AudienceCard,
} from "@/features/categories/components/AudienceCard";

import {
  audiences,
} from "@/features/categories/constants/categoryCatalog";

import type {
  AudienceKey,
} from "@/features/categories/constants/categoryCatalog";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export default function CategoriesScreen() {
  /*
   * =====================================================
   * VOLVER
   * =====================================================
   */

  function handleGoBack() {
    if (
      router.canGoBack()
    ) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  /*
   * =====================================================
   * ABRIR AUDIENCIA
   * =====================================================
   */

  function handleAudiencePress(
    audience: AudienceKey
  ) {
    router.push({
      pathname:
        "/categorias/[audiencia]",

      params: {
        audiencia:
          audience,
      },
    });
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.container
        }
      >
        {/*
         * ===============================================
         * BOTÓN VOLVER
         * ===============================================
         */}

        <View
          style={
            styles.topBar
          }
        >
          <Pressable
            onPress={
              handleGoBack
            }
            hitSlop={
              10
            }
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({
              pressed,
            }) => [
              styles.backButton,

              pressed &&
                styles.backButtonPressed,
            ]}
          >
            <ArrowLeft
              size={
                22
              }
              strokeWidth={
                2
              }
              color={
                Theme.colors.text
              }
            />
          </Pressable>
        </View>

        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <View
          style={
            styles.header
          }
        >
          <AppText
            style={
              styles.eyebrow
            }
          >
            TROVIA
          </AppText>

          <AppText
            style={
              styles.title
            }
          >
            Categorías
          </AppText>

          <AppText
            style={
              styles.subtitle
            }
          >
            Encuentra lo que buscas según tu estilo.
          </AppText>
        </View>

        {/*
         * ===============================================
         * AUDIENCIAS
         * ===============================================
         */}

        <View
          style={
            styles.cards
          }
        >
          {audiences.map(
            (
              audience
            ) => (
              <AudienceCard
                key={
                  audience.key
                }
                title={
                  audience.label
                }
                subtitle={
                  audience.subtitle
                }
                image={
                  audience.image
                }
                onPress={() =>
                  handleAudiencePress(
                    audience.key
                  )
                }
              />
            )
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * PANTALLA
     * ===================================================
     */

    container: {
      paddingHorizontal:
        20,

      paddingTop:
        18,

      paddingBottom:
        40,
    },

    /*
     * ===================================================
     * TOP BAR
     * ===================================================
     */

    topBar: {
      width:
        "100%",

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "flex-start",

      marginBottom:
        10,
    },

    /*
     * ===================================================
     * VOLVER
     * ===================================================
     */

    backButton: {
      width:
        42,

      height:
        42,

      borderRadius:
        21,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Theme.colors.white,

      borderWidth:
        1,

      borderColor:
        "rgba(20,20,30,0.06)",

      shadowColor:
        "#000",

      shadowOffset: {
        width:
          0,

        height:
          2,
      },

      shadowOpacity:
        0.05,

      shadowRadius:
        5,

      elevation:
        2,
    },

    backButtonPressed: {
      opacity:
        0.65,

      transform: [
        {
          scale:
            0.95,
        },
      ],
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      width:
        "100%",

      marginBottom:
        26,
    },

    eyebrow: {
      fontSize:
        11,

      lineHeight:
        14,

      fontWeight:
        "700",

      letterSpacing:
        1.4,

      color:
        Theme.colors.primary,
    },

    title: {
      marginTop:
        3,

      fontSize:
        32,

      lineHeight:
        38,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop:
        7,

      maxWidth:
        290,

      fontSize:
        14,

      lineHeight:
        20,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * TARJETAS
     * ===================================================
     */

    cards: {
      width:
        "100%",
    },
  });