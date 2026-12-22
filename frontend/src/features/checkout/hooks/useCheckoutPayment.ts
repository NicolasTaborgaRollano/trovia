import {
  useState,
  useRef,
} from "react";

import {
  Platform,
} from "react-native";

import * as SecureStore from "expo-secure-store";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  pedidoService,
} from "@/features/home/services/pedido.services";

import type {
  CrearPedidoResponse,
} from "@/features/home/services/pedido.services";

import type {
  PaymentMethod,
} from "../components/PaymentMethodCard";

import {
  useAuth,
} from "@/store/AuthContext";

let idempotencyFallbackCounter = 0;

function createIdempotencyKey(): string {
  const cryptoApi = (globalThis as typeof globalThis & {
    crypto?: {
      randomUUID?: () => string;
      getRandomValues?: (values: Uint8Array) => Uint8Array;
    };
  }).crypto;

  if (typeof cryptoApi?.randomUUID === "function") {
    return `checkout_${cryptoApi.randomUUID()}`;
  }

  if (typeof cryptoApi?.getRandomValues === "function") {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    const entropy = Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");

    return `checkout_${Date.now().toString(36)}_${entropy}`;
  }

  idempotencyFallbackCounter += 1;

  return [
    "checkout",
    Date.now().toString(36),
    Math.random().toString(36).slice(2),
    idempotencyFallbackCounter.toString(36),
  ].join("_");
}

function getStorageItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return Promise.resolve(
      typeof localStorage === "undefined"
        ? null
        : localStorage.getItem(key)
    );
  }

  return SecureStore.getItemAsync(key);
}

function setStorageItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof localStorage === "undefined") {
      return Promise.reject(
        new Error("No hay almacenamiento disponible para guardar el checkout.")
      );
    }

    localStorage.setItem(key, value);
    return Promise.resolve();
  }

  return SecureStore.setItemAsync(key, value);
}

export function useCheckoutPayment() {
  const { user } = useAuth();
  const inFlightRef = useRef(false);
  const idempotencyRef = useRef<{
    userId: string;
    key: string;
  } | null>(null);
  /*
   * =====================================================
   * PARAMS
   * =====================================================
   */

  const params =
    useLocalSearchParams<{
      direccion_id?: string;
    }>();

  const direccionId =
    typeof params.direccion_id === "string"
      ? params.direccion_id
      : "";

  /*
   * =====================================================
   * MÉTODO DE PAGO
   * =====================================================
   */

  const [
    selectedMethod,
    setSelectedMethod,
  ] = useState<PaymentMethod>("cash");

  /*
   * =====================================================
   * EFECTIVO
   * =====================================================
   */

  const [
    montoEfectivo,
    setMontoEfectivo,
  ] = useState("");

  /*
   * =====================================================
   * ESTADO
   * =====================================================
   */

  const [
    procesando,
    setProcesando,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /*
   * =====================================================
   * PEDIDO CONFIRMADO
   * =====================================================
   */

  const [
    pedidoConfirmadoData,
    setPedidoConfirmadoData,
  ] = useState<CrearPedidoResponse | null>(null);

  /*
   * =====================================================
   * CAMBIAR MÉTODO
   * =====================================================
   */

  function handleMethodChange(
    method: PaymentMethod
  ) {
    setSelectedMethod(method);

    setError(null);
  }

  /*
   * =====================================================
   * CAMPO EFECTIVO
   * =====================================================
   */

  function handleMontoEfectivoChange(
    value: string
  ) {
    const limpio =
      value.replace(/[^\d.,]/g, "");

    /*
     * Permitir:
     * 100
     * 100.50
     * 100,50
     */

    if (
      limpio === "" ||
      /^\d{1,8}([.,]\d{0,2})?$/.test(limpio)
    ) {
      setMontoEfectivo(limpio);

      setError(null);
    }
  }

  /*
   * =====================================================
   * MONTO NUMÉRICO
   * =====================================================
   */

  const montoMatch = /^(\d{1,8})(?:[.,](\d{0,2}))?$/.exec(
    montoEfectivo.trim()
  );

  const montoEfectivoCentavos = montoMatch
    ? Number(montoMatch[1]) * 100 +
      Number((montoMatch[2] ?? "").padEnd(2, "0") || "0")
    : 0;

  /*
   * =====================================================
   * VOLVER
   * =====================================================
   */

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace("/checkout");
  }

  /*
   * =====================================================
   * VALIDACIÓN EFECTIVO
   * =====================================================
   */

  function validarEfectivo(
    totalCentavos: number
  ) {
    if (
      !Number.isSafeInteger(totalCentavos) ||
      totalCentavos <= 0
    ) {
      setError(
        "El total del pedido no es válido."
      );

      return false;
    }

    if (
      !montoEfectivo.trim() ||
      !Number.isSafeInteger(montoEfectivoCentavos) ||
      montoEfectivoCentavos <= 0
    ) {
      setError(
        "Ingresa con cuánto pagarás."
      );

      return false;
    }

    if (
      montoEfectivoCentavos < totalCentavos
    ) {
      setError(
        "El monto en efectivo debe ser igual o mayor al total del pedido."
      );

      return false;
    }

    return true;
  }

  /*
   * =====================================================
   * CONFIRMAR PEDIDO
   * =====================================================
   *
   * Solo EFECTIVO crea pedidos en esta etapa.
   * =====================================================
   */

  async function handlePagar(
    totalCentavos: number
  ) {
    if (procesando || inFlightRef.current) {
      return;
    }

    /*
     * Dirección obligatoria.
     */

    if (!direccionId) {
      setError(
        "No se encontró la dirección de entrega. Vuelve al Checkout y selecciona una dirección."
      );

      return;
    }

    /*
     * QR todavía no disponible.
     */

    if (selectedMethod !== "cash") {
      setError(
        selectedMethod === "qr"
          ? "El pago con QR todavía no está disponible."
          : "El pago con tarjeta todavía no está disponible."
      );

      return;
    }

    /*
     * Validación según el método.
     */

    if (
      selectedMethod === "cash" &&
      !validarEfectivo(totalCentavos)
    ) {
      return;
    }

    /*
     * Crear pedido.
     */

    try {
      inFlightRef.current = true;
      setProcesando(true);

      setError(null);

      if (!user?.id) {
        setError("Inicia sesión nuevamente para confirmar tu pedido.");
        return;
      }

      const storageKey = `trovia:checkout:idempotency:${user.id}`;
      let idempotencyKey =
        idempotencyRef.current?.userId === user.id
          ? idempotencyRef.current.key
          : null;

      if (!idempotencyKey) {
        idempotencyKey = await getStorageItem(storageKey);
      }

      if (
        idempotencyKey &&
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{15,127}$/.test(idempotencyKey)
      ) {
        idempotencyKey = null;
      }

      if (!idempotencyKey) {
        idempotencyKey = createIdempotencyKey();
        await setStorageItem(storageKey, idempotencyKey);
      }

      idempotencyRef.current = {
        userId: user.id,
        key: idempotencyKey,
      };

      const response =
        await pedidoService.crearPedido({
          direccion_id: direccionId,
          metodo_pago: "EFECTIVO",
          idempotency_key: idempotencyKey,
          monto_efectivo_cliente:
            `${Math.floor(montoEfectivoCentavos / 100)}.${String(montoEfectivoCentavos % 100).padStart(2, "0")}`,
        });

      if (
        !response.success ||
        !response.pedido ||
        !response.pago
      ) {
        setError(
          response.message ||
            "No se pudo confirmar el pedido."
        );

        return;
      }

      // Al confirmar el resultado, prepara una clave distinta para la
      // siguiente compra. Si la solicitud falla o vence antes de recibir
      // respuesta, se conserva la clave anterior para reintentar.
      const nextIdempotencyKey = createIdempotencyKey();
      idempotencyRef.current = {
        userId: user.id,
        key: nextIdempotencyKey,
      };
      try {
        await setStorageItem(storageKey, nextIdempotencyKey);
      } catch {
        console.warn(
          "No se pudo actualizar la clave local del checkout confirmado."
        );
      }

      /*
       * Mostrar pantalla de confirmación.
       */

      setPedidoConfirmadoData(response);
    } catch (err) {
      console.error(
        "Error confirmando pedido:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo confirmar el pedido."
      );
    } finally {
      inFlightRef.current = false;
      setProcesando(false);
    }
  }

  /*
   * =====================================================
   * SEGUIMIENTO
   * =====================================================
   */

  function handleTrackOrder() {
    if (!pedidoConfirmadoId) {
      return;
    }

    router.replace({
      pathname: "/seguimiento/[id]",

      params: {
        id: pedidoConfirmadoId,
      },
    });
  }

  /*
   * =====================================================
   * INICIO
   * =====================================================
   */

  function handleGoHome() {
    router.replace("/(tabs)/home");
  }

  /*
   * =====================================================
   * DERIVADOS
   * =====================================================
   */

  const efectivoIngresado =
    montoEfectivo.trim() !== "" &&
    Number.isSafeInteger(montoEfectivoCentavos) &&
    montoEfectivoCentavos > 0;

  const metodoDisponible =
    selectedMethod === "cash";

  const puedePagar =
    !!direccionId &&
    metodoDisponible &&
    !procesando &&
    efectivoIngresado;

  const pedidoConfirmado =
    !!pedidoConfirmadoData;

  const pedidoConfirmadoId =
    pedidoConfirmadoData?.pedido.id ?? null;

  /*
   * =====================================================
   * API DEL HOOK
   * =====================================================
   */

  return {
    direccionId,

    selectedMethod,
    metodoDisponible,
    handleMethodChange,

    montoEfectivo,
    montoEfectivoCentavos,
    handleMontoEfectivoChange,

    procesando,
    error,
    puedePagar,

    pedidoConfirmado,
    pedidoConfirmadoId,
    pedidoConfirmadoData,

    handleGoBack,
    handlePagar,
    handleTrackOrder,
    handleGoHome,
  };
}
