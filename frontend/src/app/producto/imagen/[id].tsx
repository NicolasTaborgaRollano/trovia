import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  LayoutChangeEvent,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { productoService } from "@/features/home/services/producto.services";
import { resolveCommerceImageUrl } from "@/features/comercios/utils/catalog.utils";

const MIN_ZOOM = 1;
const DOUBLE_TAP_ZOOM = 2;
const MAX_ZOOM = 4;

type ImageDimensions = { width: number; height: number };

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function getValidImageDimensions(
  width: unknown,
  height: unknown
): ImageDimensions | null {
  if (
    typeof width !== "number" ||
    !Number.isFinite(width) ||
    width <= 0 ||
    typeof height !== "number" ||
    !Number.isFinite(height) ||
    height <= 0
  ) {
    return null;
  }

  return { width, height };
}

function getImageDimensionsFromLoadEvent(event: unknown): ImageDimensions | null {
  const eventRecord = asRecord(event);
  const nativeEvent = asRecord(eventRecord?.nativeEvent) ?? eventRecord;

  if (!nativeEvent) {
    return null;
  }

  // React Native emits nativeEvent.source; React Native Web wraps the browser
  // load event, whose target is the HTMLImageElement.
  const source = asRecord(nativeEvent.source);
  const sourceDimensions = source
    ? getValidImageDimensions(source.width, source.height)
    : null;

  if (sourceDimensions) {
    return sourceDimensions;
  }

  const imageElement =
    asRecord(nativeEvent.target) ?? asRecord(nativeEvent.currentTarget);
  const elementDimensions = imageElement
    ? getValidImageDimensions(
        imageElement.naturalWidth,
        imageElement.naturalHeight
      ) ?? getValidImageDimensions(imageElement.width, imageElement.height)
    : null;

  return (
    elementDimensions ??
    getValidImageDimensions(nativeEvent.width, nativeEvent.height)
  );
}

function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default function ProductImageScreen() {
  const { id: idParam, imageUrl: imageUrlParam } =
    useLocalSearchParams<{
      id?: string | string[];
      imageUrl?: string | string[];
    }>();
  const productId = firstParam(idParam);
  const resolvedParamImage = resolveCommerceImageUrl(
    firstParam(imageUrlParam)
  );
  const insets = useSafeAreaInsets();

  const [imageUri, setImageUri] = useState<string | null>(resolvedParamImage);
  const [isFetchingImage, setIsFetchingImage] = useState(!resolvedParamImage);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [sourceSize, setSourceSize] = useState({ width: 0, height: 0 });
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const imageSizeRequestId = useRef(0);
  const activeImageUri = useRef(imageUri);

  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const pinchStartScale = useSharedValue(1);
  const pinchStartX = useSharedValue(0);
  const pinchStartY = useSharedValue(0);
  const pinchStartFocalX = useSharedValue(0);
  const pinchStartFocalY = useSharedValue(0);
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const viewportWidthValue = useSharedValue(0);
  const viewportHeightValue = useSharedValue(0);
  const imageWidthValue = useSharedValue(0);
  const imageHeightValue = useSharedValue(0);

  const fittedImageSize = useMemo(() => {
    const { width: viewportWidth, height: viewportHeight } = viewportSize;

    if (viewportWidth <= 0 || viewportHeight <= 0) {
      return { width: 0, height: 0 };
    }

    if (sourceSize.width <= 0 || sourceSize.height <= 0) {
      return { width: viewportWidth, height: viewportHeight };
    }

    const fitScale = Math.min(
      viewportWidth / sourceSize.width,
      viewportHeight / sourceSize.height
    );

    return {
      width: sourceSize.width * fitScale,
      height: sourceSize.height * fitScale,
    };
  }, [sourceSize.height, sourceSize.width, viewportSize.height, viewportSize.width]);

  useEffect(() => {
    let active = true;

    setImageFailed(false);
    setImageLoaded(false);
    setSourceSize({ width: 0, height: 0 });
    scale.value = MIN_ZOOM;
    translateX.value = 0;
    translateY.value = 0;

    if (resolvedParamImage) {
      setImageUri(resolvedParamImage);
      setIsFetchingImage(false);

      return () => {
        active = false;
      };
    }

    setImageUri(null);

    const requestedProductId = productId;

    if (!requestedProductId) {
      setIsFetchingImage(false);

      return () => {
        active = false;
      };
    }

    setIsFetchingImage(true);

    async function loadProductImage() {
      try {
        const response = await productoService.getProductoById(requestedProductId!);

        if (active && response.success) {
          setImageUri(
            resolveCommerceImageUrl(response.producto.imagen_url)
          );
        }
      } catch {
        if (active) {
          setImageUri(null);
          setImageFailed(true);
        }
      } finally {
        if (active) {
          setIsFetchingImage(false);
        }
      }
    }

    void loadProductImage();

    return () => {
      active = false;
    };
  }, [productId, resolvedParamImage]);

  useEffect(() => {
    activeImageUri.current = imageUri;
    imageSizeRequestId.current += 1;

    return () => {
      imageSizeRequestId.current += 1;
    };
  }, [imageUri]);

  useEffect(() => {
    viewportWidthValue.value = viewportSize.width;
    viewportHeightValue.value = viewportSize.height;
    imageWidthValue.value = fittedImageSize.width;
    imageHeightValue.value = fittedImageSize.height;

    const maxX = Math.max(
      0,
      (fittedImageSize.width * scale.value - viewportSize.width) / 2
    );
    const maxY = Math.max(
      0,
      (fittedImageSize.height * scale.value - viewportSize.height) / 2
    );

    translateX.value = Math.max(-maxX, Math.min(maxX, translateX.value));
    translateY.value = Math.max(-maxY, Math.min(maxY, translateY.value));
  }, [
    fittedImageSize.height,
    fittedImageSize.width,
    imageHeightValue,
    imageWidthValue,
    scale,
    translateX,
    translateY,
    viewportHeightValue,
    viewportSize.height,
    viewportSize.width,
    viewportWidthValue,
  ]);

  const gesture = useMemo(() => {
    const pan = Gesture.Pan()
      .minDistance(2)
      .onStart(() => {
        panStartX.value = translateX.value;
        panStartY.value = translateY.value;
      })
      .onUpdate((event) => {
        if (scale.value <= MIN_ZOOM) {
          translateX.value = 0;
          translateY.value = 0;
          return;
        }

        const maxX = Math.max(
          0,
          (imageWidthValue.value * scale.value - viewportWidthValue.value) / 2
        );
        const maxY = Math.max(
          0,
          (imageHeightValue.value * scale.value - viewportHeightValue.value) / 2
        );

        translateX.value = Math.max(
          -maxX,
          Math.min(maxX, panStartX.value + event.translationX)
        );
        translateY.value = Math.max(
          -maxY,
          Math.min(maxY, panStartY.value + event.translationY)
        );
      });

    const pinch = Gesture.Pinch()
      .onStart((event) => {
        pinchStartScale.value = scale.value;
        pinchStartX.value = translateX.value;
        pinchStartY.value = translateY.value;
        pinchStartFocalX.value = event.focalX;
        pinchStartFocalY.value = event.focalY;
      })
      .onUpdate((event) => {
        const nextScale = Math.max(
          MIN_ZOOM,
          Math.min(MAX_ZOOM, pinchStartScale.value * event.scale)
        );

        scale.value = nextScale;

        if (nextScale === MIN_ZOOM) {
          translateX.value = 0;
          translateY.value = 0;
          return;
        }

        const focalOffsetX = event.focalX - viewportWidthValue.value / 2;
        const focalOffsetY = event.focalY - viewportHeightValue.value / 2;
        const startFocalOffsetX =
          pinchStartFocalX.value - viewportWidthValue.value / 2;
        const startFocalOffsetY =
          pinchStartFocalY.value - viewportHeightValue.value / 2;
        const scaleRatio = nextScale / pinchStartScale.value;
        const maxX = Math.max(
          0,
          (imageWidthValue.value * nextScale - viewportWidthValue.value) / 2
        );
        const maxY = Math.max(
          0,
          (imageHeightValue.value * nextScale - viewportHeightValue.value) / 2
        );
        const nextX =
          focalOffsetX -
          (startFocalOffsetX - pinchStartX.value) * scaleRatio;
        const nextY =
          focalOffsetY -
          (startFocalOffsetY - pinchStartY.value) * scaleRatio;

        translateX.value = Math.max(-maxX, Math.min(maxX, nextX));
        translateY.value = Math.max(-maxY, Math.min(maxY, nextY));
      });

    const doubleTap = Gesture.Tap()
      .numberOfTaps(2)
      .maxDuration(300)
      .onEnd((event, success) => {
        if (!success) {
          return;
        }

        if (scale.value > MIN_ZOOM) {
          scale.value = withSpring(MIN_ZOOM);
          translateX.value = withSpring(0);
          translateY.value = withSpring(0);
          return;
        }

        const targetScale = DOUBLE_TAP_ZOOM;
        const maxX = Math.max(
          0,
          (imageWidthValue.value * targetScale - viewportWidthValue.value) / 2
        );
        const maxY = Math.max(
          0,
          (imageHeightValue.value * targetScale - viewportHeightValue.value) / 2
        );
        const tapOffsetX = event.x - viewportWidthValue.value / 2;
        const tapOffsetY = event.y - viewportHeightValue.value / 2;

        scale.value = withSpring(targetScale);
        translateX.value = withSpring(
          Math.max(-maxX, Math.min(maxX, tapOffsetX * (1 - targetScale)))
        );
        translateY.value = withSpring(
          Math.max(-maxY, Math.min(maxY, tapOffsetY * (1 - targetScale)))
        );
      });

    return Gesture.Simultaneous(pan, pinch, doubleTap);
  }, [
    imageHeightValue,
    imageWidthValue,
    panStartX,
    panStartY,
    pinchStartFocalX,
    pinchStartFocalY,
    pinchStartScale,
    pinchStartX,
    pinchStartY,
    scale,
    translateX,
    translateY,
    viewportHeightValue,
    viewportWidthValue,
  ]);

  const animatedImageStyle = useAnimatedStyle(
    () => ({
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    }),
    [scale, translateX, translateY]
  );

  function handleViewportLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setViewportSize((current) =>
      current.width === width && current.height === height
        ? current
        : { width, height }
    );
  }

  function handleClose() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    if (productId) {
      router.replace({
        pathname: "/producto/[id]",
        params: { id: productId },
      });
      return;
    }

    router.replace("/(tabs)/home");
  }

  function handleImageLoad(event: unknown) {
    setImageLoaded(true);

    if (activeImageUri.current !== imageUri) {
      return;
    }

    const eventDimensions = getImageDimensionsFromLoadEvent(event);

    if (eventDimensions) {
      setSourceSize(eventDimensions);
      return;
    }

    if (!imageUri) {
      return;
    }

    const requestId = ++imageSizeRequestId.current;
    const applyFallbackDimensions = (width: unknown, height: unknown) => {
      if (imageSizeRequestId.current !== requestId) {
        return;
      }

      const resolvedDimensions = getValidImageDimensions(width, height);
      if (resolvedDimensions) {
        setSourceSize(resolvedDimensions);
        return;
      }

      // If the platform cannot report intrinsic dimensions, keep the image
      // visible and use the measured viewport as a bounded zoom fallback.
      const viewportDimensions = getValidImageDimensions(
        viewportSize.width,
        viewportSize.height
      );
      if (viewportDimensions) {
        setSourceSize(viewportDimensions);
      }
    };

    try {
      Image.getSize(
        imageUri,
        applyFallbackDimensions,
        () =>
          applyFallbackDimensions(viewportSize.width, viewportSize.height)
      );
    } catch {
      applyFallbackDimensions(viewportSize.width, viewportSize.height);
    }
  }

  const showImageLoading =
    isFetchingImage || Boolean(imageUri && !imageLoaded && !imageFailed);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <View style={styles.viewport} onLayout={handleViewportLayout}>
        {imageUri && !imageFailed ? (
          <GestureDetector
            gesture={gesture}
            userSelect="none"
            touchAction="none"
          >
            <Animated.View style={styles.gestureSurface}>
              <Animated.View
                style={[
                  styles.imageStage,
                  {
                    width: fittedImageSize.width || "100%",
                    height: fittedImageSize.height || "100%",
                  },
                  animatedImageStyle,
                ]}
              >
                <Image
                  key={imageUri}
                  source={{ uri: imageUri }}
                  style={styles.fullImage}
                  resizeMode="contain"
                  onLoad={handleImageLoad}
                  onError={() => setImageFailed(true)}
                  accessibilityLabel="Imagen del producto a pantalla completa"
                />
              </Animated.View>
            </Animated.View>
          </GestureDetector>
        ) : null}

        {showImageLoading ? (
          <View style={styles.loadingOverlay} pointerEvents="none">
            <ActivityIndicator size="large" color="#FFFFFF" />
          </View>
        ) : null}

        {!showImageLoading && (!imageUri || imageFailed) ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>No se pudo cargar la imagen.</Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Cerrar imagen"
          style={[
            styles.closeButton,
            { top: insets.top + 12 },
          ]}
        >
          <X size={25} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000000",
  },
  viewport: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000",
  },
  gestureSurface: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  imageStage: {
    alignItems: "center",
    justifyContent: "center",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContainer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  errorText: {
    color: "#FFFFFF",
    fontSize: 15,
    textAlign: "center",
  },
  closeButton: {
    position: "absolute",
    right: 16,
    zIndex: 2,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
});
