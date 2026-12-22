import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { ChevronRight } from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";
import { Producto } from "@/features/home/services/producto.services";
import { getUniqueProductCategories, normalizeCatalogLabel } from "@/features/comercios/utils/catalog.utils";
import { ComercioProductCard } from "./ComercioProductCard";

const CARD_GAP = 14;
const MIN_CARD_WIDTH = 160;
const MAX_CARD_WIDTH = 200;

interface ComercioProductsSectionProps {
  productos: Producto[];
  loading: boolean;
  favoritosIds?: Set<string>;
  onProductoPress: (productoId: string) => void;
  onFavorite: (productoId: string) => void;
  onAddCart: (productoId: string) => void;
  onSeeAll: () => void;
}

export function ComercioProductsSection({
  productos,
  loading,
  favoritosIds = new Set<string>(),
  onProductoPress,
  onFavorite,
  onAddCart,
  onSeeAll,
}: ComercioProductsSectionProps) {
  const [availableWidth, setAvailableWidth] = useState(0);
  const cardWidth = availableWidth > 0
    ? Math.min(MAX_CARD_WIDTH, Math.max(MIN_CARD_WIDTH, availableWidth * 0.58))
    : MIN_CARD_WIDTH;

  const categoryRows = useMemo(() => {
    const categories = getUniqueProductCategories(productos);
    const rows = categories.map((category) => ({
      category,
      products: productos.filter((product) =>
        normalizeCatalogLabel(product.categoria ?? "") === normalizeCatalogLabel(category)
      ),
    }));
    const uncategorized = productos.filter(
      (product) => typeof product.categoria !== "string" || !product.categoria.trim()
    );

    if (uncategorized.length > 0) {
      rows.push({ category: "Sin categoría", products: uncategorized });
    }

    return rows;
  }, [productos]);

  function handleRowsLayout(event: LayoutChangeEvent) {
    const nextWidth = event.nativeEvent.layout.width;
    setAvailableWidth((currentWidth) =>
      currentWidth === nextWidth ? currentWidth : nextWidth
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText weight="bold" style={styles.title}>
          Productos de la tienda
        </AppText>

        <Pressable
          onPress={onSeeAll}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ver todos los productos"
        >
          <AppText weight="medium" style={styles.moreText}>
            Ver todos
          </AppText>
          <ChevronRight size={18} color={Theme.colors.primary} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={Theme.colors.primary} />
          <AppText style={styles.loadingText}>Cargando productos...</AppText>
        </View>
      ) : productos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AppText style={styles.empty}>
            Esta tienda todavía no tiene productos disponibles.
          </AppText>
        </View>
      ) : (
        <View style={styles.rows} onLayout={handleRowsLayout}>
          {categoryRows.map(({ category, products }) => (
            <View key={normalizeCatalogLabel(category)} style={styles.categoryRow}>
              <AppText weight="bold" numberOfLines={1} style={styles.categoryTitle}>
                {category}
              </AppText>

              <ScrollView
                horizontal
                nestedScrollEnabled
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.productListContent}
              >
                {products.map((producto) => (
                  <ComercioProductCard
                    key={producto.id}
                    producto={producto}
                    cardWidth={cardWidth}
                    favorito={favoritosIds.has(producto.id)}
                    onPress={() => onProductoPress(producto.id)}
                    onFavorite={() => onFavorite(producto.id)}
                    onAddCart={() => onAddCart(producto.id)}
                  />
                ))}
              </ScrollView>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginTop: 5,
    paddingHorizontal: 20,
    paddingBottom: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 0,
  },
  title: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
    fontSize: 20,
    lineHeight: 26,
    color: Theme.colors.text,
  },
  more: {
    minHeight: 44,
    paddingHorizontal: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  moreText: {
    fontSize: 12,
    color: Theme.colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  rows: {
    width: "100%",
  },
  categoryRow: {
    marginBottom: 5,
  },
  categoryTitle: {
    marginBottom: 5,
    fontSize: 16,
    lineHeight: 21,
    color: Theme.colors.text,
  },
  productListContent: {
    gap: CARD_GAP,
    paddingBottom: 0,
  },
  loading: {
    minHeight: 130,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: -20,
    color: Theme.colors.textSecondary,
  },
  emptyContainer: {
    minHeight: 130,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    maxWidth: 290,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
});
