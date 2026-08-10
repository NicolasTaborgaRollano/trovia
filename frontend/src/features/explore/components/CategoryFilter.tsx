import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

const categories = [
  "Todas",
  "Ropa",
  "Calzado",
  "Chamarras",
  "Accesorios",
  "Gym",
  "Joyería",
];

export function CategoryFilter() {
  const [selected, setSelected] = useState("Todas");

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {categories.map((category) => {
          const active = selected === category;

          return (
            <Pressable
              key={category}
              style={[
                styles.chip,
                active && styles.activeChip,
              ]}
              onPress={() => setSelected(category)}
            >
              <AppText
                weight={active ? "bold" : "medium"}
                style={[
                  styles.text,
                  active && styles.activeText,
                ]}
              >
                {category}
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
    marginBottom: 24,
  },

  content: {
    paddingRight: 16,
  },

  chip: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 21,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  activeChip: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },

  text: {
    color: Theme.colors.text,
    fontSize: 14,
  },

  activeText: {
    color: Theme.colors.white,
  },
});