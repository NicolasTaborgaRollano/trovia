
import { useState } from "react";

import {
  Image,
  StyleSheet,
  View,
} from "react-native";

import {
  BadgeCheck,
  Store,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  resolveCommerceImageUrl,
} from "@/features/comercios/utils/catalog.utils";

interface ComercioIdentityCardProps {
  nombre: string;

  descripcion?: string | null;

  categoria?: string | null;

  logoUrl?: string | null;

  verificado?: boolean;
}

export function ComercioIdentityCard({
  nombre,
  descripcion,
  categoria,
  logoUrl,
  verificado = false,
}: ComercioIdentityCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedLogoUrl = resolveCommerceImageUrl(logoUrl);

  return (
    <View
      style={
        styles.container
      }
    >
      <View
        style={
          styles.logoWrapper
        }
      >
        {resolvedLogoUrl && !imageFailed ? (
          <Image
            source={{
              uri: resolvedLogoUrl,
            }}
            resizeMode="cover"
            style={
              styles.logo
            }
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View
            style={
              styles.logoPlaceholder
            }
          >
            <Store
              size={38}
              color={
                Theme.colors.primary
              }
              strokeWidth={1.7}
            />
          </View>
        )}
      </View>

      <View
        style={
          styles.content
        }
      >
        <View
          style={
            styles.titleRow
          }
        >
          <AppText
            weight="bold"
            style={
              styles.name
            }
          >
            {nombre}
          </AppText>

          {verificado ? (
            <BadgeCheck
              size={21}
              color={
                Theme.colors.primary
              }
              fill="#DDD4FF"
              strokeWidth={2}
            />
          ) : null}
        </View>

        {categoria ? (
          <AppText
            style={
              styles.category
            }
          >
            {categoria}
          </AppText>
        ) : null}

        {descripcion ? (
          <AppText
            style={
              styles.description
            }
          >
            {descripcion}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      minHeight:
        112,

      marginTop:
        -24,

      paddingHorizontal:
        20,

      paddingTop:
        18,

      paddingBottom:
        12,

      borderTopLeftRadius:
        28,

      borderTopRightRadius:
        28,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      position:
        "relative",
    },

    logoWrapper: {
      width:
        96,

      height:
        96,

      marginTop:
        -56,

      marginRight:
        12,

      padding:
        4,

      borderRadius:
        22,

      backgroundColor:
        Theme.colors.white,

      shadowColor:
        "#000000",

      shadowOffset: {
        width:
          0,

        height:
          4,
      },

      shadowOpacity:
        0.13,

      shadowRadius:
        10,

      elevation:
        5,
    },

    logo: {
      width:
        "100%",

      height:
        "100%",

      borderRadius:
        18,
    },

    logoPlaceholder: {
      flex:
        1,

      borderRadius:
        18,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    content: {
      flex:
        1,

      minWidth:
        0,
    },

    titleRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap:
        6,
    },

    name: {
      flexShrink:
        1,

      fontSize:
        23,

      lineHeight:
        29,

      color:
        Theme.colors.text,
    },

    category: {
      marginTop:
        2,

      fontSize:
        13,

      lineHeight:
        16,

      color:
        Theme.colors.textSecondary,
    },

    description: {
      marginTop:
        0,

      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.textSecondary,
    },
  });
