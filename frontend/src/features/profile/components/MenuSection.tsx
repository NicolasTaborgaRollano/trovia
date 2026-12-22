import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  type Href,
} from "expo-router";

import {
  Bell,
  ChevronRight,
  CreditCard,
  HelpCircle,
  MapPin,
  Package,
  Settings,
  Shield,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

import {
  useAuth,
} from "@/store/AuthContext";

const COLORS = {
  purple: "#5530D9",
  purpleBackground: "#F2EDFF",

  blue: "#2478D4",
  blueBackground: "#EAF3FF",

  green: "#11A67C",
  greenBackground: "#E4FBF3",

  pink: "#BF2BC9",
  pinkBackground: "#FCEBFB",

  orange: "#CD612C",
  orangeBackground: "#FFF0E9",
};

const accountItems = [
  {
    id: "orders",
    label: "Mis pedidos",
    description:
      "Consulta el estado de tus compras",
    icon: Package,
    color: COLORS.purple,
    background: COLORS.purpleBackground,
  },
  {
    id: "addresses",
    label: "Mis direcciones",
    description:
      "Gestiona tus direcciones de envío",
    icon: MapPin,
    color: COLORS.blue,
    background: COLORS.blueBackground,
  },
  {
    id: "payments",
    label: "Métodos de pago",
    description:
      "Administra tus métodos de pago",
    icon: CreditCard,
    color: COLORS.green,
    background: COLORS.greenBackground,
  },
];

const preferenceItems = [
  {
    id: "notifications",
    label: "Notificaciones",
    description:
      "Alertas y novedades de Trovia",
    icon: Bell,
    color: COLORS.pink,
    background: COLORS.pinkBackground,
  },
  {
    id: "privacy",
    label: "Privacidad y seguridad",
    description:
      "Protege tu cuenta y tus datos",
    icon: Shield,
    color: COLORS.blue,
    background: COLORS.blueBackground,
  },
  {
    id: "settings",
    label: "Configuración",
    description:
      "Preferencias de la aplicación",
    icon: Settings,
    color: COLORS.orange,
    background: COLORS.orangeBackground,
  },
];

const supportItems = [
  {
    id: "help",
    label: "Ayuda y soporte",
    description:
      "¿Necesitas ayuda?",
    icon: HelpCircle,
    color: COLORS.purple,
    background: COLORS.purpleBackground,
  },
];

type MenuItem =
  | (typeof accountItems)[number]
  | (typeof preferenceItems)[number]
  | (typeof supportItems)[number];

export function MenuSection() {
  const { user } = useAuth();

  function navigate(
    path: string
  ) {
    router.push(
      path as Href
    );
  }

  function handleItemPress(
    id: string
  ) {
    switch (id) {
      case "orders":
        navigate("/pedidos");
        return;

      case "addresses":
        navigate("/direcciones");
        return;

      case "payments":
        navigate("/metodos-pago");
        return;

      case "notifications":
        if (!user?.id) {
          return;
        }

        router.push({
          pathname: "/notificaciones/[id]",
          params: {
            id: user.id,
          },
        });
        return;

      case "privacy":
        navigate("/privacidad-seguridad");
        return;

      case "settings":
        navigate("/configuracion");
        return;

      case "help":
        navigate("/ayuda-soporte");
        return;

      default:
        return;
    }
  }

  function renderItem(
    item: MenuItem,
    index: number,
    total: number
  ) {
    const Icon = item.icon;

    const isLast =
      index === total - 1;

    return (
      <Pressable
        key={item.id}
        onPress={() =>
          handleItemPress(item.id)
        }
        accessibilityRole="button"
        accessibilityLabel={item.label}
        style={({ pressed }) => [
          styles.item,

          !isLast &&
            styles.itemBorder,

          pressed &&
            styles.itemPressed,
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor:
                item.background,
            },
          ]}
        >
          <Icon
            size={22}
            color={item.color}
            strokeWidth={2}
          />
        </View>

        <View style={styles.textContainer}>
          <AppText
            weight="bold"
            style={styles.itemLabel}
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

        <ChevronRight
          size={21}
          color="#8990A2"
          strokeWidth={2}
        />
      </Pressable>
    );
  }

  function renderGroup(
    title: string,
    subtitle: string,
    items: MenuItem[]
  ) {
    return (
      <View style={styles.group}>
        <View style={styles.groupHeader}>
          <AppText
            weight="bold"
            style={styles.groupTitle}
          >
            {title}
          </AppText>

          <AppText
            style={styles.groupSubtitle}
          >
            {subtitle}
          </AppText>
        </View>

        <View style={styles.card}>
          {items.map(
            (item, index) =>
              renderItem(
                item,
                index,
                items.length
              )
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderGroup(
        "Tu cuenta",
        "Todo lo que necesitas en un solo lugar",
        accountItems
      )}

      {renderGroup(
        "Preferencias",
        "Personaliza tu experiencia",
        preferenceItems
      )}

      {renderGroup(
        "Soporte",
        "Estamos para ayudarte",
        supportItems
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",

    paddingHorizontal: 10,
  },

  group: {
    width: "100%",

    marginBottom: 24,
  },

  groupHeader: {
    marginBottom: 12,
  },

  groupTitle: {
    fontSize: 21,

    lineHeight: 28,

    color: Theme.colors.text,
  },

  groupSubtitle: {
    marginTop: 2,

    fontSize: 13,

    lineHeight: 19,

    color: Theme.colors.textSecondary,
  },

  card: {
    width: "100%",

    backgroundColor: Theme.colors.white,

    borderRadius: 20,

    borderWidth: 1,

    borderColor: "#E9E6F0",

    overflow: "hidden",
  },

  item: {
    width: "100%",

    minHeight: 75,

    paddingHorizontal: 12,

    paddingVertical: 11,

    flexDirection: "row",

    alignItems: "center",

    gap: 12,
  },

  itemBorder: {
    borderBottomWidth: 1,

    borderBottomColor: "#EFEDF4",
  },

  itemPressed: {
    backgroundColor: "#F9F7FF",
  },

  iconContainer: {
    width: 43,

    height: 43,

    borderRadius: 13,

    alignItems: "center",

    justifyContent: "center",
  },

  textContainer: {
    flex: 1,

    minWidth: 0,
  },

  itemLabel: {
    fontSize: 14,

    lineHeight: 20,

    color: Theme.colors.text,

    marginBottom: 2,
  },

  itemDescription: {
    fontSize: 11,

    lineHeight: 16,

    color: Theme.colors.textSecondary,
  },
});