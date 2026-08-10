import { ScrollView, StyleSheet, Pressable, View } from "react-native";
import {
  Utensils,
  Coffee,
  ShoppingBag,
  Shirt,
  Dumbbell,
  Pizza,
  Badge,
  ShoppingCart,
  BotOffIcon,
  Footprints,
  Gem,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

const categories = [
  {
    id: "1",
    title: "Ropa",
    icon: Shirt,
  },
  {
    id: "2",
    title: "Calzado",
    icon: Footprints,
  },
  {
    id: "3",
    title: "Chamarras",
    icon: Shirt,
  },
  {
    id: "4",
    title: "Accesorios",
    icon: ShoppingBag,
  },
  {
    id: "5",
    title: "Gym",
    icon: Dumbbell,
  },
  {
    id: "6",
    title: "Joyeria",
    icon: Gem,
  },
];

export function CategorySection() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText style={styles.title}>Categorías</AppText>

        <Pressable>
          <AppText style={styles.seeAll}>Ver todo</AppText>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <Pressable
              key={category.id}
              style={styles.card}
            >
              <View style={styles.iconContainer}>
                <Icon
                  size={26}
                  color={Theme.colors.primary}
                />
              </View>

              <AppText style={styles.name}>
                {category.title}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.text,
  },

  seeAll: {
    color: Theme.colors.primary,
    fontWeight: "600",
  },

  list: {
    paddingRight: 16,
  },

  card: {
    width: 92,
    alignItems: "center",
    marginRight: 8,
  },

  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 50,
    backgroundColor: Theme.colors.catback,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 5,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },

  name: {
    textAlign: "center",
    fontSize: 13,
    color: Theme.colors.text,
  },
});