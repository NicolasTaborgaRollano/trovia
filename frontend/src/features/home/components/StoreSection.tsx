import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import { StoreCard } from "./StoreCard";

const stores = [
  {
    id: "1",
    name: " Chamarra Nike",
    category: "Moda",
    image:
      "https://unsplash.com/es/fotos/camisa-marron-de-manga-larga-sobre-percha-blanca-Fg15LdqpWrs",
    rating: 4.8,
    distance: "0.8 km",
    time: "15-20 min",
  },
  {
    id: "2",
    name: "Zapatilla Air Force 1",
    category: "Moda",
    image:
      "ttps://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1000",
    rating: 4.9,
    distance: "1.2 km",
    time: "10-15 min",
  },
  {
    id: "3",
    name: "Polera Adidas",
    category: "Moda",
    image:
      "https://images.unsplash.com/phto-1513104890138-7c749659a591?w=1000",
    rating: 4.7,
    distance: "2.3 km",
    time: "20-30 min",
  },
];

export function StoreSection() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText style={styles.title}>
          Productos 
        </AppText>

        <Pressable>
          <AppText style={styles.seeAll}>
            Ver todo
          </AppText>
        </Pressable>
      </View>

      {stores.map((store) => (
        <StoreCard
          key={store.id}
          name={store.name}
          category={store.category}
          image={store.image}
          rating={store.rating}
          distance={store.distance}
          time={store.time}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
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
});