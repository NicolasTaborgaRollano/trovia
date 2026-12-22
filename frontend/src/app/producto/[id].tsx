import { useEffect, useRef, useState } from "react";

import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Tag,
} from "lucide-react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  productoService,
  ProductoDetalle,
  ProductoVariante,
} from "@/features/home/services/producto.services";

import { favoritoService } from "@/features/home/services/favorito.services";
import { carritoService } from "@/features/home/services/carrito.services";
import { comercioService } from "@/features/home/services/comercio.services";
import { CartBenefits } from "@/features/carrito/components/CartBenefits";
import {
  getFinitePrice,
  resolveCommerceImageUrl,
} from "@/features/comercios/utils/catalog.utils";

export default function ProductoDetailScreen() {
  const { width: viewportWidth } = useWindowDimensions();
  const { id } =
    useLocalSearchParams<{
      id: string;
    }>();

  const isSmallScreen = viewportWidth < 390;
  const isLargeScreen = viewportWidth >= 768;
  const pageGutter = isLargeScreen ? 28 : isSmallScreen ? 14 : 20;
  const galleryHeight = 270;
  const overlayButtonSize = isLargeScreen ? 56 : isSmallScreen ? 44 : 48;
  const overlayIconSize = isLargeScreen ? 26 : 22;
  const titleFontSize = isLargeScreen ? 23 : 22;
  const categoryFontSize = isSmallScreen ? 13 : 14;
  const priceFontSize = isLargeScreen ? 27 : 25;
  const quantityButtonWidth = isLargeScreen ? 58 : isSmallScreen ? 40 : 47;
  const quantityButtonHeight = 36;
  const actionButtonHeight = 43;
  const buyNowButtonHeight = 40;
  const actionTextSize = 14;

  const [
    producto,
    setProducto,
  ] =
    useState<ProductoDetalle | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  const [
    favorito,
    setFavorito,
  ] = useState(false);

  const [
    favoriteLoading,
    setFavoriteLoading,
  ] = useState(false);

  const [
    carritoLoading,
    setCarritoLoading,
  ] = useState(false);

  const [
    carritoMessage,
    setCarritoMessage,
  ] = useState<
    string | null
  >(null);

  const [
    carritoMessageType,
    setCarritoMessageType,
  ] = useState<
    "success" | "error" | null
  >(null);

  const [
    cantidad,
    setCantidad,
  ] = useState(1);

  const [varianteSeleccionadaId, setVarianteSeleccionadaId] =
    useState<string | null>(null);

  const [
    purchaseSectionWidth,
    setPurchaseSectionWidth,
  ] = useState(0);

  const [
    comprarAhoraLoading,
    setComprarAhoraLoading,
  ] = useState(false);

  const [
    imagenNoDisponible,
    setImagenNoDisponible,
  ] = useState(false);

  const [comercioDireccion, setComercioDireccion] =
    useState<string | null>(null);

  const [comercioCiudad, setComercioCiudad] =
    useState<string | null>(null);

  const [
    comercioImagen,
    setComercioImagen,
  ] = useState<string | null>(null);

  const [
    comercioImagenNoDisponible,
    setComercioImagenNoDisponible,
  ] = useState(false);

  /*
   * Se muestra únicamente después
   * de agregar correctamente.
   */
  const [
    showViewCart,
    setShowViewCart,
  ] = useState(false);

  // Estado visual independiente del resultado del backend.
  const [
    cartJustAdded,
    setCartJustAdded,
  ] = useState(false);

  // Animated de React Native funciona en Android, iOS y Expo Web.
  const heartPressScale = useRef(new Animated.Value(1)).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const heartHalo = useRef(new Animated.Value(0)).current;
  const cartPressScale = useRef(new Animated.Value(1)).current;
  const cartSuccessScale = useRef(new Animated.Value(1)).current;
  const floatingOpacity = useRef(new Animated.Value(0)).current;
  const floatingTranslateY = useRef(new Animated.Value(22)).current;

  // Evitan solicitudes duplicadas incluso entre dos renders.
  const favoriteInFlight = useRef(false);
  const cartInFlight = useRef(false);
  const productLoadSequence = useRef(0);
  const cartFeedbackAnimation = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    return () => {
      cartFeedbackAnimation.current?.stop();
      heartPressScale.stopAnimation();
      heartScale.stopAnimation();
      heartHalo.stopAnimation();
      cartPressScale.stopAnimation();
      cartSuccessScale.stopAnimation();
      floatingOpacity.stopAnimation();
      floatingTranslateY.stopAnimation();
    };
  }, [
    heartPressScale,
    heartScale,
    heartHalo,
    cartPressScale,
    cartSuccessScale,
    floatingOpacity,
    floatingTranslateY,
  ]);

  function animatePress(value: Animated.Value, pressed: boolean) {
    Animated.spring(value, {
      toValue: pressed ? 0.94 : 1,
      friction: pressed ? 8 : 5,
      tension: 210,
      useNativeDriver: true,
    }).start();
  }

  function animateHeart(adding: boolean) {
    heartScale.stopAnimation();
    heartScale.setValue(1);

    const pop = Animated.sequence([
      Animated.timing(heartScale, {
        toValue: adding ? 1.38 : 0.78,
        duration: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        friction: 4,
        tension: 180,
        useNativeDriver: true,
      }),
    ]);

    if (!adding) {
      pop.start();
      return;
    }

    heartHalo.stopAnimation();
    heartHalo.setValue(0);

    Animated.parallel([
      pop,
      Animated.timing(heartHalo, {
        toValue: 1,
        duration: 490,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }

  function animateAddedToCart() {
    cartFeedbackAnimation.current?.stop();
    cartSuccessScale.setValue(1);
    setCartJustAdded(true);

    // El botón flotante entra desde abajo; si ya existe, rebota.
    floatingOpacity.setValue(showViewCart ? 1 : 0);
    floatingTranslateY.setValue(showViewCart ? 9 : 22);
    setShowViewCart(true);

    Animated.parallel([
      Animated.timing(floatingOpacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(floatingTranslateY, {
        toValue: 0,
        friction: 6,
        tension: 95,
        useNativeDriver: true,
      }),
    ]).start();

    // El check aparece SOLO cuando la API respondió success=true.
    const feedback = Animated.sequence([
      Animated.timing(cartSuccessScale, {
        toValue: 1.13,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(cartSuccessScale, {
        toValue: 1,
        friction: 5,
        tension: 170,
        useNativeDriver: true,
      }),
      Animated.delay(1050),
    ]);

    cartFeedbackAnimation.current = feedback;
    feedback.start(({ finished }) => {
      if (finished) {
        setCartJustAdded(false);
        cartFeedbackAnimation.current = null;
      }
    });
  }

  useEffect(() => {
    const loadSequence = ++productLoadSequence.current;
    let active = true;
    async function loadProducto() {
      if (!id) {
        if (active) {
          setError("Producto no encontrado.");
          setLoading(false);
        }

        return;
      }

      try {
        setLoading(true);

        setError(null);
        setProducto(null);
        setVarianteSeleccionadaId(null);
        setFavorito(false);
        setCantidad(1);
        setImagenNoDisponible(false);
        setComercioDireccion(null);
        setComercioCiudad(null);

        const response =
          await productoService.getProductoById(
            id
          );

        if (!active || loadSequence !== productLoadSequence.current) return;

        if (
          !response.success
        ) {
          setError(
            "Producto no encontrado."
          );

          return;
        }

        const variantesActivas = (response.producto.variantes ?? [])
          .filter((variante) => variante.activo);
        setProducto(response.producto);
        setVarianteSeleccionadaId(
          variantesActivas.length === 1 ? variantesActivas[0].id : null
        );

        try {
          const favoritoResponse =
            await favoritoService.getEstadoFavorito(
              id
            );

          if (active && loadSequence === productLoadSequence.current &&
            favoritoResponse.success
          ) {
            setFavorito(
              favoritoResponse.favorito
            );
          }
        } catch (
          favoriteError
        ) {
          console.error(
            "Error cargando estado de favorito:",
            favoriteError
          );
        }
      } catch (error) {
        if (!active || loadSequence !== productLoadSequence.current) return;
        console.error(
          "Error cargando producto:",
          error
        );

        setError(
          "No se pudo cargar el producto."
        );
      } finally {
        if (active && loadSequence === productLoadSequence.current) {
          setLoading(false);
        }
      }
    }

    loadProducto();
    return () => {
      active = false;
    };
  }, [id]);

  const comercioId = producto?.comercio_id;

  useEffect(() => {
    setComercioDireccion(null);
    setComercioCiudad(null);
    setComercioImagen(null);
    setComercioImagenNoDisponible(false);

    if (!comercioId) {
      return;
    }

    const idComercio = comercioId;
    let active = true;

    async function loadComercioUbicacion() {
      try {
        const response =
          await comercioService.getComercioById(
            idComercio
          );

        if (!active || !response.success) {
          return;
        }

        const direccion = response.comercio.direccion?.trim() || null;
        const ciudad = response.comercio.ciudad?.trim() || null;
        const imagen = response.comercio.imagen_url?.trim();

        setComercioDireccion(direccion);
        setComercioCiudad(ciudad);
        setComercioImagen(imagen || null);
      } catch (error) {
        console.error(
          "Error cargando ubicación del comercio:",
          error
        );

        if (active) {
          setComercioDireccion(null);
          setComercioCiudad(null);
          setComercioImagen(null);
        }
      }
    }

    loadComercioUbicacion();

    return () => {
      active = false;
    };
  }, [comercioId]);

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

  function handleComercioPress(
    comercioId: string
  ) {
    router.push({
      pathname:
        "/comercio/[id]",

      params: {
        id:
          comercioId,
      },
    });
  }

  function handleVerCarrito() {
    router.push(
      "/carrito"
    );
  }

  async function handleFavoritoPress() {
    if (
      !producto ||
      favoriteInFlight.current
    ) {
      return;
    }

    favoriteInFlight.current = true;
    const requestLoadSequence = productLoadSequence.current;
    const favoriteProductId = producto.id;

    try {
      setFavoriteLoading(
        true
      );

      if (favorito) {
        const response =
          await favoritoService.quitarFavorito(
            favoriteProductId
          );

        if (
          requestLoadSequence === productLoadSequence.current &&
          response.success
        ) {
          setFavorito(
            false
          );
          animateHeart(false);
        }

        return;
      }

      const response =
        await favoritoService.agregarFavorito(
          favoriteProductId
        );

      if (
        requestLoadSequence === productLoadSequence.current &&
        response.success
      ) {
        setFavorito(
          true
        );
        animateHeart(true);
      }
    } catch (error) {
      console.error(
        "Error actualizando favorito:",
        error
      );
    } finally {
      favoriteInFlight.current = false;
      setFavoriteLoading(
        false
      );
    }
  }

  async function handleCartAction(
    action: "cart" | "buy"
  ) {
    if (
      !producto ||
      cartInFlight.current
    ) {
      return;
    }

    const varianteActiva = (producto.variantes ?? []).find(
      (variante) => variante.id === varianteSeleccionadaId && variante.activo
    );
    if (!varianteActiva) {
      setCarritoMessage("Selecciona una variante disponible.");
      setCarritoMessageType("error");
      return;
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setCarritoMessage("La cantidad debe ser mayor que cero.");
      setCarritoMessageType("error");
      return;
    }

    if (
      producto.inventario_controlado &&
      (varianteActiva.stock <= 0 || cantidad > varianteActiva.stock)
    ) {
      setCarritoMessage(
        varianteActiva.stock <= 0
          ? "Esta variante está agotada."
          : `Solo quedan ${varianteActiva.stock} unidades disponibles.`
      );
      setCarritoMessageType("error");
      return;
    }

    cartInFlight.current = true;
    const requestLoadSequence = productLoadSequence.current;
    cartFeedbackAnimation.current?.stop();
    cartSuccessScale.setValue(1);
    setCartJustAdded(false);

    try {
      setCarritoLoading(
        action === "cart"
      );

      setComprarAhoraLoading(
        action === "buy"
      );

      setCarritoMessage(
        null
      );

      setCarritoMessageType(
        null
      );

      const response =
        await carritoService.agregarProducto(
          varianteActiva.id,
          cantidad
        );

      if (
        !response.success
      ) {
        throw new Error(
          response.message ||
            "No se pudo agregar el producto al carrito."
        );
      }

      if (requestLoadSequence !== productLoadSequence.current) return;

      if (action === "buy") {
        router.push("/checkout");

        return;
      }

      const cantidadTexto =
        cantidad === 1
          ? "1 unidad"
          : `${cantidad} unidades`;

      setCarritoMessage(
        `Agregamos ${cantidadTexto} al carrito.`
      );

      setCarritoMessageType(
        "success"
      );

      /*
       * Animamos únicamente después de confirmación exitosa.
       */
      animateAddedToCart();
    } catch (error) {
      if (requestLoadSequence !== productLoadSequence.current) return;
      console.error(
        "Error agregando al carrito:",
        error
      );

      setCarritoMessage(
        error instanceof Error
          ? error.message
          : action === "buy"
            ? "No se pudo iniciar la compra. Inténtalo de nuevo."
            : "No se pudo agregar el producto al carrito."
      );

      setCarritoMessageType(
        "error"
      );

      setShowViewCart(
        false
      );
    } finally {
      cartInFlight.current = false;
      setCarritoLoading(
        false
      );
      setComprarAhoraLoading(
        false
      );
    }
  }

  async function handleAgregarCarrito() {
    await handleCartAction("cart");
  }

  async function handleComprarAhora() {
    await handleCartAction("buy");
  }

  function handlePurchaseSectionLayout(
    event: LayoutChangeEvent
  ) {
    const nextWidth = event.nativeEvent.layout.width;
    setPurchaseSectionWidth((currentWidth) =>
      currentWidth === nextWidth ? currentWidth : nextWidth
    );
  }

  if (loading) {
    return (
      <Screen>
        <View
          style={
            styles.center
          }
        >
          <ActivityIndicator
            size="large"
            color={
              Theme.colors.primary
            }
          />

          <AppText
            style={
              styles.loadingText
            }
          >
            Cargando producto...
          </AppText>
        </View>
      </Screen>
    );
  }

  if (
    error ||
    !producto
  ) {
    return (
      <Screen>
        <View
          style={
            styles.center
          }
        >
          <AppText
            style={
              styles.errorText
            }
          >
            {error ??
              "Producto no encontrado."}
          </AppText>

          <Pressable
            onPress={
              handleGoBack
            }
          >
            <AppText
              style={
                styles.backText
              }
            >
              Volver
            </AppText>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const image =
    typeof producto.imagen_url === "string" &&
    producto.imagen_url.trim()
      ? resolveCommerceImageUrl(producto.imagen_url)
      : null;

  const canShowImage =
    Boolean(image) &&
    !imagenNoDisponible;

  function handleOpenImage() {
    if (!producto || !canShowImage || !image) {
      return;
    }

    router.push({
      pathname: "/producto/imagen/[id]",
      params: {
        id: producto.id,
        imageUrl: image,
      },
    });
  }

  const variantesActivas = (producto.variantes ?? []).filter(
    (variante) => variante.activo
  );
  const varianteSeleccionada = variantesActivas.find(
    (variante) => variante.id === varianteSeleccionadaId
  ) ?? null;
  const regularPrice = getFinitePrice(
    varianteSeleccionada?.precio ??
      (variantesActivas.length === 0 ? producto.precio : null)
  );
  const offerPrice = getFinitePrice(
    varianteSeleccionada
      ? varianteSeleccionada.precio_oferta
      : variantesActivas.length === 0 ? producto.precio_oferta : null
  );
  const hasOffer =
    regularPrice !== null &&
    offerPrice !== null &&
    offerPrice < regularPrice;
  const currentPrice = hasOffer
    ? offerPrice
    : regularPrice ?? offerPrice;
  const category = producto.categoria?.trim() ?? "";
  const description = producto.descripcion?.trim() ?? "";
  const hasRating =
    producto.cantidad_resenas > 0 &&
    producto.calificacion_promedio !== null;
  const characteristics = producto.caracteristicas.filter(
    (item) => item.nombre.trim() || item.valor?.trim()
  );
  const stockSeleccionado = varianteSeleccionada?.stock ?? 0;
  const quantityLimit = producto.inventario_controlado
    ? varianteSeleccionada ? stockSeleccionado : 0
    : Number.MAX_SAFE_INTEGER;
  const stockUnavailable =
    !varianteSeleccionada ||
    (producto.inventario_controlado && stockSeleccionado <= 0);
  const purchaseUnavailable =
    !varianteSeleccionada || stockUnavailable || cantidad > quantityLimit;
  const commerceImage = resolveCommerceImageUrl(comercioImagen);

  function getVarianteAtributos(variante: ProductoVariante) {
    return Object.entries(variante.atributos ?? {})
      .filter(([, value]) => value !== null && value !== undefined && String(value).trim())
      .map(([name, value]) => `${name}: ${String(value)}`);
  }

  function selectVariante(variante: ProductoVariante) {
    if (!variante.activo) return;
    setVarianteSeleccionadaId(variante.id);
    setCantidad(1);
    setCarritoMessage(null);
    setCarritoMessageType(null);
  }

  const actionInProgress =
    carritoLoading ||
    comprarAhoraLoading;
  const horizontalPurchaseLayout = purchaseSectionWidth >= 340;

  return (
    <Screen padded={false}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={
            false
          }
          contentContainerStyle={
            styles.container
          }
        >
          {/* GALERÍA: el contrato actual entrega una sola imagen por producto. */}
          <View
            style={styles.galleryContainer}
          >
            <View
              style={[
                styles.imageContainer,
                { height: galleryHeight },
              ]}
            >
            {canShowImage ? (
              <Pressable
                style={styles.imagePressable}
                onPress={handleOpenImage}
                accessibilityRole="button"
                accessibilityLabel="Ver imagen del producto a pantalla completa"
              >
                <Image
                  source={{ uri: image! }}
                  style={styles.image}
                  resizeMode="cover"
                  onError={() => setImagenNoDisponible(true)}
                  accessibilityLabel={`Imagen de ${producto.nombre}`}
                />
              </Pressable>
            ) : (
              <View style={styles.imageFallback}>
                <MaterialCommunityIcons
                  name="hanger"
                  size={isLargeScreen ? 84 : 64}
                  color={Theme.colors.primary}
                />
                <AppText style={styles.imageFallbackText}>
                  Imagen no disponible
                </AppText>
              </View>
            )}

            {canShowImage ? (
              <View
                style={styles.imageCounter}
                accessibilityLabel="Imagen 1 de 1"
              >
                <AppText
                  style={[
                    styles.imageCounterText,
                    { fontSize: isLargeScreen ? 16 : 14 },
                  ]}
                >
                  1 / 1
                </AppText>
              </View>
            ) : null}

            <Pressable
              onPress={
                handleGoBack
              }
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              style={[
                styles.backButton,
                {
                  width: overlayButtonSize,
                  height: overlayButtonSize,
                  borderRadius: overlayButtonSize / 2,
                  top: isLargeScreen ? 20 : 14,
                  left: isLargeScreen ? 20 : 12,
                },
              ]}
            >
              <ArrowLeft
                size={overlayIconSize}
                color="#111111"
              />
            </Pressable>

            <Pressable
              style={[
                styles.headerCartButton,
                {
                  width: overlayButtonSize,
                  height: overlayButtonSize,
                  borderRadius: overlayButtonSize / 2,
                  top: isLargeScreen ? 20 : 14,
                  right: overlayButtonSize + (isLargeScreen ? 20 : 12) + 10,
                },
              ]}
              onPress={handleVerCarrito}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Abrir carrito"
            >
              <ShoppingCart
                size={overlayIconSize}
                color="#111111"
              />
            </Pressable>

            <Animated.View
              style={[
                styles.favoriteButtonPosition,
                {
                  width: overlayButtonSize,
                  height: overlayButtonSize,
                  top: isLargeScreen ? 20 : 14,
                  right: isLargeScreen ? 20 : 12,
                  transform: [
                    { scale: heartPressScale },
                  ],
                },
              ]}
            >
              <Pressable
                style={[
                  styles.favoriteButton,
                  {
                    width: overlayButtonSize,
                    height: overlayButtonSize,
                    borderRadius: overlayButtonSize / 2,
                  },
                ]}
                onPress={handleFavoritoPress}
                onPressIn={() =>
                  animatePress(heartPressScale, true)
                }
                onPressOut={() =>
                  animatePress(heartPressScale, false)
                }
                disabled={favoriteLoading}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={
                  favorito
                    ? "Quitar de favoritos"
                    : "Agregar a favoritos"
                }
              >
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.heartHalo,
                    {
                      opacity: heartHalo.interpolate({
                        inputRange: [0, 0.2, 1],
                        outputRange: [0, 0.6, 0],
                      }),
                      transform: [
                        {
                          scale: heartHalo.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.4, 1.8],
                          }),
                        },
                      ],
                    },
                  ]}
                />
                <Animated.View
                  style={{
                    transform: [{ scale: heartScale }],
                  }}
                >
                  <Heart
                    size={overlayIconSize}
                    color={favorito ? Theme.colors.primary : "#111111"}
                    fill={
                      favorito
                        ? Theme.colors.primary
                        : "transparent"
                    }
                    strokeWidth={2}
                  />
                </Animated.View>
                {favoriteLoading && (
                  <ActivityIndicator
                    size="small"
                    color={Theme.colors.primary}
                    style={styles.favoriteSpinner}
                  />
                )}
              </Pressable>
            </Animated.View>
            </View>
          </View>

          {/* CONTENIDO */}
          <View
            style={[
              styles.content,
              {
                paddingHorizontal: pageGutter,
                paddingTop: isLargeScreen ? 12 : 10,
              },
            ]}
          >
            <AppText
              style={[
                styles.name,
                {
                  fontSize: titleFontSize,
                  lineHeight: Math.round(titleFontSize * 1.15),
                  marginBottom: 6,
                },
              ]}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {
                producto.nombre
              }
            </AppText>

            {/* CATEGORÍA */}
            {category ? (
              <View
                style={[
                  styles.categoryRow,
                  {
                    paddingHorizontal: isLargeScreen ? 10 : 8,
                    paddingVertical: 6,
                  },
                ]}
              >
                <Tag
                  size={isLargeScreen ? 15 : 14}
                  color={
                    Theme.colors.primary
                  }
                />

                <AppText
                  style={
                    [
                      styles.category,
                      {
                        fontSize: categoryFontSize,
                        lineHeight: isSmallScreen ? 16 : 17,
                      },
                    ]
                  }
                >
                  {category}
                </AppText>
              </View>
            ) : null}

            {/* PRECIO */}
            {currentPrice !== null ? (
              <View
                style={
                  [
                    styles.priceContainer,
                    {
                      marginTop: isLargeScreen ? 10 : 8,
                      marginBottom: 12,
                    },
                  ]
                }
              >
                {hasOffer ? (
                  <>
                    <AppText
                      style={
                        [styles.offerPrice, { fontSize: priceFontSize, lineHeight: priceFontSize * 1.15 }]
                      }
                    >
                      Bs {currentPrice.toFixed(2)}
                    </AppText>

                    <AppText
                      style={
                        [styles.oldPrice, { fontSize: isLargeScreen ? 18 : 15 }]
                      }
                    >
                      Bs {regularPrice!.toFixed(2)}
                    </AppText>
                  </>
                ) : (
                  <AppText
                    style={
                      [styles.price, { fontSize: priceFontSize, lineHeight: priceFontSize * 1.15 }]
                    }
                  >
                    Bs {currentPrice.toFixed(2)}
                  </AppText>
                )}
              </View>
            ) : (
              <AppText
                style={[
                  styles.priceUnavailable,
                  {
                    fontSize: isLargeScreen ? 18 : 15,
                    marginTop: isLargeScreen ? 10 : 8,
                    marginBottom: 12,
                  },
                ]}
              >
                Precio no disponible
              </AppText>
            )}

            <View style={styles.variantSection}>
              <AppText style={styles.variantTitle}>Variantes</AppText>
              {variantesActivas.length === 0 ? (
                <AppText style={styles.variantHint}>
                  No hay variantes disponibles para este producto.
                </AppText>
              ) : (
                <View style={styles.variantList}>
                  {variantesActivas.map((variante) => {
                    const selected = variante.id === varianteSeleccionada?.id;
                    const details = [
                      variante.tamano?.trim() ? `Tamaño: ${variante.tamano.trim()}` : null,
                      variante.color?.trim() ? `Color: ${variante.color.trim()}` : null,
                      ...getVarianteAtributos(variante),
                    ].filter((value): value is string => Boolean(value));
                    return (
                      <Pressable
                        key={variante.id}
                        onPress={() => selectVariante(variante)}
                        style={[styles.variantOption, selected && styles.variantOptionSelected]}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={details.length ? details.join(", ") : `Variante ${variante.sku ?? ""}`}
                      >
                        <View style={styles.variantOptionHeader}>
                          <AppText style={styles.variantOptionName}>
                            {details.length ? details.join(" · ") : `Variante${variante.sku ? ` ${variante.sku}` : ""}`}
                          </AppText>
                          {selected ? <Check size={17} color={Theme.colors.primary} /> : null}
                        </View>
                        <AppText style={styles.variantOptionStock}>
                          {producto.inventario_controlado
                            ? variante.stock > 0 ? `${variante.stock} disponibles` : "Agotada"
                            : "Disponibilidad pendiente"}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              )}
              {variantesActivas.length > 1 && !varianteSeleccionada ? (
                <AppText style={styles.variantHint}>Selecciona una variante para continuar.</AppText>
              ) : null}
            </View>

            <View style={styles.productMetaRow}>
              <View style={styles.ratingInfo}>
                {hasRating ? (
                  <>
                    <Star
                      size={16}
                      color="#F2B51B"
                      fill="#F2B51B"
                    />
                    <AppText style={styles.ratingValue}>
                      {producto.calificacion_promedio!.toFixed(1)}
                    </AppText>
                    <AppText style={styles.reviewCount}>
                      ({producto.cantidad_resenas})
                    </AppText>
                  </>
                ) : (
                  <AppText style={styles.reviewCount}>
                    Sin calificaciones
                  </AppText>
                )}
              </View>

              <View style={styles.metaDivider} />

              <View style={styles.availabilityInfo}>
                {producto.inventario_controlado && varianteSeleccionada ? (
                  <>
                    <View
                      style={[
                        styles.availabilityDot,
                        stockSeleccionado > 0
                          ? styles.availabilityDotAvailable
                          : styles.availabilityDotUnavailable,
                      ]}
                    />
                    <AppText
                      style={[
                        styles.availabilityText,
                        stockSeleccionado > 0
                          ? styles.availabilityTextAvailable
                          : styles.availabilityTextUnavailable,
                      ]}
                    >
                      {stockSeleccionado > 0 ? "Disponible" : "Agotado"}
                    </AppText>
                  </>
                ) : (
                  <AppText style={styles.availabilityPending}>
                    {producto.inventario_controlado
                      ? "Selecciona una variante"
                      : "Disponibilidad pendiente"}
                  </AppText>
                )}
              </View>
            </View>

            <View
              style={[
                styles.purchaseSection,
                horizontalPurchaseLayout && styles.purchaseSectionHorizontal,
                {
                  gap: isLargeScreen ? 28 : 14,
                  marginTop: 2,
                },
              ]}
              onLayout={handlePurchaseSectionLayout}
            >
              <View
                style={[
                  styles.quantityColumn,
                  horizontalPurchaseLayout && styles.quantityColumnHorizontal,
                ]}
              >
                <View
                  style={[
                    styles.quantityControl,
                    { minHeight: quantityButtonHeight + 6 },
                  ]}
                >
                  <Pressable
                    style={[
                      styles.quantityButton,
                      {
                        width: quantityButtonWidth,
                        height: quantityButtonHeight,
                        borderRadius: isLargeScreen ? 16 : 12,
                      },
                      cantidad <= 1 && styles.quantityButtonDisabled,
                    ]}
                    onPress={() =>
                      setCantidad((current) => Math.max(1, current - 1))
                    }
                    disabled={actionInProgress || cantidad <= 1}
                    accessibilityRole="button"
                    accessibilityLabel="Disminuir cantidad"
                  >
                    <Minus
                      size={isLargeScreen ? 17 : 16}
                      color={
                        cantidad <= 1
                          ? Theme.colors.textMuted
                          : Theme.colors.primary
                      }
                    />
                  </Pressable>

                  <AppText
                    style={[
                      styles.quantityValue,
                      { fontSize: isSmallScreen ? 14 : 15 },
                    ]}
                    accessibilityLiveRegion="polite"
                  >
                    {cantidad}
                  </AppText>

                  <Pressable
                    style={[
                      styles.quantityButton,
                      {
                        width: quantityButtonWidth,
                        height: quantityButtonHeight,
                        borderRadius: isLargeScreen ? 16 : 12,
                      },
                      cantidad >= quantityLimit &&
                        styles.quantityButtonDisabled,
                    ]}
                    onPress={() =>
                      setCantidad((current) =>
                        current < quantityLimit
                          ? current + 1
                          : current
                      )
                    }
                    disabled={
                      actionInProgress ||
                      cantidad >= quantityLimit
                    }
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar cantidad"
                  >
                    <Plus
                      size={isLargeScreen ? 17 : 16}
                      color={Theme.colors.primary}
                    />
                  </Pressable>
                </View>
              </View>

              <View
                style={[
                  styles.purchaseActions,
                  horizontalPurchaseLayout && styles.purchaseActionsHorizontal,
                ]}
              >
                <Animated.View
                  style={[
                    styles.cartButtonColumn,
                    {
                      transform: [{ scale: cartPressScale }],
                    },
                  ]}
                >
                  <Pressable
                    style={[
                      styles.cartButton,
                      {
                        height: actionButtonHeight,
                      },
                      (actionInProgress || purchaseUnavailable) &&
                        styles.cartButtonDisabled,
                    ]}
                    onPress={handleAgregarCarrito}
                    onPressIn={() =>
                      animatePress(cartPressScale, true)
                    }
                    onPressOut={() =>
                      animatePress(cartPressScale, false)
                    }
                    disabled={actionInProgress || purchaseUnavailable}
                    accessibilityRole="button"
                    accessibilityLabel={
                      cartJustAdded
                        ? "Producto agregado al carrito"
                        : "Agregar al carrito"
                    }
                  >
                    {carritoLoading ? (
                      <ActivityIndicator
                        size="small"
                        color={Theme.colors.white}
                      />
                    ) : (
                      <Animated.View
                        style={[
                          styles.cartButtonContents,
                          {
                            transform: [
                              { scale: cartSuccessScale },
                            ],
                          },
                        ]}
                      >
                        {cartJustAdded ? (
                          <Check
                            size={22}
                            color={Theme.colors.white}
                            strokeWidth={2.6}
                          />
                        ) : (
                          <ShoppingCart
                            size={16}
                            color={Theme.colors.white}
                            strokeWidth={2}
                          />
                        )}

                        <AppText
                          style={[
                            styles.cartButtonText,
                            { fontSize: actionTextSize },
                          ]}
                        >
                          {cartJustAdded
                            ? "¡Agregado!"
                            : "Agregar al carrito"}
                        </AppText>
                      </Animated.View>
                    )}
                  </Pressable>
                </Animated.View>

                <Pressable
                  style={({ pressed }) => [
                    styles.buyNowButton,
                    {
                      height: buyNowButtonHeight,
                      minHeight: buyNowButtonHeight,
                    },
                    (actionInProgress || purchaseUnavailable) &&
                      styles.cartButtonDisabled,
                    pressed &&
                      !actionInProgress &&
                      !purchaseUnavailable &&
                      styles.buyNowButtonPressed,
                  ]}
                  onPress={handleComprarAhora}
                  disabled={actionInProgress || purchaseUnavailable}
                  accessibilityRole="button"
                  accessibilityLabel="Comprar ahora"
                >
                  {comprarAhoraLoading ? (
                    <ActivityIndicator
                      size="small"
                      color={Theme.colors.primary}
                    />
                  ) : (
                    <>
                      <ShoppingBag
                        size={15}
                        color={Theme.colors.primary}
                      />
                      <AppText
                        style={[
                          styles.buyNowButtonText,
                          { fontSize: actionTextSize },
                        ]}
                      >
                        Comprar ahora
                      </AppText>
                    </>
                  )}
                </Pressable>
              </View>
            </View>

            {carritoMessage && (
              <AppText
                style={[
                  styles.cartMessage,
                  carritoMessageType === "error" &&
                    styles.cartErrorMessage,
                ]}
              >
                {
                  carritoMessage
                }
              </AppText>
            )}

            {/* TIENDA */}
            <View
              style={
                styles.section
              }
            >
              <Pressable
                onPress={() =>
                  handleComercioPress(
                    producto.comercio_id
                  )
                }
                style={({
                  pressed,
                }) => [
                  styles.storeRow,
                  {
                    paddingHorizontal: isLargeScreen ? 14 : 10,
                    paddingVertical: isLargeScreen ? 11 : 8,
                  },

                  pressed &&
                    styles.storePressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Ver tienda ${producto.comercio}`}
              >
                <View
                  style={[
                    styles.storeIcon,
                    {
                      width: isLargeScreen ? 52 : isSmallScreen ? 48 : 50,
                      height: isLargeScreen ? 52 : isSmallScreen ? 48 : 50,
                      borderRadius: isLargeScreen ? 26 : isSmallScreen ? 24 : 25,
                      marginRight: isLargeScreen ? 10 : 8,
                    },
                  ]}
                >
                  {commerceImage && !comercioImagenNoDisponible ? (
                    <Image
                      source={{ uri: commerceImage }}
                      style={styles.storeImage}
                      resizeMode="cover"
                      onError={() => setComercioImagenNoDisponible(true)}
                      accessibilityLabel={`Imagen de ${producto.comercio}`}
                    />
                  ) : (
                    <Store
                      size={18}
                      color={
                        Theme.colors.primary
                      }
                    />
                  )}
                </View>

                <View
                  style={
                    styles.storeInfo
                  }
                >
                  <AppText style={styles.storeAvailability}>
                    Disponible en
                  </AppText>

                  <AppText
                    style={[
                      styles.storeName,
                      {
                        fontSize: 15,
                        lineHeight: 18,
                      },
                    ]}
                  >
                    {
                      producto.comercio
                    }
                  </AppText>

                  {comercioDireccion && (
                    <View style={styles.locationRow}>
                      <MapPin
                        size={12}
                        color={Theme.colors.textSecondary}
                      />
                      <AppText
                        style={styles.locationText}
                        numberOfLines={2}
                        ellipsizeMode="tail"
                      >
                        {comercioDireccion}
                      </AppText>
                    </View>
                  )}
                  {comercioCiudad && (
                    <AppText
                      style={[
                        styles.cityText,
                        { fontSize: isSmallScreen ? 11 : 12 },
                      ]}
                    >
                      {comercioCiudad}
                    </AppText>
                  )}
                </View>

                <View style={styles.storeActionRow}>
                    <AppText
                      style={[
                        styles.storeActionText,
                        { fontSize: 12 },
                      ]}
                    >
                    Ver tienda
                  </AppText>
                  <ChevronRight
                    size={16}
                    color={Theme.colors.primary}
                  />
                </View>
              </Pressable>
            </View>

            <View style={styles.section}>
              <CartBenefits
                variant="productDetail"
                compact={isSmallScreen}
              />
            </View>

            {/* DESCRIPCIÓN */}
            {description ? (
              <View style={[styles.section, { marginTop: 20 }]}>
                <AppText
                  style={
                    [
                      styles.sectionTitle,
                      { fontSize: 18, lineHeight: 23 },
                    ]
                  }
                >
                  Sobre el producto
                </AppText>

                <AppText
                  style={
                    [
                      styles.description,
                      {
                        fontSize: isSmallScreen ? 12 : 13,
                        lineHeight: isSmallScreen ? 18 : 20,
                      },
                    ]
                  }
                >
                  {description}
                </AppText>
              </View>
            ) : null}

            {characteristics.length > 0 ? (
              <View style={[styles.section, { marginTop: 16 }]}>
                <AppText style={styles.sectionTitle}>
                  Características
                </AppText>

                <View style={styles.featureList}>
                  {characteristics.map((item) => {
                    const name = item.nombre.trim();
                    const value = item.valor?.trim() ?? "";
                    const label = name && value
                      ? `${name}: ${value}`
                      : name || value;

                    return (
                      <View key={item.id} style={styles.featureRow}>
                        <View style={styles.featureBullet} />
                        <AppText style={styles.featureText}>
                          {label}
                        </AppText>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* BOTÓN FLOTANTE */}
        {showViewCart && (
          <Animated.View
            style={[
              styles.floatingCartContainer,
              {
                opacity: floatingOpacity,
                transform: [
                  { translateY: floatingTranslateY },
                ],
              },
            ]}
            pointerEvents="box-none"
          >
            <Pressable
              onPress={
                handleVerCarrito
              }
              style={({
                pressed,
              }) => [
                styles.floatingCartButton,

                pressed &&
                  styles.floatingCartButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Ver carrito"
            >
              <ShoppingCart
                size={20}
                color={
                  Theme.colors.white
                }
                strokeWidth={2}
              />

              <AppText
                style={
                  styles.floatingCartText
                }
              >
                Ver carrito
              </AppText>
            </Pressable>
          </Animated.View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scroll: {
    flex: 1,
  },

  container: {
    width: "100%",
    paddingBottom: 148,
  },

  galleryContainer: {
    width: "100%",
    marginTop: 0,
  },

  imageContainer: {
    position: "relative",
    width: "100%",
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: "#F3F3F5",
    alignItems: "center",
    justifyContent: "center",
  },

  imagePressable: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  imageFallback: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  imageFallbackText: {
    color: Theme.colors.textSecondary,
    fontSize: 14,
  },

  backButton: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  headerCartButton: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  imageCounter: {
    position: "absolute",
    left: 16,
    bottom: 16,
    minWidth: 54,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "rgba(17,17,17,0.64)",
    alignItems: "center",
  },

  imageCounterText: {
    color: Theme.colors.white,
    fontSize: 14,
    fontWeight: "700",
  },

  favoriteButtonPosition: {
    position: "absolute",
    right: 16,
    width: 44,
    height: 44,
  },

  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  heartHalo: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Theme.colors.primary,
  },

  favoriteSpinner: {
    position: "absolute",
    right: 1,
    bottom: 0,
    transform: [{ scale: 0.55 }],
  },

  content: {
    width: "100%",
    paddingTop: 10,
    paddingBottom: 30,
  },

  name: {
    fontSize: 22,
    lineHeight: 25,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 6,
  },

  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: "#F1ECFF",
  },

  category: {
    fontSize: 14,
    lineHeight: 17,
    color:
      Theme.colors.primary,
    fontWeight: "600",
  },

  priceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
    minHeight: 32,
  },

  price: {
    fontSize: 25,
    lineHeight: 29,
    fontWeight: "700",
    color:
      Theme.colors.text,
  },

  offerPrice: {
    fontSize: 25,
    lineHeight: 29,
    fontWeight: "700",
    color: Theme.colors.text,
  },

  oldPrice: {
    fontSize: 15,
    color:
      Theme.colors
        .textSecondary,
    textDecorationLine:
      "line-through",
  },

  priceUnavailable: {
    marginTop: 22,
    marginBottom: 16,
    color: Theme.colors.textSecondary,
    fontSize: 15,
  },

  variantSection: {
    width: "100%",
    marginTop: 2,
    marginBottom: 12,
    gap: 8,
  },

  variantTitle: {
    color: Theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },

  variantList: {
    width: "100%",
    gap: 8,
  },

  variantOption: {
    width: "100%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E7E5EB",
    borderRadius: 12,
    backgroundColor: Theme.colors.white,
    gap: 4,
  },

  variantOptionSelected: {
    borderColor: Theme.colors.primary,
    backgroundColor: "#F8F5FF",
  },

  variantOptionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  variantOptionName: {
    flex: 1,
    color: Theme.colors.text,
    fontSize: 13,
    fontWeight: "600",
  },

  variantOptionStock: {
    color: Theme.colors.textSecondary,
    fontSize: 12,
  },

  variantHint: {
    color: Theme.colors.textSecondary,
    fontSize: 12,
  },

  productMetaRow: {
    width: "100%",
    minHeight: 30,
    marginTop: 1,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 12,
    rowGap: 6,
  },

  ratingInfo: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  ratingValue: {
    color: Theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },

  reviewCount: {
    color: Theme.colors.textSecondary,
    fontSize: 13,
  },

  metaDivider: {
    width: 1,
    height: 18,
    backgroundColor: "#D7D7DC",
  },

  availabilityInfo: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  availabilityDotAvailable: {
    backgroundColor: "#0F9D65",
  },

  availabilityDotUnavailable: {
    backgroundColor: "#D14343",
  },

  availabilityText: {
    fontSize: 13,
    fontWeight: "600",
  },

  availabilityTextAvailable: {
    color: "#0F9D65",
  },

  availabilityTextUnavailable: {
    color: "#B42318",
  },

  availabilityPending: {
    color: Theme.colors.textSecondary,
    fontSize: 13,
  },

  purchaseSection: {
    width: "100%",
    marginTop: 8,
    flexDirection: "column",
    gap: 14,
  },

  purchaseSectionHorizontal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },

  quantityColumn: {
    alignItems: "flex-start",
    justifyContent: "center",
  },

  quantityColumnHorizontal: {
    flex: 0.55,
    minWidth: 138,
    maxWidth: 280,
  },

  purchaseActions: {
    alignSelf: "stretch",
    gap: 12,
  },

  purchaseActionsHorizontal: {
    flex: 1,
    minWidth: 0,
  },

  cartButtonColumn: {
    minWidth: 0,
  },

  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    padding: 3,
    borderRadius: 18,
    backgroundColor: "#F3F3F5",
  },

  quantityButton: {
    width: 40,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.white,
  },

  quantityButtonDisabled: {
    opacity: 0.55,
  },

  quantityValue: {
    minWidth: 28,
    color: Theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },

  cartButton: {
    width: "100%",
    height: 43,
    borderRadius: 14,
    paddingHorizontal: 8,
    backgroundColor:
      Theme.colors.primary,
    flexDirection: "row",
    justifyContent:
      "center",
    alignItems:
      "center",
    gap: 9,
  },

  cartButtonDisabled: {
    opacity: 0.7,
  },

  cartButtonContents: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  cartButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color:
      Theme.colors.white,
  },

  buyNowButton: {
    width: "100%",
    minHeight: 40,
    paddingHorizontal: 6,
    borderWidth: 1.5,
    borderColor: Theme.colors.primary,
    borderRadius: 14,
    backgroundColor: Theme.colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  buyNowButtonPressed: {
    backgroundColor: "#F6F2FF",
  },

  buyNowButtonText: {
    color: Theme.colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },

  cartMessage: {
    fontSize: 13,
    textAlign: "center",
    color:
      Theme.colors.primary,
    marginTop: 11,
  },

  cartErrorMessage: {
    color: Theme.colors.error,
  },

  /*
   * BOTÓN FLOTANTE VER CARRITO
   */
  floatingCartContainer: {
    position: "absolute",

    left: 20,
    right: 20,
    bottom: 16,

    alignItems: "center",
  },

  floatingCartButton: {
    width: "100%",

    height: 52,

    borderRadius: 16,

    backgroundColor:
      Theme.colors.primary,

    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "center",

    gap: 8,

    elevation: 6,

    shadowColor:
      "#000000",

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.18,

    shadowRadius: 7,
  },

  floatingCartButtonPressed: {
    opacity: 0.82,
  },

  floatingCartText: {
    fontSize: 15,

    fontWeight: "700",

    color:
      Theme.colors.white,
  },

  section: {
    marginTop: 24,
  },

  sectionTitle: {
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "700",
    color:
      Theme.colors.text,
    marginBottom: 13,
  },

  storeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#F0F0F2",
    backgroundColor: Theme.colors.white,
    minWidth: 0,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },

  storePressed: {
    opacity: 0.65,
  },

  storeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor:
      Theme.colors.catback,
    justifyContent:
      "center",
    alignItems:
      "center",
    marginRight: 8,
    overflow: "hidden",
  },

  storeImage: {
    width: "100%",
    height: "100%",
  },

  storeInfo: {
    flex: 1,
    minWidth: 0,
  },

  storeAvailability: {
    color: Theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
  },

  storeName: {
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "700",
    color:
      Theme.colors.text,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 3,
    marginTop: 2,
  },

  cityText: {
    marginTop: 1,
    marginLeft: 15,
    color: Theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 14,
  },

  storeActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginLeft: 8,
  },

  locationText: {
    fontSize: 12,
    lineHeight: 15,
    flex: 1,
    color:
      Theme.colors
        .textSecondary,
  },

  storeActionText: {
    color: Theme.colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
    color:
      Theme.colors
        .textSecondary,
  },

  featureList: {
    gap: 7,
  },

  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },

  featureBullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 7,
    backgroundColor: Theme.colors.textSecondary,
  },

  featureText: {
    flex: 1,
    color: Theme.colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },

  center: {
    flex: 1,

    justifyContent:
      "center",

    alignItems:
      "center",

    padding: 24,
  },

  loadingText: {
    marginTop: 12,

    color:
      Theme.colors
        .textSecondary,
  },

  errorText: {
    fontSize: 17,

    color:
      Theme.colors.text,

    textAlign: "center",
  },

  backText: {
    marginTop: 16,

    color:
      Theme.colors.primary,

    fontWeight: "600",
  },
});
