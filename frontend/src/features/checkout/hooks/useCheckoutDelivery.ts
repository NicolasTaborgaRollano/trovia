import {
  useCallback,
  useState,
} from "react";

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";

import {
  useAuth,
} from "@/store/AuthContext";

import {
  Direccion,
  direccionService,
} from "@/features/home/services/direccion.services";

export function useCheckoutDelivery() {
  /*
   * =====================================================
   * PARAMS
   * =====================================================
   */

  const params =
    useLocalSearchParams<{
      direccion_id?: string;
    }>();

  const direccionIdNueva =
    typeof params.direccion_id ===
    "string"
      ? params.direccion_id
      : null;

  /*
   * =====================================================
   * AUTH
   * =====================================================
   */

  const {
    user,
    actualizarTelefono,
  } = useAuth();

  /*
   * =====================================================
   * DIRECCIONES
   * =====================================================
   */

  const [
    direcciones,
    setDirecciones,
  ] = useState<
    Direccion[]
  >([]);

  const [
    direccionSeleccionadaId,
    setDireccionSeleccionadaId,
  ] = useState<
    string | null
  >(null);

  const [
    cargandoDirecciones,
    setCargandoDirecciones,
  ] = useState(true);

  /*
   * =====================================================
   * TELÉFONO
   * =====================================================
   */

  const [
    telefono,
    setTelefono,
  ] = useState(
    user?.telefono ?? ""
  );

  const [
    guardandoTelefono,
    setGuardandoTelefono,
  ] = useState(false);

  /*
   * =====================================================
   * ERROR
   * =====================================================
   */

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  /*
   * =====================================================
   * CARGAR DIRECCIONES
   * =====================================================
   */

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      async function cargarDirecciones() {
        try {
          setCargandoDirecciones(
            true
          );

          setError(null);

          const data =
            await direccionService.getDirecciones();

          if (!activo) {
            return;
          }

          setDirecciones(
            data
          );

          /*
           * No hay direcciones.
           */

          if (
            data.length ===
            0
          ) {
            setDireccionSeleccionadaId(
              null
            );

            return;
          }

          /*
           * Si se acaba de crear
           * una dirección desde Checkout,
           * esa tiene prioridad.
           */

          if (
            direccionIdNueva &&
            data.some(
              (
                direccion
              ) =>
                direccion.id ===
                direccionIdNueva
            )
          ) {
            setDireccionSeleccionadaId(
              direccionIdNueva
            );

            return;
          }

          /*
           * Si ya había una dirección
           * seleccionada y todavía existe,
           * la mantenemos.
           *
           * Si no existe, buscamos primero
           * la dirección principal.
           */

          setDireccionSeleccionadaId(
            (
              actual
            ) => {
              if (
                actual &&
                data.some(
                  (
                    direccion
                  ) =>
                    direccion.id ===
                    actual
                )
              ) {
                return actual;
              }

              const principal =
                data.find(
                  (
                    direccion
                  ) =>
                    direccion.principal
                );

              return (
                principal?.id ??
                data[0].id
              );
            }
          );
        } catch (err) {
          console.error(
            "Error cargando direcciones:",
            err
          );

          if (activo) {
            setError(
              err instanceof
                Error
                ? err.message
                : "No se pudieron cargar tus direcciones."
            );
          }
        } finally {
          if (activo) {
            setCargandoDirecciones(
              false
            );
          }
        }
      }

      /*
       * Sin usuario no intentamos
       * cargar información privada.
       */

      if (user) {
        setTelefono(
          user.telefono ??
            ""
        );

        cargarDirecciones();
      } else {
        setDirecciones(
          []
        );

        setDireccionSeleccionadaId(
          null
        );

        setCargandoDirecciones(
          false
        );
      }

      return () => {
        activo = false;
      };
    }, [
      user?.id,
      user?.telefono,
      direccionIdNueva,
    ])
  );

  /*
   * =====================================================
   * TELÉFONO
   * =====================================================
   */

  function handleTelefonoChange(
    value: string
  ) {
    setTelefono(
      value
    );

    setError(null);
  }

  async function handleGuardarTelefono() {
    const telefonoLimpio =
      telefono.trim();

    if (
      !telefonoLimpio
    ) {
      setError(
        "Ingresa tu número de celular."
      );

      return;
    }

    try {
      setGuardandoTelefono(
        true
      );

      setError(null);

      const success =
        await actualizarTelefono(
          telefonoLimpio
        );

      if (!success) {
        setError(
          "No se pudo guardar el celular."
        );

        return;
      }

      /*
       * Dejamos el valor normalizado
       * en el estado local.
       */

      setTelefono(
        telefonoLimpio
      );
    } catch (err) {
      console.error(
        "Error guardando celular:",
        err
      );

      setError(
        err instanceof
          Error
          ? err.message
          : "No se pudo guardar el celular."
      );
    } finally {
      setGuardandoTelefono(
        false
      );
    }
  }

  /*
   * =====================================================
   * DIRECCIÓN
   * =====================================================
   */

  function handleSelectDireccion(
    direccionId: string
  ) {
    setDireccionSeleccionadaId(
      direccionId
    );

    setError(null);
  }

  function handleNuevaDireccion() {
    router.push({
      pathname:
        "/direccion/nueva",

      params: {
        returnTo:
          "checkout",
      },
    });
  }

  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleGoBack() {
    if (
      router.canGoBack()
    ) {
      router.back();

      return;
    }

    router.replace(
      "/carrito"
    );
  }

  function handleProcederPago() {
    /*
     * Usuario
     */

    if (!user) {
      setError(
        "No se pudo obtener tu información de usuario."
      );

      return;
    }

    /*
     * Teléfono
     */

    if (
      !user.telefono
    ) {
      setError(
        "Primero guarda tu número de celular."
      );

      return;
    }

    /*
     * Dirección
     */

    const direccionSeleccionada =
      direcciones.find(
        (
          direccion
        ) =>
          direccion.id ===
          direccionSeleccionadaId
      );

    if (
      !direccionSeleccionada
    ) {
      setError(
        "Selecciona una dirección de entrega."
      );

      return;
    }

    setError(null);

    /*
     * Paso 2:
     * Pago.
     */

    router.push({
      pathname:
        "/pago",

      params: {
        direccion_id:
          direccionSeleccionada.id,
      },
    });
  }

  /*
   * =====================================================
   * DERIVADOS
   * =====================================================
   */

  const direccionSeleccionada =
    direcciones.find(
      (
        direccion
      ) =>
        direccion.id ===
        direccionSeleccionadaId
    ) ?? null;

  const puedeContinuar =
    !!user?.telefono &&
    !!direccionSeleccionadaId &&
    !cargandoDirecciones;

  /*
   * =====================================================
   * API DEL HOOK
   * =====================================================
   */

  return {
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
    direccionSeleccionada,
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
  };
}