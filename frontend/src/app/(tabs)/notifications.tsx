import { ScrollView, StyleSheet } from "react-native";

import { Screen } from "@/components/Screen";

import { AlertHeader } from "@/features/notifications/components/AlertHeader";
import { HeroBanner } from "@/features/notifications/components/HeroBanner";
import { NewAlertButton } from "@/features/notifications/components/NewAlertButton";
import { NotificationsTabs } from "@/features/notifications/components/NotificationsTabs";
import { AlertSection } from "@/features/notifications/components/AlertSection";
import { RankingSection } from "@/features/notifications/components/RankingSection";

export default function Notifications() {
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <AlertHeader />

        <HeroBanner />

        <NewAlertButton />

        <NotificationsTabs />

        <AlertSection />

        <RankingSection />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
});