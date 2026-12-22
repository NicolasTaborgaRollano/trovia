import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowRight,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export type AudienceFilter =
  | "Todos"
  | "Hombres"
  | "Mujeres"
  | "Niños";

interface StoreAudienceFilterProps {
  selected: AudienceFilter;

  onSelect: (
    value: AudienceFilter
  ) => void;

  hombreImage: ImageSourcePropType;

  mujerImage: ImageSourcePropType;

  ninosImage: ImageSourcePropType;
}

export function StoreAudienceFilter({
  selected,
  onSelect,
  hombreImage,
  mujerImage,
  ninosImage,
}: StoreAudienceFilterProps) {
  function handlePress(
    value: AudienceFilter
  ) {
    if (
      selected === value
    ) {
      onSelect(
        "Todos"
      );

      return;
    }

    onSelect(
      value
    );
  }

  return (
    <View
      style={
        styles.container
      }
    >
      {/* HOMBRE */}

      <Pressable
        onPress={() =>
          handlePress(
            "Hombres"
          )
        }
        style={({
          pressed,
        }) => [
          styles.card,

          styles.cardMan,

          selected ===
            "Hombres" &&
            styles.cardActive,

          pressed &&
            styles.pressed,
        ]}
      >
        <View
          style={
            styles.content
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Hombre
          </AppText>

          <AppText
            style={
              styles.subtitle
            }
          >
            Ver colección
          </AppText>

          <View
            style={
              styles.arrowButton
            }
          >
            <ArrowRight
              size={16}
              color="#161616"
              strokeWidth={2}
            />
          </View>
        </View>

        <Image
          source={
            hombreImage
          }
          resizeMode="contain"
          style={
            styles.personImage
          }
        />
      </Pressable>

      {/* MUJER */}

      <Pressable
        onPress={() =>
          handlePress(
            "Mujeres"
          )
        }
        style={({
          pressed,
        }) => [
          styles.card,

          styles.cardWoman,

          selected ===
            "Mujeres" &&
            styles.cardActive,

          pressed &&
            styles.pressed,
        ]}
      >
        <View
          style={
            styles.content
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Mujer
          </AppText>

          <AppText
            style={
              styles.subtitle
            }
          >
            Ver colección
          </AppText>

          <View
            style={
              styles.arrowButton
            }
          >
            <ArrowRight
              size={16}
              color="#161616"
              strokeWidth={2}
            />
          </View>
        </View>

        <Image
          source={
            mujerImage
          }
          resizeMode="contain"
          style={
            styles.personImage
          }
        />
      </Pressable>

      {/* NIÑOS */}

      <Pressable
        onPress={() =>
          handlePress(
            "Niños"
          )
        }
        style={({
          pressed,
        }) => [
          styles.card,

          styles.cardNinos,

          selected ===
            "Niños" &&
            styles.cardActive,

          pressed &&
            styles.pressed,
        ]}
      >
        <View
          style={
            styles.content
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Niños
          </AppText>

          <AppText
            style={
              styles.subtitle
            }
          >
            Ver colección
          </AppText>

          <View
            style={
              styles.arrowButton
            }
          >
            <ArrowRight
              size={16}
              color="#161616"
              strokeWidth={2}
            />
          </View>
        </View>

        <Image
          source={
            ninosImage
          }
          resizeMode="contain"
          style={
            styles.personImage
          }
        />
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      paddingHorizontal:
        20,

      marginTop:
        12,

      marginBottom:
        16,

      flexDirection:
        "row",

      gap:
        8,
    },

    card: {
      flex:
        1,

      height:
        96,

      borderRadius:
        13,

      overflow:
        "hidden",

      position:
        "relative",
    },

    /*
     * FONDOS
     */

    cardMan: {
      backgroundColor:
        "#D7E4FC",
    },

    cardWoman: {
      backgroundColor:
        "#FED4E7",
    },

    cardNinos: {
      backgroundColor:
        "#DCD4FC",
    },

    /*
     * SELECCIONADO
     */

    cardActive: {
      borderWidth:
        2,

      borderColor:
        Theme.colors.primary,
    },

    /*
     * TEXTO
     */

    content: {
      height:
        "100%",

      paddingTop:
        10,

      paddingLeft:
        9,

      paddingBottom:
        8,

      zIndex:
        2,

      alignItems:
        "flex-start",
    },

    title: {
      fontSize:
        13,

      lineHeight:
        16,

      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop:
        2,

      fontSize:
        8,

      lineHeight:
        10,

      color:
        "#777A8E",
    },

    /*
     * BOTÓN FLECHA
     */

    arrowButton: {
      width:
        28,

      height:
        28,

      borderRadius:
        14,

      marginTop:
        "auto",

      backgroundColor:
        "#FFFFFF",

      alignItems:
        "center",

      justifyContent:
        "center",

      shadowColor:
        "#000",

      shadowOpacity:
        0.05,

      shadowRadius:
        4,

      shadowOffset: {
        width: 0,
        height: 2,
      },

      elevation:
        1,
    },

    /*
     * PERSONA
     */

    personImage: {
      position:
        "absolute",

      right:
        -8,

      bottom:
        0,

      width:
        "65%",

      height:
        "105%",
    },

    pressed: {
      opacity:
        0.8,
    },
  });