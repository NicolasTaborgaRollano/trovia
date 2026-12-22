import {
  StyleSheet,
  View,
} from "react-native";

import {
  Bike,
  Phone,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface DeliveryInfoProps {
  repartidorNombre?: string | null;

  repartidorTelefono?: string | null;
}

export function DeliveryInfo({
  repartidorNombre,
  repartidorTelefono,
}: DeliveryInfoProps) {
  return (
    <View>
      <AppText
        style={
          styles.sectionTitle
        }
      >
        Delivery
      </AppText>

      {repartidorNombre ? (
        <>
          <View
            style={
              styles.deliveryPerson
            }
          >
            <View
              style={
                styles.deliveryAvatar
              }
            >
              <Bike
                size={22}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <View
              style={
                styles.deliveryPersonContent
              }
            >
              <AppText
                style={
                  styles.deliveryName
                }
              >
                {
                  repartidorNombre
                }
              </AppText>

              <AppText
                style={
                  styles.deliveryRole
                }
              >
                Repartidor
              </AppText>
            </View>
          </View>

          {repartidorTelefono ? (
            <View
              style={
                styles.deliveryPhone
              }
            >
              <Phone
                size={17}
                color={
                  Theme.colors.primary
                }
              />

              <AppText
                style={
                  styles.deliveryPhoneText
                }
              >
                {
                  repartidorTelefono
                }
              </AppText>
            </View>
          ) : null}
        </>
      ) : (
        <View
          style={
            styles.waitingDelivery
          }
        >
          <Bike
            size={21}
            color={
              Theme.colors.textMuted
            }
          />

          <AppText
            style={
              styles.waitingDeliveryText
            }
          >
            Todavía no se asignó un repartidor.
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    sectionTitle: {
      fontSize: 17,

      lineHeight: 21,

      fontWeight: "700",

      color:
        Theme.colors.text,

      marginBottom: 14,
    },

    deliveryPerson: {
      flexDirection: "row",

      alignItems: "center",
    },

    deliveryAvatar: {
      width: 46,

      height: 46,

      borderRadius: 23,

      backgroundColor:
        Theme.colors.catback,

      justifyContent: "center",

      alignItems: "center",

      marginRight: 11,
    },

    deliveryPersonContent: {
      flex: 1,
    },

    deliveryName: {
      fontSize: 14,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    deliveryRole: {
      marginTop: 2,

      fontSize: 10,

      color:
        Theme.colors.textMuted,
    },

    deliveryPhone: {
      marginTop: 12,

      flexDirection: "row",

      alignItems: "center",

      gap: 7,
    },

    deliveryPhoneText: {
      fontSize: 12,

      fontWeight: "600",

      color:
        Theme.colors.primary,
    },

    waitingDelivery: {
      minHeight: 54,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      flexDirection: "row",

      alignItems: "center",

      paddingHorizontal: 14,

      gap: 9,
    },

    waitingDeliveryText: {
      flex: 1,

      fontSize: 11,

      lineHeight: 16,

      color:
        Theme.colors.textSecondary,
    },
  });