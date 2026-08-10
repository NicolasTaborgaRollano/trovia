import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text/AppText";

import { FeaturedStore } from "./FeaturedStore";

const stores = [
  {
    id: "1",
    name: "Urban Store",
    category: "Moda urbana para todos los estilos.",
    location: "Equipetrol, Santa Cruz",
    rating: 4.8,
    reviews: 230,
    distance: "0.3 km",
    closesAt: "20:00",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80",
  },
  {
    id: "2",
    name: "Nike",
    category: "Todo para entrenamiento y running.",
    location: "Ventura Mall",
    rating: 4.9,
    reviews: 412,
    distance: "1.2 km",
    closesAt: "21:00",
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&q=80",
  },
  {
    id: "3",
    name: "H&M",
    category: "Moda casual para mujer y hombre.",
    location: "Las Brisas",
    rating: 4.7,
    reviews: 186,
    distance: "2.1 km",
    closesAt: "20:30",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80",
  },
];

export function FeaturedStoreSection() {
  return (
    <View style={styles.container}>
      <AppText
        variant="h2"
        weight="bold"
        style={styles.title}
      >
        Tiendas destacadas
      </AppText>

      <AppText
        variant="body"
        style={styles.subtitle}
      >
        Descubre las favoritas de la comunidad.
      </AppText>

      <View style={styles.list}>
        {stores.map((store) => (
          <FeaturedStore
            key={store.id}
            name={store.name}
            category={store.category}
            location={store.location}
            rating={store.rating}
            reviews={store.reviews}
            distance={store.distance}
            closesAt={store.closesAt}
            image={store.image}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 24,
  },

  title: {
    marginBottom: 4,
  },

  subtitle: {
    marginBottom: 20,
  },

  list: {
    gap: 16,
  },
});