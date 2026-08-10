import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Search, SlidersHorizontal } from "lucide-react-native";

import { Theme } from "@/theme";

export function ExploreSearchBar() {
  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Search
          size={22}
          color={Theme.colors.textSecondary}
          strokeWidth={2}
        />

        <TextInput
          style={styles.input}
          placeholder="Buscar tiendas o productos"
          placeholderTextColor={Theme.colors.textMuted}
        />

        <Pressable style={styles.filterButton}>
          <SlidersHorizontal
            size={22}
            color={Theme.colors.primary}
            strokeWidth={2}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },

  searchContainer: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    paddingLeft: 16,
    paddingRight: 8,
  },

  input: {
    flex: 1,
    marginLeft: 12,
    color: Theme.colors.text,
    fontSize: 15,
  },

  filterButton: {
    width: 35,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },
});