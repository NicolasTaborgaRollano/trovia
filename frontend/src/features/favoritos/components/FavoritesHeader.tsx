import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowLeft,
  Heart,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface FavoritesHeaderProps {
  hasFavorites: boolean;

  editing: boolean;

  onBack: () => void;

  onToggleEditing: () => void;
}

export function FavoritesHeader({
  hasFavorites,
  editing,
  onBack,
  onToggleEditing,
}: FavoritesHeaderProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      <Pressable
        onPress={
          onBack
        }
        hitSlop={10}
        style={({
          pressed,
        }) => [
          styles.backButton,

          pressed &&
            styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <ArrowLeft
          size={23}
          color={
            Theme.colors.text
          }
          strokeWidth={2.2}
        />
      </Pressable>

      <View
        style={[
          styles.center,

          hasFavorites &&
            styles.centerLeft,
        ]}
      >
        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Favoritos
        </AppText>

        <AppText
          style={
            styles.subtitle
          }
        >
          Tus productos guardados
        </AppText>
      </View>

      {hasFavorites ? (
        <Pressable
          onPress={
            onToggleEditing
          }
          style={({
            pressed,
          }) => [
            styles.editButton,

            pressed &&
              styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <AppText
            weight="medium"
            style={
              styles.editText
            }
          >
            {editing
              ? "Listo"
              : "Editar"}
          </AppText>
        </Pressable>
      ) : (
        <View
          style={
            styles.heartButton
          }
        >
          <Heart
            size={27}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      minHeight:
        66,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    backButton: {
      width:
        44,

      height:
        44,

      borderRadius:
        22,

      backgroundColor:
        "#F2EEFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    center: {
      flex:
        1,

      paddingHorizontal:
        10,

      alignItems:
        "center",
    },

    centerLeft: {
      alignItems:
        "flex-start",
    },

    title: {
      fontSize:
        27,

      lineHeight:
        32,

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop:
        2,

      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.textSecondary,
    },

    heartButton: {
      width:
        44,

      height:
        44,

      borderRadius:
        22,

      backgroundColor:
        "#F2EEFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    editButton: {
      minWidth:
        72,

      height:
        42,

      paddingHorizontal:
        16,

      borderRadius:
        14,

      backgroundColor:
        "#F2EEFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    editText: {
      fontSize:
        13,

      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity:
        0.65,
    },
  });