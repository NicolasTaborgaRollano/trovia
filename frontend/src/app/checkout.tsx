import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Screen,
} from "@/components/Screen";

import {
  Theme,
} from "@/theme";

import {
  CheckoutHeader,
} from "@/features/checkout/components/CheckoutHeader";

import {
  CheckoutIntroCard,
} from "@/features/checkout/components/CheckoutIntroCard";

import {
  PersonalInfoCard,
} from "@/features/checkout/components/PersonalInfoCard";

import {
  PhoneSection,
} from "@/features/checkout/components/PhoneSection";

import {
  AddressSection,
} from "@/features/checkout/components/AddressSection";

import {
  CheckoutBottomBar,
} from "@/features/checkout/components/CheckoutBottomBar";

import {
  useCheckoutDelivery,
} from "@/features/checkout/hooks/useCheckoutDelivery";

export default function CheckoutScreen() {
  const {
    /*
     * Usuario
     */
    user,

    /*
     * Teléfono
     */
    telefono,
    guardandoTelefono,

    handleTelefonoChange,
    handleGuardarTelefono,

    /*
     * Direcciones
     */
    direcciones,
    direccionSeleccionadaId,
    cargandoDirecciones,

    handleSelectDireccion,
    handleNuevaDireccion,

    /*
     * Checkout
     */
    error,
    puedeContinuar,

    handleGoBack,
    handleProcederPago,
  } =
    useCheckoutDelivery();

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={
          styles.container
        }
      >
        {/*
         * ===============================================
         * HEADER + PASOS
         * ===============================================
         */}

        <CheckoutHeader
          step={1}
          subtitle="Completa tus datos para finalizar tu compra"
          onBack={
            handleGoBack
          }
        />

        {/*
         * ===============================================
         * INTRO
         * ===============================================
         */}

        <CheckoutIntroCard />

        {/*
         * ===============================================
         * INFORMACIÓN PERSONAL
         * ===============================================
         */}

        <PersonalInfoCard
          name={
            user?.name ??
            ""
          }
          email={
            user?.email ??
            ""
          }
        />

        {/*
         * ===============================================
         * TELÉFONO
         * ===============================================
         */}

        <PhoneSection
          telefono={
            telefono
          }
          guardando={
            guardandoTelefono
          }
          onChangeText={
            handleTelefonoChange
          }
          onSave={
            handleGuardarTelefono
          }
        />

        {/*
         * ===============================================
         * DIRECCIÓN
         * ===============================================
         */}

        <AddressSection
          direcciones={
            direcciones
          }
          selectedId={
            direccionSeleccionadaId
          }
          loading={
            cargandoDirecciones
          }
          onSelect={
            handleSelectDireccion
          }
          onAdd={
            handleNuevaDireccion
          }
        />

        {/*
         * ===============================================
         * ERROR
         * ===============================================
         */}

        {!!error && (
          <View
            style={
              styles.errorContainer
            }
          >
            <AppText
              style={
                styles.errorText
              }
            >
              {error}
            </AppText>
          </View>
        )}

        {/*
         * ===============================================
         * CONTINUAR
         * ===============================================
         */}

        <CheckoutBottomBar
          label="Continuar al pago"
          disabled={
            !puedeContinuar
          }
          onPress={
            handleProcederPago
          }
        />

        <AppText
          style={
            styles.footerText
          }
        >
          Podrás revisar tu pedido antes de confirmarlo.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingHorizontal: 16,

      paddingTop: 6,

      paddingBottom: 38,
    },

    /*
     * ===================================================
     * ERROR
     * ===================================================
     */

    errorContainer: {
      width: "100%",

      marginBottom: 12,

      paddingHorizontal: 14,

      paddingVertical: 12,

      borderWidth: 1,

      borderColor:
        "#FECACA",

      borderRadius: 14,

      backgroundColor:
        "#FEF2F2",
    },

    errorText: {
      fontSize: 12,

      lineHeight: 17,

      textAlign:
        "center",

      color:
        Theme.colors.error,
    },

    /*
     * ===================================================
     * FOOTER
     * ===================================================
     */

    footerText: {
      width: "100%",

      marginTop: 5,

      fontSize: 10.5,

      lineHeight: 15,

      textAlign:
        "center",

      color:
        Theme.colors.textMuted,
    },
  });