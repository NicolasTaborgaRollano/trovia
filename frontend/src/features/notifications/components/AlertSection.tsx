import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

import { AlertCard } from "./AlertCard";
import { EmptyState } from "./EmptyState";

const alerts = [
  {
    id: "1",
    title: "Nike Air Force 1 Blancas",
    description: "Talla 42 · Color blanco · Estado nuevo o seminuevo.",
    category: "Calzado",
    status: "active" as const,
    createdAt: "Hace 2 horas",
  },
  {
    id: "2",
    title: "Chaqueta Oversize Negra",
    description: "Talla M · Estilo streetwear.",
    category: "Chaquetas",
    status: "matched" as const,
    createdAt: "Hace 1 día",
  },
];

export function AlertSection() {
  if (alerts.length === 0) {
    return <EmptyState />;
  }

  return (
    <View style={styles.container}>
      <AppText
        variant="caption"
        weight="bold"
        style={styles.title}
      >
        Tus alertas
      </AppText>

      {alerts.map((alert) => (
        <AlertCard
          key={alert.id}
          title={alert.title}
          description={alert.description}
          category={alert.category}
          status={alert.status}
          createdAt={alert.createdAt}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Theme.spacing.lg,
  },

  title: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
});