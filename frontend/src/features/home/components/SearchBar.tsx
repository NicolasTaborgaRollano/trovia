import { StyleSheet, TextInput, View, Pressable } from "react-native";
import { Search, SlidersHorizontal } from "lucide-react-native";

import { Theme } from "@/theme";

export function SearchBar() {
  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Search
          size={20}
          color={Theme.colors.textSecondary}
          strokeWidth={2}
        />

        <TextInput
          placeholder="¿Qué estás buscando?"
          placeholderTextColor={Theme.colors.textMuted}
          style={styles.input}
        />
      </View>

      <Pressable style={styles.filterButton}>
        <SlidersHorizontal
          size={20}
          color={Theme.colors.black}
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },

  searchContainer: {
    flex: 1,
    height: 50,
    borderRadius: 18,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  input: {
    flex: 1,
    color: Theme.colors.text,
    fontSize: 13,
    paddingVertical: 0,
  },

  filterButton: {
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});