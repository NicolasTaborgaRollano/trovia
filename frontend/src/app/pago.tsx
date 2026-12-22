import {
  useCallback,
  useState,
} from "react";

import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  carritoService,
} from "@/features/home/services/carrito.services";

import type {
  CarritoProducto,
} from "@/features/home/services/carrito.services";

import {
  CheckoutHeader,
} from "@/features/checkout/components/CheckoutHeader";

import {
  OrderSummaryCard,
} from "@/features/checkout/components/OrderSummaryCard";

import type {
  OrderSummaryItem,
} from "@/features/checkout/components/OrderSummaryCard";

import {
  PaymentMethodsSection,
} from "@/features/checkout/components/PaymentMethodsSection";

import {
  QrPaymentPanel,
} from "@/features/checkout/components/QrPaymentPanel";

import {
  CashPaymentPanel,
} from "@/features/checkout/components/CashPaymentPanel";

import {
  CheckoutBottomBar,
} from "@/features/checkout/components/CheckoutBottomBar";

import {
  PaymentSuccess,
} from "@/features/checkout/components/PaymentSuccess";

import {
  useCheckoutPayment,
} from "@/features/checkout/hooks/useCheckoutPayment";

export default function PagoScreen() {
  /*
   * =====================================================
   * HOOK DE PAGO
   * =====================================================
   */

  const {
    selectedMethod,

    montoEfectivo,
    montoEfectivoCentavos,

    procesando,
    error,
    puedePagar,

    pedidoConfirmado,
    pedidoConfirmadoId,
    pedidoConfirmadoData,

    handleMethodChange,

    handleMontoEfectivoChange,

    handleGoBack,
    handlePagar,
    handleTrackOrder,
    handleGoHome,
  } = useCheckoutPayment();

  /*
   * =====================================================
   * CARRITO
   * =====================================================
   */

  const [
    carrito,
    setCarrito,
  ] = useState<CarritoProducto[]>([]);

  const [
    cargandoCarrito,
    setCargandoCarrito,
  ] = useState(true);

  const [
    errorCarrito,
    setErrorCarrito,
  ] = useState<string | null>(null);

  /*
   * =====================================================
   * CARGAR CARRITO
   * =====================================================
   */

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      if (pedidoConfirmado) {
        return () => {
          activo = false;
        };
      }

      async function cargarCarrito() {
        try {
          setCargandoCarrito(true);
          setErrorCarrito(null);

          const response =
            await carritoService.getCarrito();

          if (!activo) {
            return;
          }

          if (response.success) {
            setCarrito(response.carrito);

            return;
          }

          setErrorCarrito(
            "No se pudo cargar el resumen del pedido."
          );
        } catch (err) {
          console.error(
            "Error cargando carrito en pago:",
            err
          );

          if (activo) {
            setErrorCarrito(
              err instanceof Error
                ? err.message
                : "No se pudo cargar el resumen del pedido."
            );
          }
        } finally {
          if (activo) {
            setCargandoCarrito(false);
          }
        }
      }

      cargarCarrito();

      return () => {
        activo = false;
      };
    }, [
      pedidoConfirmado,
    ])
  );

  /*
   * =====================================================
   * PRECIO EFECTIVO DE PRODUCTO
   * =====================================================
   */

  function parseAmountCents(
    value: unknown
  ) {
    const raw =
      typeof value === "string" ||
      typeof value === "number"
        ? String(value)
        : "";

    const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(
      raw.trim()
    );

    if (!match) {
      return 0;
    }

    const cents =
      Number(match[1]) * 100 +
      Number((match[2] ?? "").padEnd(2, "0") || "0");

    return Number.isSafeInteger(cents) && cents <= 9_999_999_999
      ? cents
      : 0;
  }

  function formatCents(
    cents: number
  ) {
    return `${Math.floor(cents / 100)}.${String(
      cents % 100
    ).padStart(2, "0")}`;
  }

  function getPrecioCents(
    producto: CarritoProducto
  ) {
    const precio =
      producto.precio_oferta !== null &&
      producto.precio_oferta !== undefined
        ? producto.precio_oferta
        : producto.precio;

    return parseAmountCents(precio ?? "0");
  }

  /*
   * =====================================================
   * ITEMS PARA RESUMEN
   * =====================================================
   */

  const orderItems: OrderSummaryItem[] =
    carrito.map(
      (producto) => ({
        id: producto.id,

        nombre: producto.nombre,

        comercio: producto.comercio,

        imagenUrl: producto.imagen_url,

        cantidad: producto.cantidad,

        precioUnitario:
          getPrecioCents(producto) / 100,
      })
    );

  /*
   * =====================================================
   * TOTALES
   * =====================================================
   */

  const subtotalCents =
    carrito.reduce(
      (acumulado, producto) =>
        acumulado +
        getPrecioCents(producto) *
          producto.cantidad,
      0
    );

  /*
   * Todavía no existe un cálculo
   * real de envío.
   */

  const envioCents = 0;

  const totalCents =
    subtotalCents + envioCents;

  const subtotal = subtotalCents / 100;
  const envio = envioCents / 100;
  const total = totalCents / 100;

  /*
   * =====================================================
   * EFECTIVO Y CAMBIO
   * =====================================================
   */

  const montoAlcanza =
    montoEfectivo.trim() !== "" &&
    montoEfectivoCentavos >= totalCents &&
    totalCents > 0;

  const cambioCents = Math.max(
    0,
    montoEfectivoCentavos - totalCents
  );

  /*
   * =====================================================
   * BOTÓN DE CONFIRMACIÓN
   * =====================================================
   */

  const puedeConfirmar =
    puedePagar &&
    !cargandoCarrito &&
    !errorCarrito &&
    carrito.length > 0 &&
    selectedMethod === "cash" &&
    montoAlcanza;

  /*
   * =====================================================
   * ESTILO WEB INPUT
   * =====================================================
   */

  const webInputStyle =
    Platform.OS === "web"
      ? ({
          outline: "none",
          boxShadow: "none",
        } as any)
      : null;

  /*
   * =====================================================
   * EDITAR PEDIDO
   * =====================================================
   */

  function handleEditarPedido() {
    router.push("/carrito");
  }

  /*
   * =====================================================
   * CONFIRMAR
   * =====================================================
   */

  function handleConfirmarPedido() {
    if (!puedeConfirmar) {
      return;
    }

    handlePagar(totalCents);
  }

  /*
   * =====================================================
   * PEDIDO CONFIRMADO
   * =====================================================
   */

  if (
    pedidoConfirmadoData &&
    pedidoConfirmadoId
  ) {
    return (
      <Screen>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.successContainer
          }
        >
          <PaymentSuccess
            pedidoId={
              pedidoConfirmadoId
            }
            total={
              pedidoConfirmadoData.pedido.total
            }
            subtotal={subtotal}
            envio={envio}
            items={orderItems}
            pago={pedidoConfirmadoData.pago}
            onTrackOrder={
              handleTrackOrder
            }
            onGoHome={
              handleGoHome
            }
          />
        </ScrollView>
      </Screen>
    );
  }

  /*
   * =====================================================
   * PANTALLA DE PAGO
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={
          styles.container
        }
      >
        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <CheckoutHeader
          step={2}
          subtitle="Selecciona tu método de pago"
          onBack={handleGoBack}
        />

        {/*
         * ===============================================
         * RESUMEN DEL PEDIDO
         * ===============================================
         */}

        {cargandoCarrito ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator
              size="small"
              color={Theme.colors.primary}
            />

            <AppText style={styles.loadingText}>
              Cargando resumen del pedido...
            </AppText>
          </View>
        ) : errorCarrito ? (
          <View style={styles.errorContainer}>
            <AppText style={styles.errorText}>
              {errorCarrito}
            </AppText>
          </View>
        ) : carrito.length === 0 ? (
          <View style={styles.emptyCart}>
            <AppText
              weight="bold"
              style={styles.emptyTitle}
            >
              Tu carrito está vacío
            </AppText>

            <AppText style={styles.emptyText}>
              Vuelve al carrito y agrega productos antes
              de continuar.
            </AppText>
          </View>
        ) : (
          <OrderSummaryCard
            items={orderItems}
            subtotal={subtotal}
            envio={envio}
            total={total}
            onEdit={handleEditarPedido}
          />
        )}

        {/*
         * ===============================================
         * MÉTODOS DE PAGO
         * ===============================================
         */}

        <PaymentMethodsSection
          selectedMethod={selectedMethod}
          onChange={handleMethodChange}
        />

        {/*
         * ===============================================
         * TARJETA
         * ===============================================
         */}

        {selectedMethod === "card" && (
          <View style={styles.unavailableMethod}>
            <AppText style={styles.unavailableMethodText}>
              El pago con tarjeta todavía no está disponible.
            </AppText>
          </View>
        )}

        {/*
         * ===============================================
         * QR
         * ===============================================
         */}

        {selectedMethod === "qr" && (
          <QrPaymentPanel
            amount={total}
          />
        )}

        {/*
         * ===============================================
         * EFECTIVO
         * ===============================================
         */}

        {selectedMethod === "cash" && (
          <>
            <CashPaymentPanel
              total={total}
            />

            {/*
             * ===========================================
             * MONTO CON EL QUE PAGARÁ
             * ===========================================
             */}

            <View style={styles.cashCard}>
              <AppText
                weight="bold"
                style={styles.cashTitle}
              >
                ¿Con cuánto pagarás?
              </AppText>

              <AppText style={styles.cashDescription}>
                Ingresa el monto que entregarás al
                recibir tu pedido.
              </AppText>

              <View style={styles.cashInputContainer}>
                <AppText
                  weight="bold"
                  style={styles.cashCurrency}
                >
                  Bs
                </AppText>

                <TextInput
                  value={montoEfectivo}
                  onChangeText={
                    handleMontoEfectivoChange
                  }
                  editable={!procesando}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={
                    Theme.colors.textMuted
                  }
                  accessibilityLabel={
                    "Monto con el que pagarás en efectivo"
                  }
                  style={[
                    styles.cashInput,
                    webInputStyle,
                  ]}
                />
              </View>

              {montoEfectivo.trim() !== "" && (
                <View
                  style={styles.cashResult}
                >
                  {montoAlcanza ? (
                    <>
                      <AppText
                        style={styles.cashResultLabel}
                      >
                        Cambio estimado
                      </AppText>

                      <AppText
                        weight="bold"
                        style={styles.cashChange}
                      >
                        Bs {formatCents(cambioCents)}
                      </AppText>
                    </>
                  ) : (
                    <AppText
                      style={styles.cashWarning}
                    >
                      El monto debe ser igual o mayor
                      a Bs {formatCents(totalCents)}.
                    </AppText>
                  )}
                </View>
              )}

              <AppText style={styles.cashNote}>
                Pagarás en efectivo al recibir el
                pedido. El pago quedará pendiente hasta
                la entrega.
              </AppText>
            </View>
          </>
        )}

        {/*
         * ===============================================
         * ERROR
         * ===============================================
         */}

        {!!error && (
          <View style={styles.errorContainer}>
            <AppText style={styles.errorText}>
              {error}
            </AppText>
          </View>
        )}

        {/*
         * ===============================================
         * BOTÓN FINAL
         * ===============================================
         */}

        <CheckoutBottomBar
          label={
            selectedMethod === "cash"
              ? "Confirmar pedido"
              : selectedMethod === "qr"
                ? "QR no disponible"
                : "Tarjeta no disponible"
          }
          disabled={!puedeConfirmar}
          loading={procesando}
          onPress={
            handleConfirmarPedido
          }
        />

        <AppText style={styles.footerText}>
          {selectedMethod === "cash"
            ? "Tu pedido se confirmará ahora. El pago se realizará al recibirlo."
            : selectedMethod === "qr"
              ? "El pago con QR todavía no está disponible."
              : "El pago con tarjeta estará disponible cuando Trovia integre una pasarela."}
        </AppText>
      </ScrollView>
    </Screen>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 38,
  },

  successContainer: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 38,
  },

  /*
   * ===================================================
   * LOADING
   * ===================================================
   */

  loadingCard: {
    width: "100%",
    minHeight: 120,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#ECE9F2",
    borderRadius: 20,
    backgroundColor: Theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 9,
    fontSize: 11.5,
    lineHeight: 17,
    color: Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * ERROR
   * ===================================================
   */

  errorContainer: {
    width: "100%",
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    backgroundColor: "#FEF2F2",
  },

  errorText: {
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
    color: Theme.colors.error,
  },

  /*
   * ===================================================
   * CARRITO VACÍO
   * ===================================================
   */

  emptyCart: {
    width: "100%",
    minHeight: 130,
    marginBottom: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "#ECE9F2",
    borderRadius: 20,
    backgroundColor: Theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: 15,
    lineHeight: 20,
    color: Theme.colors.text,
    textAlign: "center",
  },

  emptyText: {
    maxWidth: 280,
    marginTop: 5,
    fontSize: 11,
    lineHeight: 16,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },

  unavailableMethod: {
    width: "100%",
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#ECE9F2",
    borderRadius: 14,
    backgroundColor: Theme.colors.white,
  },

  unavailableMethodText: {
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },

  /*
   * ===================================================
   * EFECTIVO
   * ===================================================
   */

  cashCard: {
    width: "100%",
    marginBottom: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E9E2F5",
    borderRadius: 20,
    backgroundColor: Theme.colors.white,
  },

  cashTitle: {
    fontSize: 16,
    lineHeight: 23,
    color: Theme.colors.text,
  },

  cashDescription: {
    marginTop: 5,
    marginBottom: 15,
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.textSecondary,
  },

  cashInputContainer: {
    width: "100%",
    minHeight: 54,
    borderWidth: 1,
    borderColor: "#DDD5ED",
    borderRadius: 14,
    backgroundColor: "#FAF8FE",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },

  cashCurrency: {
    fontSize: 15,
    color: Theme.colors.primary,
  },

  cashInput: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: Theme.colors.text,
    fontSize: 16,
    paddingVertical: 0,
  },

  cashResult: {
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  cashResultLabel: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },

  cashChange: {
    fontSize: 18,
    color: Theme.colors.primary,
  },

  cashWarning: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.error,
  },

  cashNote: {
    marginTop: 15,
    fontSize: 11,
    lineHeight: 17,
    color: Theme.colors.textMuted,
  },

  /*
   * ===================================================
   * FOOTER
   * ===================================================
   */

  footerText: {
    width: "100%",
    marginTop: 7,
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
    color: Theme.colors.textMuted,
  },
});
