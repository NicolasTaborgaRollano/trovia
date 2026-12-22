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
  ChevronRight,
  CreditCard,
  Heart,
  MapPin,
  Settings,
  Shield,
  ShoppingBag,
} from "lucide-react-native";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

const CONFIG_IMAGE = require(
  "../../assets/images/Extras/Config.png"
);

const PERFIL_BACKGROUND = require(
  "../../assets/images/Extras/Perfil.png"
);

/*
 * =====================================================
 * OPCIONES DEL MENÚ
 * =====================================================
 */

const preferenceItems = [
  {
    id: "notifications",
    label: "Notificaciones",
    description:
      "Administra tus alertas y novedades",
    icon: Bell,
    path: "/(tabs)/notifications",
  },
  {
    id: "privacy",
    label: "Privacidad y seguridad",
    description:
      "Contraseña y datos personales",
    icon: Shield,
    path: "/privacidad-seguridad",
  },
];

const shoppingItems = [
  {
    id: "addresses",
    label: "Direcciones",
    description:
      "Gestiona tus ubicaciones de entrega",
    icon: MapPin,
    path: "/direcciones",
  },
  {
    id: "payments",
    label: "Métodos de pago",
    description:
      "Consulta tus métodos vinculados",
    icon: CreditCard,
    path: "/metodos-pago",
  },
];

export default function ConfiguracionScreen() {
  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(tabs)/profile");
  }

  function navigate(path: string) {
    router.push(path as Href);
  }

  /*
   * =====================================================
   * FILAS DEL MENÚ
   * =====================================================
   */

  function renderGroup(
    items: typeof preferenceItems
  ) {
    return (
      <View style={styles.menuCard}>
        {items.map((item, index) => {
          const Icon = item.icon;

          const isLast =
            index === items.length - 1;

          return (
            <Pressable
              key={item.id}
              onPress={() =>
                navigate(item.path)
              }
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={({ pressed }) => [
                styles.menuItem,

                !isLast &&
                  styles.menuItemBorder,

                pressed &&
                  styles.pressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Icon
                  size={23}
                  color="#5631CC"
                  strokeWidth={1.9}
                />
              </View>

              <View style={styles.itemContent}>
                <AppText
                  weight="bold"
                  style={styles.itemTitle}
                  numberOfLines={1}
                >
                  {item.label}
                </AppText>

                <AppText
                  style={styles.itemDescription}
                  numberOfLines={2}
                >
                  {item.description}
                </AppText>
              </View>

              <View style={styles.chevronCircle}>
                <ChevronRight
                  size={21}
                  color="#68748B"
                  strokeWidth={2.1}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  }

  /*
   * =====================================================
   * INTERFAZ
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* =============================================
            HEADER
        ============================================= */}

        <View style={styles.header}>
          {/* FONDO DEL ENCABEZADO */}

          <Image
            source={PERFIL_BACKGROUND}
            resizeMode="cover"
            style={styles.headerBackground}
          />

          {/* IMAGEN SUPERIOR */}

          <Image
            source={CONFIG_IMAGE}
            resizeMode="contain"
            style={styles.headerImage}
          />

          {/* VOLVER */}

          <Pressable
            onPress={handleGoBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({ pressed }) => [
              styles.backButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <ArrowLeft
              size={23}
              color={Theme.colors.text}
              strokeWidth={2}
            />
          </Pressable>

          {/* TÍTULO */}

          <View style={styles.headerContent}>
            <AppText
              weight="bold"
              style={styles.title}
            >
              Configuración
            </AppText>

            <AppText
              style={styles.subtitle}
            >
              Administra las preferencias
              de tu cuenta
            </AppText>
          </View>
        </View>

        {/* =============================================
            BANNER TUS PREFERENCIAS
        ============================================= */}

        <View style={styles.heroCard}>
          <View style={styles.heroDecoration} />

          {/* ICONO */}

          <View style={styles.heroIcon}>
            <Settings
              size={33}
              color="#5430CA"
              strokeWidth={1.9}
            />
          </View>

          {/* TEXTO */}

          <View style={styles.heroContent}>
            <AppText
              weight="bold"
              style={styles.heroTitle}
            >
              Tus preferencias
            </AppText>

            <AppText
              style={styles.heroDescription}
            >
              Accede a las opciones disponibles
              actualmente en Trovia.
            </AppText>
          </View>

          {/* TELÉFONO DECORATIVO */}

          <View style={styles.phone}>
            <View style={styles.phoneNotch} />

            <View style={styles.phoneRow}>
              <View style={styles.phoneLine} />

              <View style={styles.phoneSwitch}>
                <View
                  style={styles.phoneSwitchDot}
                />
              </View>
            </View>

            <View style={styles.phoneRow}>
              <View style={styles.phoneLineShort} />

              <View style={styles.phoneSwitch}>
                <View
                  style={styles.phoneSwitchDot}
                />
              </View>
            </View>

            <View style={styles.phoneRow}>
              <View style={styles.phoneLine} />

              <View style={styles.phoneSwitchOff}>
                <View
                  style={styles.phoneSwitchDotOff}
                />
              </View>
            </View>
          </View>
        </View>

        {/* =============================================
            PREFERENCIAS
        ============================================= */}

        <AppText
          weight="bold"
          style={styles.sectionLabel}
        >
          PREFERENCIAS
        </AppText>

        {renderGroup(preferenceItems)}

        {/* =============================================
            COMPRAS Y ENTREGAS
        ============================================= */}

        <AppText
          weight="bold"
          style={styles.sectionLabel}
        >
          COMPRAS Y ENTREGAS
        </AppText>

        {renderGroup(shoppingItems)}

        {/* =============================================
            BANNER INFERIOR
        ============================================= */}

        <View style={styles.bottomBanner}>
          <View
            style={styles.bottomDecorationOne}
          />

          <View
            style={styles.bottomDecorationTwo}
          />

          {/* ICONO DECORATIVO */}

          <View style={styles.bottomIcon}>
            <ShoppingBag
              size={41}
              color="#6540DE"
              strokeWidth={1.8}
            />

            <View style={styles.heartContainer}>
              <Heart
                size={16}
                color="#6540DE"
                fill="#6540DE"
                strokeWidth={2}
              />
            </View>
          </View>

          {/* INFORMACIÓN */}

          <View style={styles.bottomContent}>
            <AppText
              weight="bold"
              style={styles.bottomTitle}
            >
              Personaliza tu experiencia
            </AppText>

            <AppText
              style={styles.bottomDescription}
            >
              Configura tus preferencias
              para una experiencia más
              rápida y cómoda.
            </AppText>
          </View>

          <ChevronRight
            size={23}
            color="#6540DE"
            strokeWidth={2.2}
          />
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

const styles = StyleSheet.create({
  scrollView: {
    marginHorizontal: -4,
  },

  container: {
    paddingHorizontal: 0,
    paddingTop: 10,
    paddingBottom: 45,
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    width: "100%",
    minHeight: 163,
    borderRadius: 8,
    marginBottom: 18,

    position: "relative",
    overflow: "hidden",
  },

  headerBackground: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },

  headerImage: {
    position: "absolute",

    width: 90,
    height: 90,

    right: 8,
    top: 25,
  },

  backButton: {
    width: 48,
    height: 48,

    borderRadius: 24,

    backgroundColor: "#F0ECFF",

    alignItems: "center",
    justifyContent: "center",
  },

  headerContent: {
    marginTop: 28,
    marginLeft: 7,
    paddingRight: 0,
  },

  title: {
    fontSize: 29,
    lineHeight: 38,

    color: Theme.colors.text,
  },

  subtitle: {
    marginTop: 5,

    fontSize: 14,
    lineHeight: 21,

    color: Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * HERO
   * ===================================================
   */

  heroCard: {
    width: "100%",

    minHeight: 137,

    paddingHorizontal: 16,
    paddingVertical: 18,

    borderRadius: 21,

    backgroundColor: "#F0EDFF",

    flexDirection: "row",
    alignItems: "center",

    overflow: "hidden",

    marginBottom: 8,
  },

  heroDecoration: {
    position: "absolute",

    width: 170,
    height: 170,

    borderRadius: 85,

    right: -76,
    bottom: -101,

    backgroundColor: "#DDD4FF",
  },

  heroIcon: {
    width: 58,
    height: 58,

    borderRadius: 17,

    backgroundColor: Theme.colors.white,

    alignItems: "center",
    justifyContent: "center",

    marginRight: 13,

    zIndex: 2,
  },

  heroContent: {
    flex: 1,

    paddingRight: 12,

    zIndex: 2,
  },

  heroTitle: {
    fontSize: 16,
    lineHeight: 23,

    color: Theme.colors.text,
  },

  heroDescription: {
    marginTop: 5,

    fontSize: 11,
    lineHeight: 17,

    color: Theme.colors.textSecondary,
  },

  /*
   * TELÉFONO DECORATIVO
   */

  phone: {
    position: "absolute",

    width: 95,
    height: 155,

    right: -24,
    top: 17,

    borderRadius: 18,

    borderWidth: 5,
    borderColor: "#9A86EF",

    backgroundColor: "#FBFAFF",

    paddingHorizontal: 9,
    paddingTop: 28,

    transform: [
      {
        rotate: "14deg",
      },
    ],
  },

  phoneNotch: {
    position: "absolute",

    width: 33,
    height: 6,

    borderRadius: 3,

    backgroundColor: "#E4DFFF",

    top: 6,
    alignSelf: "center",
  },

  phoneRow: {
    width: "100%",

    height: 28,

    flexDirection: "row",

    alignItems: "center",
    justifyContent: "space-between",

    gap: 5,
  },

  phoneLine: {
    width: 23,
    height: 7,

    borderRadius: 4,

    backgroundColor: "#E9E4FF",
  },

  phoneLineShort: {
    width: 17,
    height: 7,

    borderRadius: 4,

    backgroundColor: "#E9E4FF",
  },

  phoneSwitch: {
    width: 25,
    height: 14,

    borderRadius: 7,

    backgroundColor: "#9479ED",

    justifyContent: "center",

    paddingRight: 2,

    alignItems: "flex-end",
  },

  phoneSwitchDot: {
    width: 10,
    height: 10,

    borderRadius: 5,

    backgroundColor: Theme.colors.white,
  },

  phoneSwitchOff: {
    width: 25,
    height: 14,

    borderRadius: 7,

    backgroundColor: "#E0DAF5",

    justifyContent: "center",

    paddingLeft: 2,
  },

  phoneSwitchDotOff: {
    width: 10,
    height: 10,

    borderRadius: 5,

    backgroundColor: Theme.colors.white,
  },

  /*
   * ===================================================
   * SECCIONES
   * ===================================================
   */

  sectionLabel: {
    marginTop: 27,
    marginBottom: 13,

    fontSize: 13,
    lineHeight: 19,

    fontWeight: "700",
    letterSpacing: 1.3,

    color: "#69758B",
  },

  /*
   * ===================================================
   * TARJETAS
   * ===================================================
   */

  menuCard: {
    width: "100%",

    borderRadius: 21,

    borderWidth: 1,
    borderColor: "#E8E5F0",

    backgroundColor: Theme.colors.white,

    overflow: "hidden",

    shadowColor: "#7665AC",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,

    elevation: 1,
  },

  menuItem: {
    minHeight: 88,

    paddingHorizontal: 15,
    paddingVertical: 15,

    flexDirection: "row",
    alignItems: "center",

    gap: 13,
  },

  menuItemBorder: {
    borderBottomWidth: 1,

    borderBottomColor: "#EEEAF6",
  },

  iconContainer: {
    width: 49,
    height: 49,

    borderRadius: 16,

    backgroundColor: "#EEE9FF",

    alignItems: "center",
    justifyContent: "center",
  },

  itemContent: {
    flex: 1,
    minWidth: 0,
  },

  itemTitle: {
    fontSize: 15,
    lineHeight: 21,

    color: Theme.colors.text,
  },

  itemDescription: {
    marginTop: 4,

    fontSize: 12,
    lineHeight: 18,

    color: Theme.colors.textSecondary,
  },

  chevronCircle: {
    width: 33,
    height: 33,

    borderRadius: 17,

    backgroundColor: "#F3F0FF",

    alignItems: "center",
    justifyContent: "center",
  },

  /*
   * ===================================================
   * BANNER INFERIOR
   * ===================================================
   */

  bottomBanner: {
    width: "100%",

    minHeight: 128,

    marginTop: 28,

    paddingHorizontal: 15,
    paddingVertical: 18,

    borderRadius: 22,

    backgroundColor: "#F0EBFF",

    flexDirection: "row",
    alignItems: "center",

    gap: 13,

    overflow: "hidden",
  },

  bottomDecorationOne: {
    position: "absolute",

    width: 155,
    height: 155,

    borderRadius: 78,

    right: -80,
    top: -87,

    backgroundColor: "#F8F6FF",
  },

  bottomDecorationTwo: {
    position: "absolute",

    width: 100,
    height: 100,

    borderRadius: 50,

    left: -56,
    bottom: -58,

    backgroundColor: "#E6DCFF",
  },

  bottomIcon: {
    width: 65,
    height: 65,

    borderRadius: 22,

    backgroundColor: "#E4DAFF",

    alignItems: "center",
    justifyContent: "center",

    position: "relative",
  },

  heartContainer: {
    position: "absolute",

    bottom: 13,

    alignItems: "center",
    justifyContent: "center",
  },

  bottomContent: {
    flex: 1,
    minWidth: 0,
  },

  bottomTitle: {
    fontSize: 15,
    lineHeight: 21,

    color: Theme.colors.text,
  },

  bottomDescription: {
    marginTop: 5,

    fontSize: 12,
    lineHeight: 18,

    color: Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * INTERACCIÓN
   * ===================================================
   */

  pressed: {
    opacity: 0.65,
  },
});