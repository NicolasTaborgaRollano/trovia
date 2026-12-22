import {
  CrearMetodoPagoInput,
  MetodoPago,
  createMetodoPago,
  deactivateMetodoPago,
  findMetodoPagoById,
  findMetodosPagoByUsuario,
  setMetodoPagoPrincipal,
} from "../models/metodo-pago.model";

export interface CrearMetodoPagoDto {
  tipo?: "TARJETA";

  proveedor?: string | null;
  proveedorMetodoId?: string | null;

  marca?: string | null;
  ultimos4?: string | null;

  expMes?: number | null;
  expAnio?: number | null;

  titular?: string | null;

  principal?: boolean;
}

/*
 * Lista los métodos de pago activos
 * pertenecientes al usuario autenticado.
 */
export async function getMetodosPago(
  usuarioId: string
): Promise<MetodoPago[]> {
  return findMetodosPagoByUsuario(
    usuarioId
  );
}

/*
 * Obtiene un método de pago específico.
 */
export async function getMetodoPagoById(
  metodoPagoId: string,
  usuarioId: string
): Promise<MetodoPago | null> {
  return findMetodoPagoById(
    metodoPagoId,
    usuarioId
  );
}

/*
 * Crea un nuevo método de pago.
 *
 * Este servicio NO acepta:
 *
 * - número completo de tarjeta
 * - CVV
 *
 * Solo trabaja con metadatos seguros
 * y el identificador/token generado
 * por una futura pasarela de pago.
 */
export async function crearMetodoPago(
  usuarioId: string,
  data: CrearMetodoPagoDto
): Promise<MetodoPago> {
  if (!usuarioId) {
    throw new Error(
      "Usuario no autenticado."
    );
  }

  if (
    data.tipo &&
    data.tipo !== "TARJETA"
  ) {
    throw new Error(
      "Tipo de método de pago no válido."
    );
  }

  if (data.ultimos4) {
    const ultimos4Regex =
      /^[0-9]{4}$/;

    if (
      !ultimos4Regex.test(
        data.ultimos4
      )
    ) {
      throw new Error(
        "Los últimos 4 dígitos no son válidos."
      );
    }
  }

  if (
    data.expMes !== undefined &&
    data.expMes !== null &&
    (
      !Number.isInteger(
        data.expMes
      ) ||
      data.expMes < 1 ||
      data.expMes > 12
    )
  ) {
    throw new Error(
      "El mes de vencimiento no es válido."
    );
  }

  if (
    data.expAnio !== undefined &&
    data.expAnio !== null &&
    (
      !Number.isInteger(
        data.expAnio
      ) ||
      data.expAnio < 2026
    )
  ) {
    throw new Error(
      "El año de vencimiento no es válido."
    );
  }

  /*
   * Si tenemos mes y año,
   * verificamos que la tarjeta
   * no esté vencida.
   */
  if (
    data.expMes !== undefined &&
    data.expMes !== null &&
    data.expAnio !== undefined &&
    data.expAnio !== null
  ) {
    const now = new Date();

    const currentMonth =
      now.getMonth() + 1;

    const currentYear =
      now.getFullYear();

    const expired =
      data.expAnio <
        currentYear ||
      (
        data.expAnio ===
          currentYear &&
        data.expMes <
          currentMonth
      );

    if (expired) {
      throw new Error(
        "El método de pago está vencido."
      );
    }
  }

  /*
   * Si este es el primer método
   * guardado del usuario,
   * automáticamente será principal.
   */
  const currentMethods =
    await findMetodosPagoByUsuario(
      usuarioId
    );

  const shouldBePrincipal =
    currentMethods.length === 0
      ? true
      : data.principal ?? false;

  const input: CrearMetodoPagoInput =
    {
      usuarioId,

      tipo:
        data.tipo ??
        "TARJETA",

      proveedor:
        data.proveedor ??
        null,

      proveedorMetodoId:
        data.proveedorMetodoId ??
        null,

      marca:
        data.marca ??
        null,

      ultimos4:
        data.ultimos4 ??
        null,

      expMes:
        data.expMes ??
        null,

      expAnio:
        data.expAnio ??
        null,

      titular:
        data.titular?.trim() ||
        null,

      principal:
        shouldBePrincipal,
    };

  return createMetodoPago(
    input
  );
}

/*
 * Marca un método existente como
 * principal.
 */
export async function marcarMetodoPagoPrincipal(
  metodoPagoId: string,
  usuarioId: string
): Promise<MetodoPago> {
  const metodoPago =
    await findMetodoPagoById(
      metodoPagoId,
      usuarioId
    );

  if (!metodoPago) {
    throw new Error(
      "Método de pago no encontrado."
    );
  }

  if (!metodoPago.activo) {
    throw new Error(
      "El método de pago ya no está activo."
    );
  }

  if (metodoPago.principal) {
    return metodoPago;
  }

  const updated =
    await setMetodoPagoPrincipal(
      metodoPagoId,
      usuarioId
    );

  if (!updated) {
    throw new Error(
      "No se pudo actualizar el método de pago."
    );
  }

  return updated;
}

/*
 * Desactiva un método de pago.
 *
 * Si se elimina el principal y todavía
 * quedan otros métodos activos,
 * asignamos otro como principal.
 */
export async function eliminarMetodoPago(
  metodoPagoId: string,
  usuarioId: string
): Promise<MetodoPago> {
  const metodoPago =
    await findMetodoPagoById(
      metodoPagoId,
      usuarioId
    );

  if (!metodoPago) {
    throw new Error(
      "Método de pago no encontrado."
    );
  }

  if (!metodoPago.activo) {
    throw new Error(
      "El método de pago ya fue eliminado."
    );
  }

  const wasPrincipal =
    metodoPago.principal;

  const deleted =
    await deactivateMetodoPago(
      metodoPagoId,
      usuarioId
    );

  if (!deleted) {
    throw new Error(
      "No se pudo eliminar el método de pago."
    );
  }

  /*
   * Evitamos dejar al usuario sin
   * método principal si todavía
   * existen métodos activos.
   */
  if (wasPrincipal) {
    const remaining =
      await findMetodosPagoByUsuario(
        usuarioId
      );

    if (
      remaining.length > 0 &&
      !remaining.some(
        (item) =>
          item.principal
      )
    ) {
      await setMetodoPagoPrincipal(
        remaining[0].id,
        usuarioId
      );
    }
  }

  return deleted;
}