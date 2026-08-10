import { ScrollView, StyleSheet } from "react-native";

import { Screen } from "@/components/Screen";

import { CategorySection } from "@/features/home/components/CategorySection";
import { HeroBanner } from "@/features/home/components/HeroBanner";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { SearchBar } from "@/features/home/components/SearchBar";
import { StoreSection } from "@/features/home/components/StoreSection";

export default function HomeScreen() {
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <HomeHeader />

        <SearchBar />

        <HeroBanner />

        <CategorySection />

        <StoreSection />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
});