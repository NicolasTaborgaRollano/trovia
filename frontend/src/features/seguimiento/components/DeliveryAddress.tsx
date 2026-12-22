import {
  StyleSheet,
  View,
} from "react-native";

import {
  MapPin,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface DeliveryAddressProps {
  direccion: string;

  referencia?: string | null;
}

export function DeliveryAddress({
  direccion,
  referencia,
}: DeliveryAddressProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      <View
        style={
          styles.addressIcon
        }
      >
        <MapPin
          size={20}
          color={
            Theme.colors.primary
          }
        />
      </View>

      <View
        style={
          styles.addressContent
        }
      >
        <AppText
          style={
            styles.addressLabel
          }
        >
          Entrega en
        </AppText>

        <AppText
          style={
            styles.addressValue
          }
        >
          {direccion}
        </AppText>

        {referencia ? (
          <AppText
            style={
              styles.reference
            }
          >
            {referencia}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flexDirection: "row",
    },

    addressIcon: {
      width: 42,

      height: 42,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight: 11,
    },

    addressContent: {
      flex: 1,
    },

    addressLabel: {
      fontSize: 10,

      color:
        Theme.colors.textMuted,

      marginBottom: 3,
    },

    addressValue: {
      fontSize: 14,

      lineHeight: 19,

      fontWeight: "600",

      color:
        Theme.colors.text,
    },

    reference: {
      marginTop: 4,

      fontSize: 11,

      lineHeight: 15,

      color:
        Theme.colors.textSecondary,
    },
  });