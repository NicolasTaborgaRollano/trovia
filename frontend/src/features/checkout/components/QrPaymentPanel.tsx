import {
  ActivityIndicator,
  Image,
  StyleSheet,
  View,
} from "react-native";

import {
  QrCode,
  ShieldCheck,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface QrPaymentPanelProps {
  qrImageUrl?: string | null;

  loading?: boolean;

  amount?: number | null;

  reference?: string | null;
}

function formatPrice(
  value: number
) {
  return `Bs ${value.toFixed(
    2
  )}`;
}

export function QrPaymentPanel({
  qrImageUrl = null,
  loading = false,
  amount = null,
  reference = null,
}: QrPaymentPanelProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * =================================================
       * HEADER
       * =================================================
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
          <QrCode
            size={23}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.headerText
          }
        >
          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Pago con QR
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Escanea el código desde tu aplicación bancaria.
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * QR
       * =================================================
       */}

      <View
        style={
          styles.qrArea
        }
      >
        {loading ? (
          <>
            <ActivityIndicator
              size="large"
              color={
                Theme.colors.primary
              }
            />

            <AppText
              style={
                styles.loadingText
              }
            >
              Generando código QR...
            </AppText>
          </>
        ) : qrImageUrl ? (
          <Image
            source={{
              uri: qrImageUrl,
            }}
            resizeMode="contain"
            style={
              styles.qrImage
            }
          />
        ) : (
          <View
            style={
              styles.emptyQr
            }
          >
            <View
              style={
                styles.emptyQrIcon
              }
            >
              <QrCode
                size={64}
                color={
                  Theme.colors.primary
                }
                strokeWidth={1.4}
              />
            </View>

            <AppText
              weight="bold"
              style={
                styles.emptyTitle
              }
            >
              QR pendiente
            </AppText>

            <AppText
              style={
                styles.emptyText
              }
            >
              El código aparecerá aquí cuando el proveedor de pagos lo genere.
            </AppText>
          </View>
        )}
      </View>

      {/*
       * =================================================
       * INFORMACIÓN
       * =================================================
       */}

      {(amount !== null ||
        reference) && (
        <View
          style={
            styles.info
          }
        >
          {amount !==
            null && (
            <View
              style={
                styles.infoRow
              }
            >
              <AppText
                style={
                  styles.infoLabel
                }
              >
                Total a pagar
              </AppText>

              <AppText
                weight="bold"
                style={
                  styles.amount
                }
              >
                {formatPrice(
                  amount
                )}
              </AppText>
            </View>
          )}

          {!!reference && (
            <>
              <View
                style={
                  styles.divider
                }
              />

              <View
                style={
                  styles.infoRow
                }
              >
                <AppText
                  style={
                    styles.infoLabel
                  }
                >
                  Referencia
                </AppText>

                <AppText
                  weight="medium"
                  numberOfLines={
                    1
                  }
                  style={
                    styles.reference
                  }
                >
                  {reference}
                </AppText>
              </View>
            </>
          )}
        </View>
      )}

      {/*
       * =================================================
       * SEGURIDAD
       * =================================================
       */}

      <View
        style={
          styles.security
        }
      >
        <View
          style={
            styles.securityIcon
          }
        >
          <ShieldCheck
            size={19}
            color="#20A66A"
            strokeWidth={2}
          />
        </View>

        <AppText
          style={
            styles.securityText
          }
        >
          Confirma el monto y el destinatario desde tu aplicación bancaria antes de pagar.
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 17,

      borderWidth: 1,

      borderColor:
        "#ECE9F2",

      borderRadius: 20,

      backgroundColor:
        Theme.colors.white,

      marginBottom: 14,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      width: "100%",

      marginBottom: 16,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    headerIcon: {
      width: 46,
      height: 46,

      marginRight: 11,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    headerText: {
      flex: 1,
      minWidth: 0,
    },

    title: {
      fontSize: 17,
      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 2,

      fontSize: 11,
      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * QR
     * ===================================================
     */

    qrArea: {
      width: "100%",

      minHeight: 235,

      borderRadius: 18,

      backgroundColor:
        "#FAF9FD",

      alignItems:
        "center",

      justifyContent:
        "center",

      overflow:
        "hidden",
    },

    qrImage: {
      width: 210,
      height: 210,
    },

    loadingText: {
      marginTop: 11,

      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    emptyQr: {
      maxWidth: 270,

      alignItems:
        "center",

      paddingHorizontal: 18,
    },

    emptyQrIcon: {
      width: 104,
      height: 104,

      marginBottom: 10,

      borderRadius: 25,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    emptyTitle: {
      fontSize: 15,
      lineHeight: 20,

      color:
        Theme.colors.text,
    },

    emptyText: {
      marginTop: 5,

      fontSize: 11,
      lineHeight: 17,

      textAlign:
        "center",

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * INFORMACIÓN
     * ===================================================
     */

    info: {
      width: "100%",

      marginTop: 14,

      paddingHorizontal: 14,
      paddingVertical: 12,

      borderRadius: 14,

      backgroundColor:
        Theme.colors.catback,
    },

    infoRow: {
      width: "100%",

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap: 12,
    },

    infoLabel: {
      fontSize: 11,
      lineHeight: 16,

      color:
        Theme.colors
          .textSecondary,
    },

    amount: {
      fontSize: 15,
      lineHeight: 20,

      color:
        Theme.colors.primary,
    },

    reference: {
      flex: 1,

      textAlign:
        "right",

      fontSize: 11,
      lineHeight: 16,

      color:
        Theme.colors.text,
    },

    divider: {
      width: "100%",

      height: 1,

      marginVertical: 10,

      backgroundColor:
        "#DDD7ED",
    },

    /*
     * ===================================================
     * SEGURIDAD
     * ===================================================
     */

    security: {
      width: "100%",

      minHeight: 58,

      marginTop: 14,

      paddingHorizontal: 12,
      paddingVertical: 10,

      borderRadius: 14,

      backgroundColor:
        "#F2FBF7",

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    securityIcon: {
      width: 35,
      height: 35,

      marginRight: 10,

      borderRadius: 11,

      backgroundColor:
        "#E2F6EB",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    securityText: {
      flex: 1,

      fontSize: 10,
      lineHeight: 15,

      color:
        Theme.colors
          .textSecondary,
    },
  });