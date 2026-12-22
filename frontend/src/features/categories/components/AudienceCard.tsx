import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowUpRight,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface AudienceCardProps {
  title: string;

  subtitle: string;

  image: ImageSourcePropType;

  onPress: () => void;
}

export function AudienceCard({
  title,
  subtitle,
  image,
  onPress,
}: AudienceCardProps) {
  return (
    <Pressable
      onPress={
        onPress
      }
      style={({
        pressed,
      }) => [
        styles.card,

        pressed &&
          styles.cardPressed,
      ]}
    >
      {/*
       * ===============================================
       * IMAGEN
       * ===============================================
       */}

      <Image
        source={
          image
        }
        resizeMode="cover"
        style={
          styles.image
        }
      />

      {/*
       * ===============================================
       * OVERLAY
       * ===============================================
       */}

      <View
        style={
          styles.overlay
        }
      />

      {/*
       * ===============================================
       * CONTENIDO
       * ===============================================
       */}

      <View
        style={
          styles.content
        }
      >
        <View
          style={
            styles.textContainer
          }
        >
          <AppText
            style={
              styles.title
            }
          >
            {title}
          </AppText>

          <AppText
            style={
              styles.subtitle
            }
          >
            {subtitle}
          </AppText>
        </View>

        <View
          style={
            styles.arrowButton
          }
        >
          <ArrowUpRight
            size={
              21
            }
            color={
              Theme.colors.text
            }
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    card: {
      position:
        "relative",

      width:
        "100%",

      height:
        190,

      borderRadius:
        24,

      overflow:
        "hidden",

      backgroundColor:
        Theme.colors.surface,

      marginBottom:
        16,
    },

    cardPressed: {
      opacity:
        0.9,

      transform: [
        {
          scale:
            0.985,
        },
      ],
    },

    image: {
      position:
        "absolute",

      top:
        0,

      left:
        0,

      right:
        0,

      bottom:
        0,

      width:
        "100%",

      height:
        "100%",
    },

    overlay: {
      position:
        "absolute",

      top:
        0,

      left:
        0,

      right:
        0,

      bottom:
        0,

      backgroundColor:
        "rgba(0,0,0,0.22)",
    },

    content: {
      flex:
        1,

      flexDirection:
        "row",

      alignItems:
        "flex-end",

      justifyContent:
        "space-between",

      padding:
        20,
    },

    textContainer: {
      flex:
        1,

      paddingRight:
        20,
    },

    title: {
      fontSize:
        29,

      lineHeight:
        34,

      fontWeight:
        "700",

      color:
        Theme.colors.white,
    },

    subtitle: {
      marginTop:
        4,

      fontSize:
        13,

      lineHeight:
        18,

      fontWeight:
        "500",

      color:
        "rgba(255,255,255,0.88)",
    },

    arrowButton: {
      width:
        46,

      height:
        46,

      borderRadius:
        23,

      justifyContent:
        "center",

      alignItems:
        "center",

      backgroundColor:
        Theme.colors.white,
    },
  });