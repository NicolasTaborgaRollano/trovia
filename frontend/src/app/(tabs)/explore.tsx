import { ScrollView, StyleSheet } from "react-native";

import { Screen } from "@/components/Screen";

import { CategoryFilter } from "@/features/explore/components/CategoryFilter";
import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreSearchBar } from "@/features/explore/components/ExploreSearchBar";
import { FeaturedStoreSection } from "@/features/explore/components/FeaturedStoreSection";

export default function ExploreScreen() {
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <ExploreHeader />

        <ExploreSearchBar />

        <CategoryFilter />

        <FeaturedStoreSection />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
});