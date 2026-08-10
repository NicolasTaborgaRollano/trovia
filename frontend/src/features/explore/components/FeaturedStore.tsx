import { Image, Pressable, StyleSheet, View } from "react-native";
import {
  Heart,
  MapPin,
  Star,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface FeaturedStoreProps {
  name: string;
  category: string;
  location: string;
  rating: number;
  reviews?: number;
  distance?: string;
  closesAt?: string;
  image: string;
}

export function FeaturedStore({
  name,
  category,
  location,
  rating,
  reviews = 0,
  distance = "0 km",
  closesAt = "20:00",
  image,
}: FeaturedStoreProps) {
  return (
    <Pressable style={styles.card}>
      <Image
        source={{ uri: image }}
        style={styles.image}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <AppText
            variant="title"
            weight="bold"
            numberOfLines={1}
            style={styles.title}
          >
            {name}
          </AppText>

          <Pressable style={styles.favoriteButton}>
            <Heart
              size={22}
              color={Theme.colors.textSecondary}
            />
          </Pressable>
        </View>

        <AppText
          numberOfLines={2}
          style={styles.category}
        >
          {category}
        </AppText>

        <View style={styles.ratingRow}>
          <Star
            size={15}
            fill="#4F46E5"
            color="#4F46E5"
          />

          <AppText style={styles.rating}>
            {rating.toFixed(1)} ({reviews})
          </AppText>
        </View>

        <View style={styles.locationRow}>
          <MapPin
            size={15}
            color={Theme.colors.textSecondary}
          />

          <AppText
            numberOfLines={1}
            style={styles.location}
          >
            {location}
          </AppText>
        </View>

        <View style={styles.bottomRow}>
          <AppText style={styles.distance}>
            {distance}
          </AppText>

          <AppText style={styles.open}>
            Abre hasta {closesAt}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: Theme.colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    overflow: "hidden",
    marginBottom: 16,
  },

  image: {
    width: 125,
    height: 125,
  },

  content: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  title: {
    flex: 1,
    marginRight: 1,
  },

  favoriteButton: {
    padding: 2,
  },

  category: {
    color: Theme.colors.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },

  rating: {
    color: Theme.colors.text,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },

  location: {
    flex: 1,
    color: Theme.colors.textSecondary,
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  distance: {
    color: Theme.colors.textSecondary,
  },

  open: {
    marginLeft: 8,
    color: "#22C55E",
    fontWeight: "600",
  },
});