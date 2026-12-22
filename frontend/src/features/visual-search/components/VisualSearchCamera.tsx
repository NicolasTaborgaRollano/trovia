import {
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import {
  CameraView,
  useCameraPermissions,
} from "expo-camera";

import type {
  CameraType,
} from "expo-camera";

import * as ImagePicker from "expo-image-picker";

import {
  router,
} from "expo-router";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  Camera,
  Flashlight,
  Image as ImageIcon,
  Lightbulb,
  RefreshCcw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
  Zap,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  VisualSearchBottomSheet,
} from "./VisualSearchBottomSheet";

import {
  VisualSearchLoading,
} from "./VisualSearchLoading";

import {
  useVisualSearch,
} from "../hooks/useVisualSearch";

const CAMERA_PERMISSION_IMAGE = require(
  "../../../../assets/images/Camara.png"
);

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function VisualSearchCamera() {
  const insets = useSafeAreaInsets();

  const {
    width,
  } = useWindowDimensions();

  /*
   * ===================================================
   * REFERENCIA DE CÁMARA
   * ===================================================
   */

  const cameraRef =
    useRef<CameraView | null>(null);

  /*
   * ===================================================
   * PERMISOS
   * ===================================================
   */

  const [
    permission,
    requestPermission,
  ] = useCameraPermissions();

  /*
   * ===================================================
   * ESTADOS DE CÁMARA
   * ===================================================
   */

  const [
    facing,
    setFacing,
  ] = useState<CameraType>("back");

  const [
    cameraReady,
    setCameraReady,
  ] = useState(false);

  const [
    takingPicture,
    setTakingPicture,
  ] = useState(false);

  const [
    torchEnabled,
    setTorchEnabled,
  ] = useState(false);

  /*
   * ===================================================
   * RESULTADOS
   * ===================================================
   */

  const [
    sheetVisible,
    setSheetVisible,
  ] = useState(false);

  const [
    localError,
    setLocalError,
  ] = useState<string | null>(null);

  /*
   * ===================================================
   * BÚSQUEDA VISUAL
   * ===================================================
   */

  const {
    productos,
    loading,
    error,
    searchByImage,
    clearResults,
    clearError,
  } = useVisualSearch();

  /*
   * ===================================================
   * MEDIDAS RESPONSIVAS
   * ===================================================
   */

  const frameSize =
    Math.min(
      width - 80,
      320
    );

  /*
   * ===================================================
   * DISPONIBILIDAD DE LINTERNA
   * ===================================================
   */

  const torchAvailable =
    Platform.OS !== "web" &&
    facing === "back";

  /*
   * ===================================================
   * VOLVER
   * ===================================================
   */

  function handleBack() {
    setTorchEnabled(false);

    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  /*
   * ===================================================
   * SOLICITAR PERMISO
   * ===================================================
   */

  async function handleRequestPermission() {
    try {
      if (
        permission &&
        !permission.canAskAgain &&
        Platform.OS !== "web"
      ) {
        await Linking.openSettings();

        return;
      }

      await requestPermission();
    } catch (permissionError) {
      console.error(
        "Error solicitando permiso de cámara:",
        permissionError
      );
    }
  }

  /*
   * ===================================================
   * CAMBIAR CÁMARA
   * ===================================================
   */

  function handleFlipCamera() {
    if (
      loading ||
      takingPicture
    ) {
      return;
    }

    setCameraReady(false);

    setTorchEnabled(false);

    setFacing(
      (current) =>
        current === "back"
          ? "front"
          : "back"
    );
  }

  /*
   * ===================================================
   * LINTERNA
   * ===================================================
   */

  function handleToggleTorch() {
    if (
      !torchAvailable ||
      loading ||
      takingPicture
    ) {
      return;
    }

    setTorchEnabled(
      (current) => !current
    );
  }

  /*
   * ===================================================
   * PROCESAR IMAGEN
   * ===================================================
   */

  async function processImage(
    uri: string
  ) {
    setLocalError(null);

    setSheetVisible(false);

    clearError();

    clearResults();

    try {
      const response =
        await searchByImage(uri);

      if (response) {
        setSheetVisible(true);
      }
    } catch (searchError) {
      console.error(
        "Error realizando búsqueda visual:",
        searchError
      );

      setLocalError(
        "No pudimos analizar la imagen. Inténtalo nuevamente."
      );
    }
  }

  /*
   * ===================================================
   * CAPTURAR FOTO
   * ===================================================
   */

  async function handleCapture() {
    if (
      takingPicture ||
      loading ||
      !cameraReady ||
      !cameraRef.current
    ) {
      return;
    }

    try {
      setTakingPicture(true);

      setLocalError(null);

      const photo =
        await cameraRef.current.takePictureAsync({
          quality: 0.8,

          skipProcessing: false,
        });

      if (!photo?.uri) {
        throw new Error(
          "No se pudo obtener la fotografía."
        );
      }

      await processImage(
        photo.uri
      );
    } catch (captureError) {
      console.error(
        "Error capturando fotografía:",
        captureError
      );

      setLocalError(
        "No se pudo tomar la fotografía. Inténtalo nuevamente."
      );
    } finally {
      setTakingPicture(false);
    }
  }

  /*
   * ===================================================
   * SELECCIONAR IMAGEN DE GALERÍA
   * ===================================================
   */

  async function handleGallery() {
    if (
      loading ||
      takingPicture
    ) {
      return;
    }

    try {
      setLocalError(null);

      if (Platform.OS !== "web") {
        const galleryPermission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!galleryPermission.granted) {
          setLocalError(
            "Necesitamos permiso para acceder a tus fotos."
          );

          return;
        }
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],

          allowsEditing: false,

          quality: 0.8,
        });

      if (
        result.canceled ||
        !result.assets?.length
      ) {
        return;
      }

      const image =
        result.assets[0];

      if (!image?.uri) {
        setLocalError(
          "No se pudo obtener la imagen seleccionada."
        );

        return;
      }

      await processImage(
        image.uri
      );
    } catch (galleryError) {
      console.error(
        "Error seleccionando imagen:",
        galleryError
      );

      setLocalError(
        "No pudimos seleccionar la imagen. Inténtalo nuevamente."
      );
    }
  }

  /*
   * ===================================================
   * NUEVA BÚSQUEDA
   * ===================================================
   */

  function handleNewSearch() {
    setSheetVisible(false);

    setLocalError(null);

    clearResults();

    clearError();
  }

  /*
   * ===================================================
   * CERRAR RESULTADOS
   * ===================================================
   */

  function handleCloseResults() {
    setSheetVisible(false);
  }

  /*
   * ===================================================
   * CONSULTANDO PERMISOS
   * ===================================================
   */

  if (!permission) {
    return (
      <View style={styles.permissionLoading}>
        <ActivityIndicator
          size="large"
          color={Theme.colors.primary}
        />

        <AppText style={styles.permissionLoadingText}>
          Preparando cámara...
        </AppText>
      </View>
    );
  }

  /*
   * ===================================================
   * PANTALLA DE PERMISOS
   * ===================================================
   */

  if (!permission.granted) {
    const requiresSettings =
      !permission.canAskAgain;

    return (
      <View style={styles.permissionScreen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.permissionContent
          }
        >
          <View style={styles.permissionHero}>
            <Image
              source={CAMERA_PERMISSION_IMAGE}
              style={styles.permissionImage}
              resizeMode="contain"
              accessibilityLabel="Ilustración de búsqueda de productos con cámara"
            />
          </View>

          <AppText
            weight="bold"
            style={styles.permissionTitle}
          >
            Permiso de cámara
          </AppText>

          <AppText style={styles.permissionDescription}>
            Trovia necesita acceso a tu cámara para
            buscar productos similares.
          </AppText>

          <View style={styles.permissionBenefits}>
            <View style={styles.permissionBenefit}>
              <View style={styles.benefitIcon}>
                <Search
                  size={25}
                  color={Theme.colors.primary}
                />
              </View>

              <AppText style={styles.benefitText}>
                Busca productos{"\n"}
                con una foto
              </AppText>
            </View>

            <View style={styles.benefitDivider} />

            <View style={styles.permissionBenefit}>
              <View style={styles.benefitIcon}>
                <Zap
                  size={25}
                  color={Theme.colors.primary}
                />
              </View>

              <AppText style={styles.benefitText}>
                Encuentra{"\n"}
                similares al instante
              </AppText>
            </View>

            <View style={styles.benefitDivider} />

            <View style={styles.permissionBenefit}>
              <View style={styles.benefitIcon}>
                <ShoppingBag
                  size={25}
                  color={Theme.colors.primary}
                />
              </View>

              <AppText style={styles.benefitText}>
                Descubre tiendas{"\n"}
                y precios
              </AppText>
            </View>
          </View>

          <Pressable
            onPress={handleRequestPermission}
            accessibilityRole="button"
            style={styles.permissionPrimaryButton}
          >
            <AppText
              weight="bold"
              style={styles.permissionPrimaryText}
            >
              {requiresSettings &&
              Platform.OS !== "web"
                ? "Abrir configuración"
                : "Permitir cámara"}
            </AppText>
          </Pressable>

          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            style={styles.permissionSecondaryButton}
          >
            <AppText
              weight="bold"
              style={styles.permissionSecondaryText}
            >
              Volver
            </AppText>
          </Pressable>

          <View style={styles.privacy}>
            <View style={styles.privacyRow}>
              <ShieldCheck
                size={18}
                color={Theme.colors.textMuted}
              />

              <AppText style={styles.privacyTitle}>
                Tu privacidad es importante.
              </AppText>
            </View>

            <AppText style={styles.privacyText}>
              Usamos la cámara para realizar búsquedas
              visuales de productos.
            </AppText>

            {requiresSettings && (
              <AppText style={styles.permissionHint}>
                {Platform.OS === "web"
                  ? "Habilita la cámara desde la configuración del navegador y recarga la página."
                  : "Activa el permiso desde la configuración del dispositivo."}
              </AppText>
            )}
          </View>
        </ScrollView>
      </View>
    );
  }

  /*
   * ===================================================
   * CÁMARA AUTORIZADA
   * ===================================================
   */

  const visibleError =
    localError ?? error;

  const showCameraControls =
    !sheetVisible &&
    !loading &&
    !visibleError;

  return (
    <View style={styles.container}>
      {/*
       * ===============================================
       * VISTA PREVIA
       * ===============================================
       */}

      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        enableTorch={
          torchAvailable &&
          torchEnabled
        }
        onCameraReady={() => {
          setCameraReady(true);
        }}
      />

      {/*
       * ===============================================
       * SOMBRA SUPERIOR
       * ===============================================
       */}

      <View
        style={styles.topOverlay}
        pointerEvents="none"
      />

      {/*
       * ===============================================
       * HEADER
       * ===============================================
       */}

      <View
        style={[
          styles.header,
          {
            top: insets.top + 10,
          },
        ]}
      >
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Cerrar cámara"
          hitSlop={10}
          style={({ pressed }) => [
            styles.headerButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <X
            size={27}
            color={Theme.colors.white}
            strokeWidth={2}
          />
        </Pressable>

        <View style={styles.headerCenter}>
          <AppText
            weight="bold"
            style={styles.headerTitle}
          >
            Buscar con cámara
          </AppText>

          <AppText style={styles.headerSubtitle}>
            Encuentra productos similares
          </AppText>
        </View>

        <Pressable
          onPress={handleFlipCamera}
          disabled={
            loading ||
            takingPicture
          }
          accessibilityRole="button"
          accessibilityLabel="Cambiar cámara"
          hitSlop={10}
          style={({ pressed }) => [
            styles.headerButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <RotateCcw
            size={26}
            color={Theme.colors.white}
            strokeWidth={2}
          />
        </Pressable>
      </View>

      {/*
       * ===============================================
       * CONSEJO SUPERIOR
       * ===============================================
       */}

      {!sheetVisible && (
        <View
          style={[
            styles.tipCard,
            {
              top: insets.top + 94,
            },
          ]}
        >
          <View style={styles.tipIcon}>
            <Lightbulb
              size={28}
              color="#9D67FF"
              strokeWidth={1.8}
            />
          </View>

          <View style={styles.tipContent}>
            <AppText
              weight="bold"
              style={styles.tipTitle}
            >
              Consejo
            </AppText>

            <AppText style={styles.tipDescription}>
              Asegúrate de que el producto esté bien
              iluminado y dentro del cuadro.
            </AppText>
          </View>
        </View>
      )}

      {/*
       * ===============================================
       * MARCO DE ESCANEO
       * ===============================================
       */}

      {showCameraControls && (
        <View
          pointerEvents="none"
          style={[
            styles.scanArea,
            {
              top: insets.top + 185,
            },
          ]}
        >
          <View
            style={[
              styles.scanFrame,
              {
                width: frameSize,
                height: frameSize,
              },
            ]}
          >
            <View
              style={[
                styles.corner,
                styles.cornerTopLeft,
              ]}
            />

            <View
              style={[
                styles.corner,
                styles.cornerTopRight,
              ]}
            />

            <View
              style={[
                styles.corner,
                styles.cornerBottomLeft,
              ]}
            />

            <View
              style={[
                styles.corner,
                styles.cornerBottomRight,
              ]}
            />
          </View>

          <View style={styles.scanInstruction}>
            <AppText style={styles.scanInstructionText}>
              Coloca el producto dentro del cuadro
            </AppText>
          </View>
        </View>
      )}

      {/*
       * ===============================================
       * ERROR
       * ===============================================
       */}

      {!loading &&
        visibleError && (
          <View style={styles.errorContainer}>
            <AppText
              weight="bold"
              style={styles.errorTitle}
            >
              No pudimos analizar la imagen
            </AppText>

            <AppText style={styles.errorText}>
              {visibleError}
            </AppText>

            <Pressable
              onPress={handleNewSearch}
              accessibilityRole="button"
              style={styles.retryButton}
            >
              <RefreshCcw
                size={17}
                color={Theme.colors.white}
              />

              <AppText
                weight="bold"
                style={styles.retryButtonText}
              >
                Intentar otra vez
              </AppText>
            </Pressable>
          </View>
        )}

      {/*
       * ===============================================
       * CONTROLES INFERIORES
       * ===============================================
       */}

      {showCameraControls && (
        <View style={styles.controls}>
          <Pressable
            onPress={handleGallery}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar imagen de galería"
            style={({ pressed }) => [
              styles.sideControl,

              pressed &&
                styles.pressed,
            ]}
          >
            <View style={styles.sideButton}>
              <ImageIcon
                size={27}
                color={Theme.colors.white}
                strokeWidth={1.8}
              />
            </View>

            <AppText style={styles.sideLabel}>
              Galería
            </AppText>
          </Pressable>

          <Pressable
            onPress={handleCapture}
            disabled={
              !cameraReady ||
              takingPicture
            }
            accessibilityRole="button"
            accessibilityLabel="Tomar fotografía"
            style={({ pressed }) => [
              styles.captureButton,

              pressed &&
                styles.pressed,

              (!cameraReady ||
                takingPicture) &&
                styles.disabledButton,
            ]}
          >
            <View style={styles.captureInner}>
              <Camera
                size={40}
                color={Theme.colors.white}
                strokeWidth={2}
              />
            </View>
          </Pressable>

          <Pressable
            onPress={handleToggleTorch}
            disabled={
              !torchAvailable ||
              takingPicture
            }
            accessibilityRole="button"
            accessibilityLabel={
              torchEnabled
                ? "Apagar linterna"
                : "Encender linterna"
            }
            accessibilityState={{
              disabled: !torchAvailable,
              selected: torchEnabled,
            }}
            style={({ pressed }) => [
              styles.sideControl,

              pressed &&
                styles.pressed,

              !torchAvailable &&
                styles.disabledButton,
            ]}
          >
            <View
              style={[
                styles.sideButton,

                torchEnabled &&
                  styles.sideButtonActive,
              ]}
            >
              <Flashlight
                size={27}
                color={
                  torchEnabled
                    ? "#E8D7FF"
                    : Theme.colors.white
                }
                strokeWidth={1.8}
              />
            </View>

            <AppText style={styles.sideLabel}>
              Linterna
            </AppText>
          </Pressable>
        </View>
      )}

      {/*
       * ===============================================
       * CARGA IA
       * ===============================================
       */}

      <VisualSearchLoading
        visible={loading}
      />

      {/*
       * ===============================================
       * RESULTADOS
       * ===============================================
       */}

      <VisualSearchBottomSheet
        visible={sheetVisible}
        productos={productos}
        onClose={handleCloseResults}
      />
    </View>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles = StyleSheet.create({
  /*
   * ===================================================
   * CONTENEDOR
   * ===================================================
   */

  container: {
    flex: 1,
    backgroundColor: "#292522",
    position: "relative",
    overflow: "hidden",
  },

  /*
   * CORRECCIÓN:
   *
   * StyleSheet.absoluteFillObject no existe.
   * La propiedad correcta es StyleSheet.absoluteFill.
   */

  camera: {
    ...StyleSheet.absoluteFill,
  },

  /*
   * ===================================================
   * SOMBRA SUPERIOR
   * ===================================================
   */

  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 260,
    backgroundColor: "rgba(0,0,0,0.24)",
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    position: "absolute",
    left: 18,
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 20,
  },

  headerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.42)",
    justifyContent: "center",
    alignItems: "center",
  },

  headerCenter: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 8,
  },

  headerTitle: {
    fontSize: 19,
    lineHeight: 26,
    color: Theme.colors.white,
    textAlign: "center",
  },

  headerSubtitle: {
    marginTop: 5,
    fontSize: 12,
    lineHeight: 17,
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
  },

  /*
   * ===================================================
   * CONSEJO
   * ===================================================
   */

  tipCard: {
    position: "absolute",
    left: 22,
    right: 22,
    minHeight: 81,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 23,
    backgroundColor: "rgba(44,38,75,0.89)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    zIndex: 12,
  },

  tipIcon: {
    width: 35,
    alignItems: "center",
    justifyContent: "center",
  },

  tipContent: {
    flex: 1,
  },

  tipTitle: {
    fontSize: 14,
    lineHeight: 20,
    color: Theme.colors.white,
  },

  tipDescription: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 18,
    color: "rgba(255,255,255,0.90)",
  },

  /*
   * ===================================================
   * ESCANEO
   * ===================================================
   */

  scanArea: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 5,
  },

  scanFrame: {
    position: "relative",
  },

  corner: {
    position: "absolute",
    width: 43,
    height: 43,
    borderColor: Theme.colors.white,
  },

  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 21,
  },

  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 21,
  },

  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 21,
  },

  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 21,
  },

  scanInstruction: {
    marginTop: 18,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  scanInstructionText: {
    color: Theme.colors.white,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },

  /*
   * ===================================================
   * CONTROLES
   * ===================================================
   */

  controls: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 145,
    height: 110,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 25,
  },

  sideControl: {
    width: 86,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  sideButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(0,0,0,0.44)",
    justifyContent: "center",
    alignItems: "center",
  },

  sideButtonActive: {
    backgroundColor: Theme.colors.primary,
  },

  sideLabel: {
    fontSize: 12,
    lineHeight: 17,
    color: Theme.colors.white,
    textAlign: "center",
  },

  /*
   * ===================================================
   * BOTÓN CENTRAL
   * ===================================================
   */

  captureButton: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 5,
    borderColor: Theme.colors.white,
    backgroundColor: "transparent",
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  captureInner: {
    width: "100%",
    height: "100%",
    borderRadius: 40,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  /*
   * ===================================================
   * ERROR
   * ===================================================
   */

  errorContainer: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 175,
    padding: 18,
    borderRadius: 20,
    backgroundColor: "rgba(20,20,20,0.92)",
    alignItems: "center",
    zIndex: 35,
  },

  errorTitle: {
    fontSize: 15,
    color: Theme.colors.white,
    textAlign: "center",
  },

  errorText: {
    marginTop: 7,
    fontSize: 12,
    lineHeight: 18,
    color: "rgba(255,255,255,0.80)",
    textAlign: "center",
  },

  retryButton: {
    marginTop: 15,
    minHeight: 42,
    paddingHorizontal: 18,
    borderRadius: 21,
    backgroundColor: Theme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  retryButtonText: {
    fontSize: 12,
    color: Theme.colors.white,
  },

  /*
   * ===================================================
   * PERMISOS
   * ===================================================
   */

  permissionLoading: {
    flex: 1,
    backgroundColor: Theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },

  permissionLoadingText: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
  },

  permissionScreen: {
    flex: 1,
    backgroundColor: Theme.colors.white,
  },

  permissionContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  /*
   * ===================================================
   * ILUSTRACIÓN DE PERMISO
   * ===================================================
   */

  permissionHero: {
    width: "100%",
    height: 265,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },

  permissionImage: {
    width: "100%",
    height: "100%",
  },

  /*
   * ===================================================
   * TEXTO PERMISO
   * ===================================================
   */

  permissionTitle: {
    fontSize: 27,
    lineHeight: 35,
    color: Theme.colors.text,
    textAlign: "center",
  },

  permissionDescription: {
    marginTop: 12,
    marginBottom: 28,
    fontSize: 15,
    lineHeight: 23,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },

  /*
   * ===================================================
   * BENEFICIOS PERMISO
   * ===================================================
   */

  permissionBenefits: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 32,
  },

  permissionBenefit: {
    flex: 1,
    alignItems: "center",
  },

  benefitIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F1E9FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  benefitText: {
    fontSize: 11,
    lineHeight: 16,
    color: Theme.colors.text,
    textAlign: "center",
  },

  benefitDivider: {
    width: 1,
    height: 60,
    backgroundColor: "#E8E6EF",
    marginHorizontal: 5,
  },

  /*
   * ===================================================
   * BOTONES PERMISO
   * ===================================================
   */

  permissionPrimaryButton: {
    width: "100%",
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: Theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  permissionPrimaryText: {
    fontSize: 15,
    color: Theme.colors.white,
  },

  permissionSecondaryButton: {
    width: "100%",
    minHeight: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  permissionSecondaryText: {
    fontSize: 15,
    color: Theme.colors.primary,
  },

  /*
   * ===================================================
   * PRIVACIDAD
   * ===================================================
   */

  privacy: {
    marginTop: 28,
    alignItems: "center",
  },

  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  privacyTitle: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },

  privacyText: {
    marginTop: 6,
    fontSize: 11,
    lineHeight: 17,
    color: Theme.colors.textMuted,
    textAlign: "center",
  },

  permissionHint: {
    marginTop: 12,
    fontSize: 11,
    lineHeight: 17,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },

  /*
   * ===================================================
   * ESTADOS
   * ===================================================
   */

  pressed: {
    opacity: 0.7,
  },

  disabledButton: {
    opacity: 0.45,
  },
});
