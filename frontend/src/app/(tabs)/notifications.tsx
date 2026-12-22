import { useState } from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { router } from "expo-router";

import {
  BellRing,
  Store,
  X,
} from "lucide-react-native";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import { AlertHeader } from "@/features/notifications/components/AlertHeader";
import { NotificationsTabs } from "@/features/notifications/components/NotificationsTabs";
import { AlertSection } from "@/features/notifications/components/AlertSection";
import { RankingSection } from "@/features/notifications/components/RankingSection";

type NotificationTab =
  | "active"
  | "history";

export default function Notifications() {
  const [
    activeTab,
    setActiveTab,
  ] = useState<NotificationTab>(
    "active"
  );

  const [
    showInfo,
    setShowInfo,
  ] = useState(true);

  function handleNewAlertPress() {
    router.push("/crear-alerta");
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        stickyHeaderHiddenOnScroll={false}
        contentContainerStyle={
          styles.container
        }
      >
        {/* HEADER */}
        <View style={styles.stickyHeader}>
          <AlertHeader
            onNewAlertPress={
              handleNewAlertPress
            }
          />
        </View>

        {/* INFO */}
        {showInfo && (
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <BellRing
                size={24}
                color={
                  Theme.colors.primary
                }
                strokeWidth={2}
              />
            </View>

            <View
              style={
                styles.infoContent
              }
            >
              <AppText
                weight="bold"
                style={
                  styles.infoTitle
                }
              >
                ¿Cómo funciona?
              </AppText>

              <AppText
                style={
                  styles.infoDescription
                }
              >
                Sube una foto o describe lo que
                buscas. Trovia te avisará cuando
                encuentre coincidencias.
              </AppText>
            </View>

            <Pressable
              onPress={() =>
                setShowInfo(false)
              }
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Cerrar información"
              style={
                styles.closeButton
              }
            >
              <X
                size={18}
                strokeWidth={1.8}
                color={
                  Theme.colors
                    .textSecondary
                }
              />
            </Pressable>
          </View>
        )}

        {/* TABS */}
        <View style={styles.tabs}>
          <NotificationsTabs
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </View>

        {/* CONTENIDO */}
        {activeTab === "active" ? (
          <>
            <AlertSection />

            <View
              style={
                styles.storesCard
              }
            >
              <View
                style={
                  styles.storesIcon
                }
              >
                <Store
                  size={27}
                  color={
                    Theme.colors.primary
                  }
                  strokeWidth={1.8}
                />
              </View>

              <View
                style={
                  styles.storesContent
                }
              >
                <AppText
                  weight="bold"
                  style={
                    styles.storesTitle
                  }
                >
                  Las tiendas te escuchan
                </AppText>

                <AppText
                  style={
                    styles.storesDescription
                  }
                >
                  Tus alertas ayudan a Trovia a
                  entender qué productos estás
                  buscando.
                </AppText>
              </View>
            </View>
          </>
        ) : (
          <RankingSection />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -10,
    paddingBottom: 36,
  },

  /*
   * HEADER
   */
  stickyHeader: {
    backgroundColor: Theme.colors.background,

    paddingTop: 0,

    paddingBottom: 8,

    zIndex: 20,
  },

  /*
   * CARD ¿CÓMO FUNCIONA?
   */
  infoCard: {
    marginTop: 10,
    marginBottom: 11,

    minHeight: 88,

    paddingHorizontal: 14,

    paddingVertical: 13,

    borderRadius: 14,

    backgroundColor:
      Theme.colors.catback,

    flexDirection: "row",

    alignItems: "center",
  },

  infoIcon: {
    width: 44,

    height: 44,

    borderRadius: 12,

    backgroundColor:
      Theme.colors.white,

    justifyContent: "center",

    alignItems: "center",

    marginRight: 12,
  },

  infoContent: {
    flex: 1,

    paddingRight: 4,
  },

  infoTitle: {
    fontSize: 14,

    lineHeight: 18,

    color:
      Theme.colors.text,

    marginBottom: 3,
  },

  infoDescription: {
    fontSize: 12,

    lineHeight: 17,

    color:
      Theme.colors.textSecondary,
  },

  closeButton: {
    width: 26,

    height: 26,

    alignSelf: "flex-start",

    marginTop: -2,

    marginRight: -4,

    justifyContent: "center",

    alignItems: "center",
  },

  /*
   * TABS
   */
  tabs: {
    marginBottom: 7,
  },

  /*
   * CARD INFERIOR
   */
  storesCard: {
    marginTop: 5,

    minHeight: 86,

    paddingHorizontal: 14,

    paddingVertical: 13,

    borderRadius: 14,

    backgroundColor:
      Theme.colors.catback,

    flexDirection: "row",

    alignItems: "center",
  },

  storesIcon: {
    width: 46,

    height: 46,

    borderRadius: 12,

    backgroundColor:
      Theme.colors.white,

    justifyContent: "center",

    alignItems: "center",

    marginRight: 12,
  },

  storesContent: {
    flex: 1,
  },

  storesTitle: {
    fontSize: 14,

    lineHeight: 18,

    color:
      Theme.colors.text,

    marginBottom: 3,
  },

  storesDescription: {
    fontSize: 12,

    lineHeight: 17,

    color:
      Theme.colors.textSecondary,
  },
});