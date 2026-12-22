import { useState } from "react";

import {
  LayoutChangeEvent,
  StyleSheet,
  View,
} from "react-native";

import {
  Producto,
} from "@/features/home/services/producto.services";

import {
  StoreCategoryProductCard,
} from "./StoreCategoryProductCard";

const GRID_GAP = 14;
const MIN_CARD_WIDTH = 155;

interface StoreCategoryGridProps {
  productos: Producto[];

  favoritosIds: Set<string>;

  onProductoPress: (
    productoId: string
  ) => void;

  onFavorite: (
    productoId: string
  ) => void;

  onAddCart: (
    productoId: string
  ) => void;
}

export function StoreCategoryGrid({
  productos,
  favoritosIds,
  onProductoPress,
  onFavorite,
  onAddCart,
}: StoreCategoryGridProps) {
  const [availableWidth, setAvailableWidth] = useState(0);
  const columns = availableWidth > 0
    ? Math.min(
        4,
        Math.max(
          1,
          Math.floor(
            (availableWidth + GRID_GAP) /
              (MIN_CARD_WIDTH + GRID_GAP)
          )
        )
      )
    : 1;
  const cardWidth = availableWidth > 0
    ? (availableWidth - GRID_GAP * (columns - 1)) / columns
    : undefined;

  function handleLayout(event: LayoutChangeEvent) {
    const nextWidth = event.nativeEvent.layout.width;
    setAvailableWidth((currentWidth) =>
      currentWidth === nextWidth ? currentWidth : nextWidth
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.grid} onLayout={handleLayout}>
        {productos.map(
          (
            producto
          ) => (
            <StoreCategoryProductCard
              key={
                producto.id
              }
              producto={
                producto
              }
              cardWidth={cardWidth}
              favorito={
                favoritosIds.has(
                  producto.id
                )
              }
              onPress={() =>
                onProductoPress(
                  producto.id
                )
              }
              onFavorite={() =>
                onFavorite(
                  producto.id
                )
              }
              onAddCart={() =>
                onAddCart(
                  producto.id
                )
              }
            />
          )
        )}
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      paddingHorizontal:
        20,

      paddingBottom:
        36,
    },

    grid: {
      width:
        "100%",

      flexDirection:
        "row",

      flexWrap:
        "wrap",

      justifyContent:
        "flex-start",

      gap:
        GRID_GAP,
    },
  });
