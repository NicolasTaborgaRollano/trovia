import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  MapPin,
  Plus,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  Direccion,
} from "@/features/home/services/direccion.services";

import {
  AddressCard,
} from "./AddressCard";

interface AddressSectionProps {
  direcciones: Direccion[];

  selectedId: string | null;

  loading: boolean;

  onSelect: (
    direccionId: string
  ) => void;

  onAdd: () => void;
}

export function AddressSection({
  direcciones,
  selectedId,
  loading,
  onSelect,
  onAdd,
}: AddressSectionProps) {
  return (
    <View style={styles.container}>
      {/*
       * =================================================
       * HEADER
       * =================================================
       */}

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View
            style={
              styles.titleIcon
            }
          >
            <MapPin
              size={21}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          </View>

          <View
            style={
              styles.titleContent
            }
          >
            <AppText
              weight="bold"
              style={
                styles.title
              }
            >
              Dirección de entrega
            </AppText>

            <AppText
              style={
                styles.subtitle
              }
            >
              Selecciona o agrega una dirección.
            </AppText>
          </View>
        </View>

        {direcciones.length >
          0 && (
          <Pressable
            onPress={onAdd}
            hitSlop={8}
            style={({
              pressed,
            }) => [
              styles.addSmallButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <Plus
              size={16}
              color={
                Theme.colors.primary
              }
              strokeWidth={2.4}
            />

            <AppText
              weight="bold"
              style={
                styles.addSmallText
              }
            >
              Agregar
            </AppText>
          </Pressable>
        )}
      </View>

      {/*
       * =================================================
       * CONTENIDO
       * =================================================
       */}

      {loading ? (
        <View
          style={
            styles.loadingBox
          }
        >
          <ActivityIndicator
            size="small"
            color={
              Theme.colors.primary
            }
          />

          <AppText
            style={
              styles.loadingText
            }
          >
            Cargando tus direcciones...
          </AppText>
        </View>
      ) : direcciones.length ===
        0 ? (
        <View
          style={
            styles.empty
          }
        >
          {/*
           * =============================================
           * IMAGEN
           * =============================================
           */}

          <Image
            source={require(
              "../../../../assets/images/Extras/direccion-vacia.png"
            )}
            resizeMode="contain"
            style={
              styles.emptyImage
            }
          />

          {/*
           * =============================================
           * TEXTO
           * =============================================
           */}

          <AppText
            weight="bold"
            style={
              styles.emptyTitle
            }
          >
            Aún no tienes una dirección
          </AppText>

          <AppText
            style={
              styles.emptyText
            }
          >
            Crea una dirección para poder recibir tu pedido.
          </AppText>

          {/*
           * =============================================
           * BOTÓN
           * =============================================
           */}

          <Pressable
            onPress={onAdd}
            style={({
              pressed,
            }) => [
              styles.addButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <Plus
              size={19}
              color={
                Theme.colors.primary
              }
              strokeWidth={2.3}
            />

            <AppText
              weight="bold"
              style={
                styles.addButtonText
              }
            >
              Agregar dirección
            </AppText>
          </Pressable>
        </View>
      ) : (
        <View
          style={
            styles.list
          }
        >
          {direcciones.map(
            (
              direccion
            ) => (
              <AddressCard
                key={
                  direccion.id
                }
                direccion={
                  direccion
                }
                selected={
                  direccion.id ===
                  selectedId
                }
                onPress={() =>
                  onSelect(
                    direccion.id
                  )
                }
              />
            )
          )}
        </View>
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      marginBottom: 18,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      width: "100%",

      marginBottom: 13,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    titleRow: {
      flex: 1,

      minWidth: 0,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    titleIcon: {
      width: 42,

      height: 42,

      borderRadius: 13,

      marginRight: 10,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    titleContent: {
      flex: 1,

      minWidth: 0,
    },

    title: {
      fontSize: 18,

      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop: 2,

      fontSize: 11,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * AGREGAR PEQUEÑO
     * ===================================================
     */

    addSmallButton: {
      minHeight: 36,

      marginLeft: 8,

      paddingHorizontal: 8,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 3,
    },

    addSmallText: {
      fontSize: 12,

      lineHeight: 16,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * LISTA
     * ===================================================
     */

    list: {
      width: "100%",

      gap: 10,
    },

    /*
     * ===================================================
     * LOADING
     * ===================================================
     */

    loadingBox: {
      width: "100%",

      minHeight: 130,

      borderWidth: 1,

      borderColor:
        "#E9E6F0",

      borderRadius: 18,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    loadingText: {
      marginTop: 8,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * EMPTY
     * ===================================================
     */

    empty: {
      width: "100%",

      minHeight: 218,

      paddingHorizontal: 18,

      paddingTop: 14,

      paddingBottom: 15,

      borderWidth: 1.5,

      borderStyle:
        "dashed",

      borderColor:
        "#A98BFF",

      borderRadius: 18,

      backgroundColor:
        "#FCFAFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * IMAGEN
     * ===================================================
     */

    emptyImage: {
      width: 105,

      height: 64,

      marginBottom: 5,
    },

    /*
     * ===================================================
     * TEXTO
     * ===================================================
     */

    emptyTitle: {
      fontSize: 16,

      lineHeight: 21,

      color:
        Theme.colors.primary,

      textAlign:
        "center",
    },

    emptyText: {
      maxWidth: 300,

      marginTop: 3,

      fontSize: 11.5,

      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * BOTÓN
     * ===================================================
     */

    addButton: {
      minHeight: 43,

      marginTop: 11,

      paddingHorizontal: 20,

      borderWidth: 1.5,

      borderColor:
        Theme.colors.primary,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 7,
    },

    addButtonText: {
      fontSize: 13,

      lineHeight: 17,

      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity: 0.75,
    },
  });