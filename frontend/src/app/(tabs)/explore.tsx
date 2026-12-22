import { useState } from "react";

import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { Screen } from "@/components/Screen";

import { CategoryFilter } from "@/features/explore/components/CategoryFilter";
import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreSearchBar } from "@/features/explore/components/ExploreSearchBar";
import { FeaturedStoreSection } from "@/features/explore/components/FeaturedStoreSection";

const EXPLORE_BACKGROUND = "#FCFCFC";

export default function ExploreScreen() {
  const [
    categoria,
    setCategoria,
  ] = useState("Todas");

  const [
    search,
    setSearch,
  ] = useState("");

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        stickyHeaderHiddenOnScroll={false}
        contentContainerStyle={styles.container}
        style={styles.scrollView}
      >
        {/* Header */}
        <ExploreHeader />

        {/* Search */}
        <View style={styles.stickySearch}>
          <View style={styles.searchBackground}>
            <ExploreSearchBar
              value={search}
              onChange={setSearch}
            />
          </View>
        </View>

        {/* Categorías */}
        <View style={styles.categoryWrapper}>
          <CategoryFilter
            selected={categoria}
            onSelect={setCategoria}
          />
        </View>

        {/* Tiendas */}
        <View style={styles.storeWrapper}>
          <FeaturedStoreSection
            categoria={categoria}
            search={search}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: EXPLORE_BACKGROUND,
  },

  container: {
    marginTop: -6,
    paddingBottom: 30,
  },

  stickySearch: {
    backgroundColor: EXPLORE_BACKGROUND,

    zIndex: 20,

    marginTop: -10,

    paddingTop: 0,

    overflow: "hidden",
  },

  searchBackground: {
    backgroundColor: EXPLORE_BACKGROUND,

    paddingTop: 0,

    paddingBottom: 6,
  },

  categoryWrapper: {
    marginTop: 0,
  },

  storeWrapper: {
    marginTop: -22,
  },
});