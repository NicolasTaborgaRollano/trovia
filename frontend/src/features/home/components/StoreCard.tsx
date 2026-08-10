import { Image, Pressable, StyleSheet, View } from "react-native";
import { Clock3, MapPin, Star } from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface StoreCardProps {
  name: string;
  category: string;
  image: string;
  rating: number;
  distance: string;
  time: string;
}

export function StoreCard({
  name,
  category,
  image,
  rating,
  distance,
  time,
}: StoreCardProps) {
  return (
    <Pressable style={styles.card}>
      <Image
        source={{ uri: image }}
        style={styles.image}
      />

      <View style={styles.content}>
        <AppText style={styles.name} numberOfLines={1}>
          {name}
        </AppText>

        <AppText style={styles.category}>
          {category}
        </AppText>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Star
              size={15}
              color="#FFC107"
              fill="#FFC107"
            />

            <AppText style={styles.infoText}>
              {rating.toFixed(1)}
            </AppText>
          </View>

          <View style={styles.infoItem}>
            <MapPin
              size={15}
              color={Theme.colors.textSecondary}
            />

            <AppText style={styles.infoText}>
              {distance}
            </AppText>
          </View>

          <View style={styles.infoItem}>
            <Clock3
              size={15}
              color={Theme.colors.textSecondary}
            />

            <AppText style={styles.infoText}>
              {time}
            </AppText>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },

  image: {
    width: "100%",
    height: 180,
  },

  content: {
    padding: 16,
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
    color: Theme.colors.text,
    marginBottom: 4,
  },

  category: {
    color: Theme.colors.textSecondary,
    marginBottom: 14,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  infoText: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },
});