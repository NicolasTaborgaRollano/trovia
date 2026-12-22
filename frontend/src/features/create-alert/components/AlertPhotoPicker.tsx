import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Camera,
  ImageIcon,
  Images,
  Plus,
  X,
} from "lucide-react-native";

import * as ImagePicker from "expo-image-picker";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

interface AlertPhotoPickerProps {
  image:
    | ImagePicker.ImagePickerAsset
    | null;

  onChange: (
    image:
      | ImagePicker.ImagePickerAsset
      | null
  ) => void;

  onError: (
    message: string
  ) => void;
}

export function AlertPhotoPicker({
  image,
  onChange,
  onError,
}: AlertPhotoPickerProps) {
  /*
   * =====================================================
   * GALERÍA
   * =====================================================
   */

  async function handleGallery() {
    try {
      onError("");

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (
        !permission.granted
      ) {
        onError(
          "Necesitamos permiso para acceder a tus fotos."
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync(
          {
            mediaTypes: [
              "images",
            ],

            allowsEditing:
              true,

            aspect: [
              1,
              1,
            ],

            quality:
              0.85,
          }
        );

      if (
        result.canceled
      ) {
        return;
      }

      const asset =
        result.assets[0];

      if (!asset) {
        return;
      }

      onChange(
        asset
      );
    } catch (error) {
      console.error(
        "Error seleccionando imagen:",
        error
      );

      onError(
        "No pudimos seleccionar la imagen."
      );
    }
  }

  /*
   * =====================================================
   * CÁMARA
   * =====================================================
   */

  async function handleCamera() {
    try {
      onError("");

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (
        !permission.granted
      ) {
        onError(
          "Necesitamos permiso para usar la cámara."
        );

        return;
      }

      const result =
        await ImagePicker.launchCameraAsync(
          {
            mediaTypes: [
              "images",
            ],

            allowsEditing:
              true,

            aspect: [
              1,
              1,
            ],

            quality:
              0.85,
          }
        );

      if (
        result.canceled
      ) {
        return;
      }

      const asset =
        result.assets[0];

      if (!asset) {
        return;
      }

      onChange(
        asset
      );
    } catch (error) {
      console.error(
        "Error usando cámara:",
        error
      );

      onError(
        "No pudimos abrir la cámara."
      );
    }
  }

  /*
   * =====================================================
   * QUITAR
   * =====================================================
   */

  function handleRemove() {
    onChange(
      null
    );

    onError("");
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.section
      }
    >
      {/*
       * ===============================================
       * HEADER
       * ===============================================
       */}

      <View
        style={
          styles.header
        }
      >
        <View
          style={
            styles.headerIcon
          }
        >
          <ImageIcon
            size={21}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.headerContent
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Foto de referencia
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Opcional · Una foto puede ayudar a encontrar productos visualmente parecidos.
          </AppText>
        </View>
      </View>

      {/*
       * ===============================================
       * SIN FOTO
       * ===============================================
       */}

      {!image ? (
        <View
          style={
            styles.photoBox
          }
        >
          <View
            style={
              styles.bigIcon
            }
          >
            <ImageIcon
              size={28}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />

            <View
              style={
                styles.plusBadge
              }
            >
              <Plus
                size={11}
                color={
                  Theme.colors.primary
                }
                strokeWidth={3}
              />
            </View>
          </View>

          <AppText
            weight="bold"
            style={
              styles.photoTitle
            }
          >
            Agregar una foto
          </AppText>

          <AppText
            style={
              styles.photoText
            }
          >
            Elige una imagen de tu galería como referencia.
          </AppText>

          <View
            style={
              styles.actions
            }
          >
            <Pressable
              onPress={
                handleCamera
              }
              style={({
                pressed,
              }) => [
                styles.actionButton,

                pressed &&
                  styles.pressed,
              ]}
            >
              <Camera
                size={17}
                color={
                  Theme.colors.primary
                }
                strokeWidth={2}
              />

              <AppText
                weight="medium"
                style={
                  styles.actionText
                }
              >
                Tomar foto
              </AppText>
            </Pressable>

            <Pressable
              onPress={
                handleGallery
              }
              style={({
                pressed,
              }) => [
                styles.actionButton,
                styles.galleryButton,

                pressed &&
                  styles.pressed,
              ]}
            >
              <Images
                size={17}
                color={
                  Theme.colors.primary
                }
                strokeWidth={2}
              />

              <AppText
                weight="medium"
                style={
                  styles.actionText
                }
              >
                Elegir de galería
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : (
        /*
         * ===============================================
         * FOTO SELECCIONADA
         * ===============================================
         */

        <View
          style={
            styles.previewBox
          }
        >
          <Image
            source={{
              uri:
                image.uri,
            }}
            resizeMode="cover"
            style={
              styles.previewImage
            }
          />

          <Pressable
            onPress={
              handleRemove
            }
            style={
              styles.removeButton
            }
          >
            <X
              size={18}
              color={
                Theme.colors.white
              }
              strokeWidth={2.4}
            />
          </Pressable>

          <View
            style={
              styles.previewFooter
            }
          >
            <View
              style={
                styles.previewInfo
              }
            >
              <ImageIcon
                size={16}
                color={
                  Theme.colors.primary
                }
              />

              <AppText
                weight="medium"
                style={
                  styles.previewText
                }
              >
                Foto seleccionada
              </AppText>
            </View>

            <Pressable
              onPress={
                handleGallery
              }
            >
              <AppText
                weight="bold"
                style={
                  styles.changeText
                }
              >
                Cambiar
              </AppText>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    section: {
      marginHorizontal:
        Theme.spacing.lg,

      marginTop: 21,

      paddingBottom:
        22,

      borderBottomWidth:
        1,

      borderBottomColor:
        Theme.colors.border,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      flexDirection:
        "row",

      alignItems:
        "flex-start",

      marginBottom:
        14,
    },

    headerIcon: {
      width: 48,

      height: 48,

      borderRadius: 14,

      marginRight: 12,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    headerContent: {
      flex: 1,

      minWidth: 0,

      paddingTop: 1,
    },

    title: {
      fontSize: 17,

      lineHeight: 21,

      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 3,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * PHOTO BOX
     * ===================================================
     */

    photoBox: {
      width: "100%",

      /*
       * Un poquito más largo que la referencia.
       */
      minHeight: 218,

      paddingHorizontal:
        14,

      paddingTop: 25,

      paddingBottom:
        18,

      borderWidth:
        1.5,

      borderStyle:
        "dashed",

      borderColor:
        "#B8A5F5",

      borderRadius:
        18,

      backgroundColor:
        "#FCFBFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    bigIcon: {
      width: 58,

      height: 58,

      position:
        "relative",

      borderRadius:
        17,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    plusBadge: {
      width: 18,

      height: 18,

      position:
        "absolute",

      right: 8,

      bottom: 8,

      borderRadius:
        9,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    photoTitle: {
      marginTop: 12,

      fontSize: 16,

      lineHeight: 20,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    photoText: {
      marginTop: 5,

      fontSize: 11,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * ACTIONS
     * ===================================================
     */

    actions: {
      width: "100%",

      marginTop: 18,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 10,
    },

    actionButton: {
      height: 42,

      flex: 1,

      maxWidth: 145,

      borderRadius:
        14,

      backgroundColor:
        Theme.colors.catback,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 7,
    },

    galleryButton: {
      maxWidth: 175,
    },

    actionText: {
      fontSize: 11,

      lineHeight: 14,

      color:
        Theme.colors.text,
    },

    pressed: {
      opacity: 0.75,
    },

    /*
     * ===================================================
     * PREVIEW
     * ===================================================
     */

    previewBox: {
      width: "100%",

      minHeight: 218,

      position:
        "relative",

      overflow:
        "hidden",

      borderWidth: 1,

      borderColor:
        Theme.colors.border,

      borderRadius:
        18,

      backgroundColor:
        Theme.colors.white,
    },

    previewImage: {
      width: "100%",

      height: 168,

      backgroundColor:
        Theme.colors.catback,
    },

    removeButton: {
      width: 34,

      height: 34,

      position:
        "absolute",

      top: 10,

      right: 10,

      borderRadius:
        17,

      backgroundColor:
        "rgba(15, 15, 25, 0.72)",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    previewFooter: {
      minHeight: 50,

      paddingHorizontal:
        13,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    previewInfo: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 7,
    },

    previewText: {
      fontSize: 11,

      color:
        Theme.colors.text,
    },

    changeText: {
      fontSize: 11,

      color:
        Theme.colors.primary,
    },
  });