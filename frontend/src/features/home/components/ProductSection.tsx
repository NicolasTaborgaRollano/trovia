import { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { router } from "expo-router";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  productoService,
  Producto,
} from "../services/producto.services";

import { ProductCard } from "./ProductCard";

interface ProductSectionProps {
  categoria?: string;
  search?: string;
}

export function ProductSection({
  categoria = "Todas",
  search = "",
}: ProductSectionProps) {
  const [productos, setProductos] =
    useState<Producto[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  useEffect(() => {
    async function loadProductos() {
      try {
        setLoading(true);
        setError(null);

        const searchValue = search.trim();

        if (
          categoria === "Todas" &&
          !searchValue
        ) {
          const response =
            await productoService.getProductos();

          if (response.success) {
            setProductos(
              response.productos
            );
          } else {
            setError(
              "No se pudieron cargar los productos."
            );
          }

          return;
        }

        const filtros: {
          search?: string;
          categoria?: string;
          soloOfertas?: boolean;
        } = {};

        if (searchValue) {
          filtros.search = searchValue;
        }

        if (categoria === "Ofertas") {
          filtros.soloOfertas = true;
        } else if (
          categoria !== "Todas"
        ) {
          filtros.categoria = categoria;
        }

        const response =
          await productoService.getProductosFiltrados(
            filtros
          );

        if (response.success) {
          setProductos(
            response.productos
          );
        } else {
          setError(
            "No se pudieron cargar los productos."
          );
        }
      } catch (error) {
        console.error(
          "Error cargando productos:",
          error
        );

        setError(
          "No se pudieron cargar los productos."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProductos();
  }, [categoria, search]);

  function handleSeeAllPress() {
    const params: {
      search?: string;
      categoria?: string;
      ofertas?: string;
    } = {};

    const searchValue = search.trim();

    if (searchValue) {
      params.search = searchValue;
    }

    if (categoria === "Ofertas") {
      params.ofertas = "true";
    } else if (
      categoria !== "Todas"
    ) {
      params.categoria = categoria;
    }

    if (
      Object.keys(params).length === 0
    ) {
      router.push("/productos");
      return;
    }

    router.push({
      pathname: "/productos",
      params,
    });
  }

  function handleProductoPress(
    id: string
  ) {
    router.push({
      pathname: "/producto/[id]",
      params: {
        id,
      },
    });
  }

  function getTitle() {
    const searchValue = search.trim();

    if (searchValue) {
      return "Resultados";
    }

    if (categoria === "Ofertas") {
      return "Productos en oferta";
    }

    if (categoria !== "Todas") {
      return categoria;
    }

    return "Productos";
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText style={styles.title}>
          {getTitle()}
        </AppText>

        <Pressable
          onPress={handleSeeAllPress}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Ver todos los productos"
        >
          <AppText style={styles.seeAll}>
            Ver todo
          </AppText>
        </Pressable>
      </View>

      {loading && (
        <AppText style={styles.loading}>
          Cargando productos...
        </AppText>
      )}

      {!loading && error && (
        <AppText style={styles.error}>
          {error}
        </AppText>
      )}

      {!loading &&
        !error &&
        productos.length === 0 && (
          <AppText style={styles.empty}>
            No encontramos productos con
            estos filtros.
          </AppText>
        )}

      {!loading &&
        !error &&
        productos.length > 0 && (
          <View style={styles.grid}>
            {productos.map((producto) => (
              <View
                key={producto.id}
                style={styles.productItem}
              >
                <ProductCard
                  name={producto.nombre}
                  store={
                    producto.comercio
                  }
                  category={
                    producto.categoria
                  }
                  image={
                    producto.imagen_url ??
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&auto=format&fit=crop"
                  }
                  price={producto.precio}
                  offerPrice={
                    producto.precio_oferta
                  }
                  onPress={() =>
                    handleProductoPress(
                      producto.id
                    )
                  }
                />
              </View>
            ))}
          </View>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.text,
  },

  seeAll: {
    color: Theme.colors.primary,
    fontWeight: "600",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  productItem: {
    width: "48%",
    marginBottom: 16,
  },

  loading: {
    color: Theme.colors.textSecondary,
    marginBottom: 18,
  },

  error: {
    color: Theme.colors.textSecondary,
    marginBottom: 18,
  },

  empty: {
    color: Theme.colors.textSecondary,
    marginBottom: 18,
  },
});