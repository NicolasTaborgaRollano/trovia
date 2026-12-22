import {
  useCallback,
  useState,
} from "react";

import {
  ScrollView,
  StyleSheet,
} from "react-native";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  Screen,
} from "@/components/Screen";

import {
  Theme,
} from "@/theme";

import {
  favoritoService,
  FavoritoProducto,
} from "@/features/home/services/favorito.services";

import {
  EmptyFavoritesState,
} from "@/features/favoritos/components/EmptyFavoritesState";

import {
  FavoritesFullState,
} from "@/features/favoritos/components/FavoritesFullState";

import {
  FavoritesHeader,
} from "@/features/favoritos/components/FavoritesHeader";

import {
  FavoritesStatusState,
} from "@/features/favoritos/components/FavoritesStatusState";

export default function FavoritosScreen() {
  /*
   * =====================================================
   * STATE
   * =====================================================
   */

  const [
    favoritos,
    setFavoritos,
  ] = useState<
    FavoritoProducto[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(
    true
  );

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(
    null
  );

  const [
    editing,
    setEditing,
  ] = useState(
    false
  );

  const [
    removingId,
    setRemovingId,
  ] = useState<
    string | null
  >(
    null
  );

  /*
   * =====================================================
   * CARGAR FAVORITOS
   * =====================================================
   */

  const loadFavoritos =
    useCallback(
      async () => {
        try {
          setError(
            null
          );

          const response =
            await favoritoService.getFavoritos();

          if (
            response.success
          ) {
            setFavoritos(
              response.favoritos
            );

            return;
          }

          setError(
            "No se pudieron cargar tus favoritos."
          );
        } catch (error) {
          console.error(
            "Error cargando favoritos:",
            error
          );

          setError(
            "No se pudieron cargar tus favoritos."
          );
        } finally {
          setLoading(
            false
          );
        }
      },
      []
    );

  /*
   * =====================================================
   * RECARGAR AL ENTRAR A LA PANTALLA
   * =====================================================
   */

  useFocusEffect(
    useCallback(
      () => {
        setLoading(
          true
        );

        loadFavoritos();
      },
      [
        loadFavoritos,
      ]
    )
  );

  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleGoBack() {
    if (
      router.canGoBack()
    ) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  function handleProductoPress(
    productoId: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id:
          productoId,
      },
    });
  }

  function handleExplore() {
    router.push(
      "/(tabs)/explore"
    );
  }

  /*
   * =====================================================
   * EDITAR
   * =====================================================
   */

  function handleToggleEditing() {
    setEditing(
      (
        actual
      ) =>
        !actual
    );
  }

  /*
   * =====================================================
   * QUITAR FAVORITO
   * =====================================================
   */

  async function handleRemove(
    productoId: string
  ) {
    if (
      removingId
    ) {
      return;
    }

    setRemovingId(
      productoId
    );

    try {
      const response =
        await favoritoService.quitarFavorito(
          productoId
        );

      if (
        response.success
      ) {
        setFavoritos(
          (
            actuales
          ) =>
            actuales.filter(
              (
                producto
              ) =>
                producto.id !==
                productoId
            )
        );

        /*
         * Si era el último favorito,
         * salir automáticamente
         * del modo edición.
         */

        if (
          favoritos.length ===
          1
        ) {
          setEditing(
            false
          );
        }
      }
    } catch (error) {
      console.error(
        "Error quitando favorito:",
        error
      );
    } finally {
      setRemovingId(
        null
      );
    }
  }

  /*
   * =====================================================
   * DERIVADOS
   * =====================================================
   */

  const hasFavorites =
    favoritos.length >
    0;

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.container
        }
      >
        {/* =============================================
         * HEADER
         * ============================================= */}

        <FavoritesHeader
          hasFavorites={
            hasFavorites
          }
          editing={
            editing
          }
          onBack={
            handleGoBack
          }
          onToggleEditing={
            handleToggleEditing
          }
        />

        {/* =============================================
         * LOADING / ERROR
         * ============================================= */}

        <FavoritesStatusState
          loading={
            loading
          }
          error={
            error
          }
        />

        {/* =============================================
         * VACÍO
         * ============================================= */}

        {!loading &&
          !error &&
          favoritos.length ===
            0 && (
            <EmptyFavoritesState
              onExplore={
                handleExplore
              }
            />
          )}

        {/* =============================================
         * CON FAVORITOS
         * ============================================= */}

        {!loading &&
          !error &&
          favoritos.length >
            0 && (
            <FavoritesFullState
              favoritos={
                favoritos
              }
              editing={
                editing
              }
              removingId={
                removingId
              }
              onProductoPress={
                handleProductoPress
              }
              onRemove={
                handleRemove
              }
              onExplore={
                handleExplore
              }
            />
          )}
      </ScrollView>
    </Screen>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    container: {
      paddingHorizontal:
        Theme.spacing.lg,

      paddingTop:
        4,

      paddingBottom:
        36,
    },
  });