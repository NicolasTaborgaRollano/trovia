import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  Clock3,
  Package,
  Truck,
  XCircle,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

export type PedidoFiltro =
  | "TODOS"
  | "ACTIVOS"
  | "PENDIENTES"
  | "CANCELADOS";

interface PedidosFiltersProps {
  selected: PedidoFiltro;

  onChange: (
    filtro: PedidoFiltro
  ) => void;

  counts: {
    todos: number;
    activos: number;
    pendientes: number;
    cancelados: number;
  };
}

export function PedidosFilters({
  selected,
  onChange,
  counts,
}: PedidosFiltersProps) {
  const filters = [
    {
      id: "TODOS" as PedidoFiltro,
      label: "Todos",
      count: counts.todos,
      icon: Package,
      color: "#4C31CE",
      background: "#F3F0FF",
      border: "#C7B7FF",
    },
    {
      id: "ACTIVOS" as PedidoFiltro,
      label: "Activos",
      count: counts.activos,
      icon: Truck,
      color: "#079557",
      background: "#EDFBF4",
      border: "#B6EAD1",
    },
    {
      id: "PENDIENTES" as PedidoFiltro,
      label: "Pendientes",
      count: counts.pendientes,
      icon: Clock3,
      color: "#DE8500",
      background: "#FFF6EA",
      border: "#F7DBAE",
    },
    {
      id: "CANCELADOS" as PedidoFiltro,
      label: "Cancelados",
      count: counts.cancelados,
      icon: XCircle,
      color: "#D92C4B",
      background: "#FFF0F3",
      border: "#F6C8D2",
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {filters.map((filter) => {
          const Icon = filter.icon;

          const isSelected =
            selected === filter.id;

          return (
            <Pressable
              key={filter.id}
              onPress={() =>
                onChange(filter.id)
              }
              accessibilityRole="button"
              accessibilityLabel={`Filtrar por ${filter.label}`}
              accessibilityState={{
                selected: isSelected,
              }}
              style={({ pressed }) => [
                styles.filter,

                {
                  backgroundColor:
                    filter.background,

                  borderColor: isSelected
                    ? filter.border
                    : "transparent",
                },

                pressed && styles.pressed,
              ]}
            >
              <Icon
                size={20}
                color={filter.color}
                strokeWidth={2}
              />

              <AppText
                weight="medium"
                style={styles.label}
              >
                {filter.label}
              </AppText>

              <View
                style={[
                  styles.countContainer,
                  {
                    backgroundColor:
                      filter.id === "TODOS"
                        ? "#E8E1FF"
                        : filter.id === "ACTIVOS"
                          ? "#DAF7E8"
                          : filter.id === "PENDIENTES"
                            ? "#FFEDD4"
                            : "#FFE0E7",
                  },
                ]}
              >
                <AppText
                  weight="bold"
                  style={[
                    styles.count,
                    {
                      color: filter.color,
                    },
                  ]}
                >
                  {filter.count}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 20,
  },

  content: {
    gap: 9,
    paddingRight: 12,
  },

  filter: {
    minHeight: 58,
    minWidth: 139,

    paddingHorizontal: 12,

    borderRadius: 19,

    borderWidth: 1.5,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    gap: 9,
  },

  label: {
    fontSize: 13,
    lineHeight: 19,

    color: "#171C2C",
  },

  countContainer: {
    minWidth: 28,
    height: 28,

    paddingHorizontal: 6,

    borderRadius: 14,

    alignItems: "center",
    justifyContent: "center",
  },

  count: {
    fontSize: 12,
    lineHeight: 17,
  },

  pressed: {
    opacity: 0.65,
  },
});