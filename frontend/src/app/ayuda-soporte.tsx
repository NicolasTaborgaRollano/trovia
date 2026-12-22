import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  type Href,
} from "expo-router";

import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  LockKeyhole,
  Package,
} from "lucide-react-native";

import {
  useState,
} from "react";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

const PERFIL_BACKGROUND = require(
  "../../assets/images/Extras/Perfil.png"
);

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const faqItems: FaqItem[] = [
  {
    id: "orders",
    question:
      "¿Dónde puedo ver mis pedidos?",
    answer:
      "Puedes consultar tus pedidos desde Perfil > Mis pedidos. Allí encontrarás el estado y detalle de cada compra.",
  },
  {
    id: "tracking",
    question:
      "¿Dónde veo el seguimiento de una entrega?",
    answer:
      "Cuando un pedido tiene seguimiento disponible, puedes abrirlo desde Mis pedidos para consultar su estado y la información de entrega.",
  },
  {
    id: "addresses",
    question:
      "¿Cómo cambio mi dirección principal?",
    answer:
      "Ve a Perfil > Mis direcciones y selecciona Usar como principal en la dirección que quieras utilizar.",
  },
  {
    id: "payments",
    question:
      "¿Trovia guarda los datos completos de mi tarjeta?",
    answer:
      "No. Trovia no almacena el número completo de una tarjeta ni su código CVV.",
  },
  {
    id: "password",
    question:
      "¿Cómo cambio mi contraseña?",
    answer:
      "Ve a Perfil > Privacidad y seguridad > Cambiar contraseña. Necesitarás ingresar tu contraseña actual.",
  },
];

export default function AyudaSoporteScreen() {
  const [
    expandedId,
    setExpandedId,
  ] = useState<string | null>(
    null
  );

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(
      "/(tabs)/profile"
    );
  }

  function navigate(
    path: string
  ) {
    router.push(
      path as Href
    );
  }

  function toggleFaq(
    id: string
  ) {
    setExpandedId(
      (current) =>
        current === id
          ? null
          : id
    );
  }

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
        <View
          style={
            styles.header
          }
        >
          <Pressable
            onPress={
              handleGoBack
            }
            style={({
              pressed,
            }) => [
              styles.backButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <ArrowLeft
              size={22}
              color={
                Theme.colors.text
              }
            />
          </Pressable>

          <View
            style={
              styles.headerContent
            }
          >
            <AppText
              style={
                styles.title
              }
            >
              Ayuda y soporte
            </AppText>

            <AppText
              style={
                styles.subtitle
              }
            >
              Encuentra respuestas y accesos rápidos
            </AppText>
          </View>
        </View>

        <View
          style={
            styles.heroCard
          }
        >
          <Image
            source={PERFIL_BACKGROUND}
            resizeMode="cover"
            style={styles.heroBackground}
          />

          <View
            style={
              styles.heroIcon
            }
          >
            <CircleHelp
              size={26}
              color="#4931CE"
            />
          </View>

          <AppText
            style={
              styles.heroTitle
            }
          >
            ¿En qué podemos ayudarte?
          </AppText>

          <AppText
            style={
              styles.heroDescription
            }
          >
            Revisa las preguntas frecuentes o entra directamente a la sección relacionada con tu consulta.
          </AppText>
        </View>

        <AppText
          style={
            styles.sectionLabel
          }
        >
          ACCESOS RÁPIDOS
        </AppText>

        <View
          style={
            styles.card
          }
        >
          <Pressable
            onPress={() =>
              navigate(
                "/pedidos"
              )
            }
            style={({
              pressed,
            }) => [
              styles.quickItem,
              styles.itemBorder,

              pressed &&
                styles.pressed,
            ]}
          >
            <View
              style={
                styles.iconContainer
              }
            >
              <Package
                size={20}
                color="#4931CE"
              />
            </View>

            <View
              style={
                styles.quickContent
              }
            >
              <AppText
                style={
                  styles.quickTitle
                }
              >
                Mis pedidos
              </AppText>

              <AppText
                style={
                  styles.quickDescription
                }
              >
                Consulta compras y entregas
              </AppText>
            </View>

            <ChevronRight
              size={20}
              color={
                Theme.colors.textMuted
              }
            />
          </Pressable>

          <Pressable
            onPress={() =>
              navigate(
                "/(tabs)/notifications"
              )
            }
            style={({
              pressed,
            }) => [
              styles.quickItem,
              styles.itemBorder,

              pressed &&
                styles.pressed,
            ]}
          >
            <View
              style={
                styles.iconContainer
              }
            >
              <Bell
                size={20}
                color="#4931CE"
              />
            </View>

            <View
              style={
                styles.quickContent
              }
            >
              <AppText
                style={
                  styles.quickTitle
                }
              >
                Alertas
              </AppText>

              <AppText
                style={
                  styles.quickDescription
                }
              >
                Revisa tus notificaciones
              </AppText>
            </View>

            <ChevronRight
              size={20}
              color={
                Theme.colors.textMuted
              }
            />
          </Pressable>

          <Pressable
            onPress={() =>
              navigate(
                "/privacidad-seguridad"
              )
            }
            style={({
              pressed,
            }) => [
              styles.quickItem,

              pressed &&
                styles.pressed,
            ]}
          >
            <View
              style={
                styles.iconContainer
              }
            >
              <LockKeyhole
                size={20}
                color="#4931CE"
              />
            </View>

            <View
              style={
                styles.quickContent
              }
            >
              <AppText
                style={
                  styles.quickTitle
                }
              >
                Cuenta y seguridad
              </AppText>

              <AppText
                style={
                  styles.quickDescription
                }
              >
                Contraseña y datos personales
              </AppText>
            </View>

            <ChevronRight
              size={20}
              color={
                Theme.colors.textMuted
              }
            />
          </Pressable>
        </View>

        <AppText
          style={
            styles.sectionLabel
          }
        >
          PREGUNTAS FRECUENTES
        </AppText>

        <View
          style={
            styles.card
          }
        >
          {faqItems.map(
            (
              item,
              index
            ) => {
              const expanded =
                expandedId ===
                item.id;

              const isLast =
                index ===
                faqItems.length -
                  1;

              return (
                <View
                  key={
                    item.id
                  }
                  style={[
                    !isLast &&
                      styles.itemBorder,
                  ]}
                >
                  <Pressable
                    onPress={() =>
                      toggleFaq(
                        item.id
                      )
                    }
                    style={({
                      pressed,
                    }) => [
                      styles.faqButton,

                      pressed &&
                        styles.pressed,
                    ]}
                  >
                    <AppText
                      style={
                        styles.faqQuestion
                      }
                    >
                      {
                        item.question
                      }
                    </AppText>

                    {expanded ? (
                      <ChevronUp
                        size={18}
                        color={
                          Theme.colors.textMuted
                        }
                      />
                    ) : (
                      <ChevronDown
                        size={18}
                        color={
                          Theme.colors.textMuted
                        }
                      />
                    )}
                  </Pressable>

                  {expanded ? (
                    <View
                      style={
                        styles.faqAnswerContainer
                      }
                    >
                      <AppText
                        style={
                          styles.faqAnswer
                        }
                      >
                        {
                          item.answer
                        }
                      </AppText>
                    </View>
                  ) : null}
                </View>
              );
            }
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles =
  StyleSheet.create({
    container: {
      padding: 0,
      paddingBottom: 40,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 22,
    },

    backButton: {
      width: 44,
      height: 44,

      borderRadius: 22,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 12,
    },

    headerContent: {
      flex: 1,
    },

    title: {
      fontSize: 22,
      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop: 3,

      fontSize: 11,

      color:
        Theme.colors.textSecondary,
    },

    heroCard: {
      padding: 22,

      borderRadius: 20,
      position: "relative",
      overflow: "hidden",

      alignItems:
        "center",

      marginBottom: 24,
    },

    heroBackground: {
      ...StyleSheet.absoluteFill,
      width: "100%",
      height: "100%",
    },

    heroIcon: {
      width: 56,
      height: 56,

      borderRadius: 18,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginBottom: 12,
    },

    heroTitle: {
      fontSize: 16,
      fontWeight: "700",

      color:
        Theme.colors.text,

      textAlign: "center",
    },

    heroDescription: {
      maxWidth: 300,

      marginTop: 6,

      fontSize: 11,
      lineHeight: 17,

      color:
        Theme.colors.textSecondary,

      textAlign: "center",
    },

    sectionLabel: {
      marginLeft: 4,
      marginBottom: 8,

      fontSize: 11,
      fontWeight: "700",

      letterSpacing: 0.8,

      color:
        Theme.colors.textSecondary,
    },

    card: {
      marginBottom: 22,

      borderRadius: 20,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      backgroundColor:
        Theme.colors.white,

      overflow: "hidden",
    },

    quickItem: {
      minHeight: 72,

      paddingHorizontal: 16,
      paddingVertical: 12,

      flexDirection: "row",

      alignItems:
        "center",
    },

    iconContainer: {
      width: 42,
      height: 42,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 13,
    },

    quickContent: {
      flex: 1,

      marginRight: 10,
    },

    quickTitle: {
      fontSize: 14,
      fontWeight: "600",

      color:
        Theme.colors.text,
    },

    quickDescription: {
      marginTop: 2,

      fontSize: 11,

      color:
        Theme.colors.textSecondary,
    },

    itemBorder: {
      borderBottomWidth: 1,

      borderBottomColor:
        Theme.colors.border,
    },

    faqButton: {
      minHeight: 64,

      paddingHorizontal: 16,
      paddingVertical: 14,

      flexDirection: "row",

      alignItems:
        "center",
    },

    faqQuestion: {
      flex: 1,

      paddingRight: 12,

      fontSize: 12,
      fontWeight: "600",

      color:
        Theme.colors.text,
    },

    faqAnswerContainer: {
      paddingHorizontal: 16,

      paddingBottom: 16,
    },

    faqAnswer: {
      fontSize: 11,
      lineHeight: 17,

      color:
        Theme.colors.textSecondary,
    },

    pressed: {
      opacity: 0.65,
    },
  });