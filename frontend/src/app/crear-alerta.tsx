import { useState } from "react";

import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  router,
} from "expo-router";

import * as ImagePicker from "expo-image-picker";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

import {
  alertaService,
} from "@/features/notifications/services/alerta.services";

import {
  Categoria,
} from "@/features/home/services/categoria.services";

import {
  CreateAlertHeader,
} from "@/features/create-alert/components/CreateAlertHeader";

import {
  CreateAlertHero,
} from "@/features/create-alert/components/CreateAlertHero";

import {
  AlertSearchField,
} from "@/features/create-alert/components/AlertSearchField";

import {
  AlertPhotoPicker,
} from "@/features/create-alert/components/AlertPhotoPicker";

import {
  AlertCategoryField,
} from "@/features/create-alert/components/AlertCategoryField";

import {
  AlertPriceField,
} from "@/features/create-alert/components/AlertPriceField";

import {
  AlertOfferToggle,
} from "@/features/create-alert/components/AlertOfferToggle";

import {
  CreateAlertButton,
} from "@/features/create-alert/components/CreateAlertButton";

export default function CrearAlertaScreen() {
  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    precioMax,
    setPrecioMax,
  ] = useState("");

  const [
    soloOfertas,
    setSoloOfertas,
  ] = useState(false);

  const [
    categoria,
    setCategoria,
  ] = useState<
    Categoria | null
  >(null);

  const [
    imagen,
    setImagen,
  ] =
    useState<
      ImagePicker.ImagePickerAsset | null
    >(null);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(null);

  /*
   * =====================================================
   * CREAR ALERTA
   * =====================================================
   */

  async function handleGuardar() {
    const busquedaLimpia =
      busqueda.trim();

    if (!busquedaLimpia) {
      setError(
        "Escribe qué producto estás buscando."
      );

      return;
    }

    let precio:
      | number
      | null = null;

    if (
      precioMax.trim()
    ) {
      precio =
        Number(
          precioMax.replace(
            ",",
            "."
          )
        );

      if (
        Number.isNaN(
          precio
        ) ||
        precio < 0
      ) {
        setError(
          "El precio máximo no es válido."
        );

        return;
      }
    }

    try {
      setLoading(
        true
      );

      setError(
        null
      );

      let imagenUrl:
        | string
        | null = null;

      if (imagen) {
        imagenUrl =
          await alertaService.subirImagen(
            {
              uri:
                imagen.uri,

              fileName:
                imagen.fileName,

              mimeType:
                imagen.mimeType,
            }
          );
      }

      await alertaService.crearAlerta(
        {
          busqueda:
            busquedaLimpia,

          categoria_id:
            categoria?.id ??
            null,

          precio_max:
            precio,

          solo_ofertas:
            soloOfertas,

          imagen_url:
            imagenUrl,
        }
      );

      router.replace(
        "/(tabs)/notifications"
      );
    } catch (err) {
      console.error(
        "Error creando alerta:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No pudimos crear la alerta. Inténtalo nuevamente."
      );
    } finally {
      setLoading(
        false
      );
    }
  }

  /*
   * =====================================================
   * FOTO
   * =====================================================
   */

  function handlePhotoError(
    message: string
  ) {
    setError(
      message || null
    );
  }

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
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={
          styles.container
        }
      >
        {/*
         * =============================================
         * HEADER
         * =============================================
         */}

        <CreateAlertHeader />

        {/*
         * =============================================
         * HERO
         * =============================================
         */}

        <View
          style={
            styles.heroSection
          }
        >
          <CreateAlertHero />
        </View>

        {/*
         * =============================================
         * BÚSQUEDA
         * =============================================
         */}

        <View
          style={
            styles.searchSection
          }
        >
          <AlertSearchField
            value={
              busqueda
            }
            onChange={
              setBusqueda
            }
          />
        </View>

        {/*
         * =============================================
         * FOTO
         * =============================================
         */}

        <View
          style={
            styles.photoSection
          }
        >
          <AlertPhotoPicker
            image={
              imagen
            }
            onChange={
              setImagen
            }
            onError={
              handlePhotoError
            }
          />
        </View>

        {/*
         * =============================================
         * CATEGORÍA
         * =============================================
         */}

        <View
          style={
            styles.categorySection
          }
        >
          <AlertCategoryField
            value={
              categoria
            }
            onChange={
              setCategoria
            }
          />
        </View>

        {/*
         * =============================================
         * PRECIO
         * =============================================
         */}

        <View
          style={
            styles.priceSection
          }
        >
          <AlertPriceField
            value={
              precioMax
            }
            onChange={
              setPrecioMax
            }
          />
        </View>

        {/*
         * =============================================
         * SOLO OFERTAS
         * =============================================
         */}

        <View
          style={
            styles.offerSection
          }
        >
          <AlertOfferToggle
            value={
              soloOfertas
            }
            onChange={
              setSoloOfertas
            }
          />
        </View>

        {/*
         * =============================================
         * ERROR
         * =============================================
         */}

        {error ? (
          <View
            style={
              styles.errorContainer
            }
          >
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={19}
              color={
                Theme.colors.error
              }
            />

            <AppText
              variant="small"
              style={
                styles.errorText
              }
            >
              {
                error
              }
            </AppText>
          </View>
        ) : null}

        {/*
         * =============================================
         * BOTÓN
         * =============================================
         */}

        <View
          style={
            styles.buttonSection
          }
        >
          <CreateAlertButton
            loading={
              loading
            }
            onPress={
              handleGuardar
            }
          />
        </View>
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
    /*
     * ===================================================
     * GENERAL
     * ===================================================
     */

    container: {
      paddingTop: 0,

      paddingBottom: 4,
    },

    /*
     * ===================================================
     * ESPACIADO ENTRE BLOQUES
     * ===================================================
     */

    heroSection: {
      marginTop: -10,
    },

    searchSection: {
      marginTop: -17,
    },

    photoSection: {
      marginTop: -29,
    },

    categorySection: {
      marginTop: -20,
    },

    priceSection: {
      marginTop: -24,
    },

    offerSection: {
      marginTop: -22,
    },

    buttonSection: {
      marginTop: -18,
    },

    /*
     * ===================================================
     * ERROR
     * ===================================================
     */

    errorContainer: {
      marginHorizontal:
        Theme.spacing.lg,

      marginTop: -12,

      marginBottom: 5,

      padding:
        Theme.spacing.md,

      borderRadius:
        Theme.radius.lg,

      backgroundColor:
        "#FEF2F2",

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    errorText: {
      flex: 1,

      marginLeft: 8,

      color:
        Theme.colors.error,
    },
  });