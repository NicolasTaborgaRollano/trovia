
import type { Pool, PoolClient } from "pg";

import {
  assertRequestedStock,
  isInventoryControlEnabled,
} from "../config/inventory";

import type {
  CarritoPedidoItem,
  PagoPedido,
  Pedido,
  PedidoDetalle,
} from "../models/pedido.model";

const MAX_NUMERIC_10_2_CENTS = 9_999_999_999;

const IDEMPOTENCY_KEY_PATTERN =
  /^[A-Za-z0-9][A-Za-z0-9._:-]{15,127}$/;

type PedidoPool = Pick<Pool, "connect">;

async function getDefaultPool(): Promise<PedidoPool> {
  return (await import("../config/database.js")).db;
}

function parseMoneyToCents(
  value: unknown,
  errorMessage: string
): number {
  if (typeof value !== "string") {
    throw new Error(errorMessage);
  }

  const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(
    value.trim()
  );

  if (!match) {
    throw new Error(errorMessage);
  }

  const whole = Number(match[1]);

  const fraction = Number(
    (match[2] ?? "").padEnd(2, "0") || "0"
  );

  const cents = whole * 100 + fraction;

  if (
    !Number.isSafeInteger(cents) ||
    cents < 0 ||
    cents > MAX_NUMERIC_10_2_CENTS
  ) {
    throw new Error(errorMessage);
  }

  return cents;
}

function formatCents(cents: number): string {
  const whole = Math.floor(cents / 100);

  const fraction = String(cents % 100).padStart(2, "0");

  return `${whole}.${fraction}`;
}

export interface CrearPedidoInput {
  usuarioId: string;
  direccionId: string;
  metodoPago: "EFECTIVO";
  montoEfectivoCliente: string;
  claveIdempotencia: string;
}

/**
 * Busca un pedido previamente creado con la misma
 * clave de idempotencia.
 */
async function findExistingIdempotentOrder(
  client: PoolClient,
  usuarioId: string,
  claveIdempotencia: string
) {
  const pedidoResult = await client.query<Pedido>(
    `
    SELECT
      id,
      usuario_id,
      direccion_id,
      nombre,
      telefono,
      direccion,
      referencia,
      total,
      estado,
      inventario_descontado,
      created_at,
      updated_at
    FROM pedidos
    WHERE usuario_id = $1
      AND clave_idempotencia = $2
    LIMIT 1
    `,
    [usuarioId, claveIdempotencia]
  );

  const pedido = pedidoResult.rows[0];

  if (!pedido) {
    return null;
  }

  const detallesResult =
    await client.query<PedidoDetalle>(
      `
      SELECT *
      FROM pedido_detalles
      WHERE pedido_id = $1
      ORDER BY created_at ASC, id ASC
      `,
      [pedido.id]
    );

  const entregaResult = await client.query(
    `
    SELECT
      id,
      pedido_id,
      repartidor_nombre,
      repartidor_telefono,
      latitud_actual,
      longitud_actual,
      tiempo_estimado_min,
      created_at,
      updated_at
    FROM entregas
    WHERE pedido_id = $1
    LIMIT 1
    `,
    [pedido.id]
  );

  const pagoResult = await client.query<PagoPedido>(
    `
    SELECT
      id,
      pedido_id,
      metodo_pago,
      estado_pago,
      monto_efectivo_cliente,
      cambio_a_entregar,
      created_at,
      updated_at
    FROM pagos
    WHERE pedido_id = $1
    LIMIT 1
    `,
    [pedido.id]
  );

  if (
    !entregaResult.rows[0] ||
    !pagoResult.rows[0]
  ) {
    throw new Error(
      "No se pudo recuperar el pedido asociado a esta solicitud."
    );
  }

  return {
    pedido,
    detalles: detallesResult.rows,
    entrega: entregaResult.rows[0],
    pago: pagoResult.rows[0],
    replayed: true,
  };
}

/**
 * Crea un pedido utilizando las variantes del carrito.
 *
 * El precio y el inventario se obtienen de producto_variantes.
 * La operación completa se ejecuta dentro de una transacción.
 */
export async function crearPedido(
  data: CrearPedidoInput,
  pool?: PedidoPool
) {
  if (!data.usuarioId) {
    throw new Error(
      "Usuario no autenticado."
    );
  }

  if (!data.direccionId) {
    throw new Error(
      "Debes seleccionar una dirección de entrega."
    );
  }

  if (
    !IDEMPOTENCY_KEY_PATTERN.test(
      data.claveIdempotencia
    )
  ) {
    throw new Error(
      "La clave de idempotencia no es válida."
    );
  }

  if (data.metodoPago !== "EFECTIVO") {
    throw new Error(
      "Por ahora solo está disponible el pago en efectivo contra entrega."
    );
  }

  const montoEfectivoCents = parseMoneyToCents(
    data.montoEfectivoCliente,
    "Ingresa un monto en efectivo válido con hasta dos decimales."
  );

  if (montoEfectivoCents <= 0) {
    throw new Error(
      "El monto en efectivo debe ser mayor que cero."
    );
  }

  const inventoryControlEnabled =
    isInventoryControlEnabled();

  const activePool =
    pool ?? await getDefaultPool();

  const client = await activePool.connect();

  try {
    await client.query("BEGIN");

    /*
     * Bloqueamos la fila del usuario.
     * Esto serializa los checkouts de un mismo usuario
     * y protege la idempotencia.
     */
    const usuarioResult = await client.query(
      `
      SELECT
        id,
        name,
        telefono
      FROM users
      WHERE id = $1
      FOR UPDATE
      `,
      [data.usuarioId]
    );

    const usuario = usuarioResult.rows[0];

    if (!usuario) {
      throw new Error(
        "Usuario no encontrado."
      );
    }

    /*
     * Comprobamos si esta solicitud ya fue procesada.
     */
    const pedidoExistente =
      await findExistingIdempotentOrder(
        client,
        data.usuarioId,
        data.claveIdempotencia
      );

    if (pedidoExistente) {
      await client.query("COMMIT");

      return pedidoExistente;
    }

    const nombre = String(
      usuario.name ?? ""
    ).trim();

    const telefono = String(
      usuario.telefono ?? ""
    ).trim();

    if (!nombre) {
      throw new Error(
        "El usuario no tiene un nombre válido."
      );
    }

    if (!telefono) {
      throw new Error(
        "Debes registrar tu número de celular antes de realizar el pedido."
      );
    }

    /*
     * Dirección seleccionada.
     */
    const direccionResult = await client.query(
      `
      SELECT
        id,
        usuario_id,
        nombre,
        direccion,
        referencia,
        latitud,
        longitud,
        principal
      FROM direcciones
      WHERE id = $1
        AND usuario_id = $2
      LIMIT 1
      `,
      [
        data.direccionId,
        data.usuarioId,
      ]
    );

    const direccionGuardada =
      direccionResult.rows[0];

    if (!direccionGuardada) {
      throw new Error(
        "La dirección seleccionada no existe o no pertenece al usuario."
      );
    }

    const direccion = String(
      direccionGuardada.direccion ?? ""
    ).trim();

    const referencia =
      direccionGuardada.referencia
        ? String(
            direccionGuardada.referencia
          ).trim()
        : null;

    if (!direccion) {
      throw new Error(
        "La dirección seleccionada no es válida."
      );
    }

    /*
     * Carrito real del usuario.
     *
     * El precio, la oferta y el stock ahora
     * se obtienen desde producto_variantes.
     */
    const carritoResult =
      await client.query<CarritoPedidoItem>(
        `
        SELECT
          c.producto_id,
          c.variante_id,
          c.cantidad,

          p.nombre,

          pv.precio,
          pv.precio_oferta,
          pv.stock,

          pv.sku,
          pv.tamano,
          pv.color,
          pv.atributos

        FROM carrito c

        INNER JOIN productos p
          ON c.producto_id = p.id

        INNER JOIN producto_variantes pv
          ON c.variante_id = pv.id
          AND pv.producto_id = p.id

        WHERE c.usuario_id = $1
          AND p.activo = TRUE
          AND pv.activo = TRUE

        ORDER BY pv.id ASC

        ${
          inventoryControlEnabled
            ? "FOR UPDATE OF pv"
            : ""
        }
        `,
        [data.usuarioId]
      );

    const carrito = carritoResult.rows;

    if (carrito.length === 0) {
      throw new Error(
        "El carrito está vacío o no contiene variantes disponibles."
      );
    }

    /*
     * Comprobamos que todas las filas del carrito
     * hayan encontrado una variante activa.
     *
     * Evitamos crear un pedido omitiendo productos
     * que tengan una variante inválida o inactiva.
     */
    const carritoCountResult = await client.query<{
      total: number;
    }>(
      `
      SELECT COUNT(*)::int AS total
      FROM carrito
      WHERE usuario_id = $1
      `,
      [data.usuarioId]
    );

    const carritoTotal =
      Number(carritoCountResult.rows[0]?.total ?? 0);

    if (carrito.length !== carritoTotal) {
      throw new Error(
        "Una o más variantes del carrito ya no están disponibles. Actualiza tu carrito."
      );
    }

    /*
     * Calculamos precios, total y cambio
     * utilizando centavos enteros.
     *
     * PostgreSQL devuelve NUMERIC como string
     * con el parser actual de node-postgres.
     */
    let totalCents = 0;

    const itemsConPrecio = carrito.map((item) => {
      const precioRaw =
        item.precio_oferta !== null
          ? item.precio_oferta
          : item.precio;

      const precioUnitarioCents =
        parseMoneyToCents(
          precioRaw,
          "El precio de una variante no es válido."
        );

      const cantidad = Number(item.cantidad);

      if (
        !Number.isSafeInteger(cantidad) ||
        cantidad <= 0
      ) {
        throw new Error(
          `El producto "${item.nombre ?? item.producto_id}" tiene una cantidad inválida.`
        );
      }

      if (inventoryControlEnabled) {
        assertRequestedStock(
          cantidad,
          Number(item.stock),
          item.nombre ?? "El producto"
        );
      }

      const subtotalCents =
        precioUnitarioCents * cantidad;

      if (
        !Number.isSafeInteger(subtotalCents) ||
        subtotalCents > MAX_NUMERIC_10_2_CENTS
      ) {
        throw new Error(
          "El total del pedido supera el máximo permitido."
        );
      }

      totalCents += subtotalCents;

      if (
        !Number.isSafeInteger(totalCents) ||
        totalCents > MAX_NUMERIC_10_2_CENTS
      ) {
        throw new Error(
          "El total del pedido supera el máximo permitido."
        );
      }

      return {
        item,
        cantidad,
        precioUnitarioCents,
        subtotalCents,
      };
    });

    if (totalCents <= 0) {
      throw new Error(
        "El total del pedido no es válido."
      );
    }

    if (montoEfectivoCents < totalCents) {
      throw new Error(
        "El monto en efectivo no puede ser menor al total del pedido."
      );
    }

    const cambioCents =
      montoEfectivoCents - totalCents;

    const total = formatCents(totalCents);

    const montoEfectivo =
      formatCents(montoEfectivoCents);

    const cambio = formatCents(cambioCents);

    /*
     * Descontamos el stock de cada variante.
     *
     * Nunca modificamos el stock del producto general.
     */
    if (inventoryControlEnabled) {
      for (const {
        item,
        cantidad,
      } of itemsConPrecio) {
        const stockUpdate = await client.query(
          `
          UPDATE producto_variantes
          SET
            stock = stock - $2,
            updated_at = NOW()
          WHERE id = $1
            AND producto_id = $3
            AND activo = TRUE
            AND stock >= $2
          RETURNING id
          `,
          [
            item.variante_id,
            cantidad,
            item.producto_id,
          ]
        );

        if (stockUpdate.rowCount !== 1) {
          throw new Error(
            `No hay existencias suficientes de ${item.nombre ?? "el producto"}.`
          );
        }
      }
    }

    /*
     * Creamos el pedido.
     */
    const pedidoResult =
      await client.query<Pedido>(
        `
        INSERT INTO pedidos (
          usuario_id,
          direccion_id,
          nombre,
          telefono,
          direccion,
          referencia,
          total,
          inventario_descontado,
          clave_idempotencia
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9
        )
        RETURNING
          id,
          usuario_id,
          direccion_id,
          nombre,
          telefono,
          direccion,
          referencia,
          total,
          estado,
          inventario_descontado,
          created_at,
          updated_at
        `,
        [
          data.usuarioId,
          direccionGuardada.id,
          nombre,
          telefono,
          direccion,
          referencia,
          total,
          inventoryControlEnabled,
          data.claveIdempotencia,
        ]
      );

    const pedido = pedidoResult.rows[0];

    /*
     * Creamos automáticamente el seguimiento.
     */
    const entregaResult = await client.query(
      `
      INSERT INTO entregas (
        pedido_id
      )
      VALUES (
        $1
      )
      RETURNING
        id,
        pedido_id,
        repartidor_nombre,
        repartidor_telefono,
        latitud_actual,
        longitud_actual,
        tiempo_estimado_min,
        created_at,
        updated_at
      `,
      [
        pedido.id,
      ]
    );

    const entrega = entregaResult.rows[0];

    /*
     * Creamos los detalles del pedido.
     *
     * Guardamos una copia histórica del SKU
     * y de las características de cada variante.
     */
    const detalles: PedidoDetalle[] = [];

    for (const {
      item,
      cantidad,
      precioUnitarioCents,
      subtotalCents,
    } of itemsConPrecio) {
      const varianteDetalle = {
        tamano: item.tamano,
        color: item.color,
        atributos: item.atributos ?? {},
      };

      const detalleResult =
        await client.query<PedidoDetalle>(
          `
          INSERT INTO pedido_detalles (
            pedido_id,
            producto_id,
            variante_id,
            variante_sku,
            variante_detalle,
            cantidad,
            precio_unitario,
            subtotal
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8
          )
          RETURNING *
          `,
          [
            pedido.id,
            item.producto_id,
            item.variante_id,
            item.sku,
            JSON.stringify(varianteDetalle),
            cantidad,
            formatCents(precioUnitarioCents),
            formatCents(subtotalCents),
          ]
        );

      detalles.push(
        detalleResult.rows[0]
      );
    }

    /*
     * Creamos el registro del pago.
     */
    const pagoResult =
      await client.query<PagoPedido>(
        `
        INSERT INTO pagos (
          pedido_id,
          metodo_pago,
          estado_pago,
          monto_efectivo_cliente,
          cambio_a_entregar
        )
        VALUES (
          $1,
          'EFECTIVO',
          'PENDIENTE',
          $2,
          $3
        )
        RETURNING
          id,
          pedido_id,
          metodo_pago,
          estado_pago,
          monto_efectivo_cliente,
          cambio_a_entregar,
          created_at,
          updated_at
        `,
        [
          pedido.id,
          montoEfectivo,
          cambio,
        ]
      );

    const pago = pagoResult.rows[0];

    /*
     * Vaciamos el carrito solamente cuando
     * todas las operaciones anteriores finalizaron.
     */
    await client.query(
      `
      DELETE FROM carrito
      WHERE usuario_id = $1
      `,
      [data.usuarioId]
    );

    await client.query("COMMIT");

    return {
      pedido,
      detalles,
      entrega,
      pago,
      replayed: false,
    };
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    client.release();
  }
}

/**
 * Obtiene los pedidos de un usuario.
 */
export async function getPedidos(
  usuarioId: string
) {
  const {
    findPedidosByUsuario,
  } = await import("../models/pedido.model.js");

  return findPedidosByUsuario(usuarioId);
}

/**
 * Obtiene un pedido y sus detalles.
 */
export async function getPedido(
  pedidoId: string,
  usuarioId: string
) {
  const {
    findDetallesByPedido,
    findPedidoById,
  } = await import("../models/pedido.model.js");

  const pedido = await findPedidoById(
    pedidoId,
    usuarioId
  );

  if (!pedido) {
    throw new Error(
      "Pedido no encontrado."
    );
  }

  const detalles = await findDetallesByPedido(
    pedido.id
  );

  return {
    pedido,
    detalles,
  };
}

/**
 * Cancela un pedido del usuario.
 *
 * El cliente solamente puede cancelar mientras
 * el pedido no haya comenzado su preparación.
 *
 * Si el inventario fue descontado, se restaura
 * en las variantes originales del pedido.
 */
export async function cancelarPedido(
  pedidoId: string,
  usuarioId: string,
  pool?: PedidoPool
) {
  const activePool =
    pool ?? await getDefaultPool();

  const client = await activePool.connect();

  try {
    await client.query("BEGIN");

    /*
     * Bloqueamos el pedido para impedir
     * cancelaciones concurrentes.
     */
    const pedidoResult =
      await client.query<Pedido>(
        `
        SELECT
          id,
          usuario_id,
          direccion_id,
          nombre,
          telefono,
          direccion,
          referencia,
          total,
          estado,
          inventario_descontado,
          created_at,
          updated_at
        FROM pedidos
        WHERE id = $1
          AND usuario_id = $2
        FOR UPDATE
        `,
        [
          pedidoId,
          usuarioId,
        ]
      );

    const pedido = pedidoResult.rows[0];

    if (!pedido) {
      throw new Error(
        "Pedido no encontrado."
      );
    }

    /*
     * Si ya estaba cancelado, devolvemos
     * el pedido sin volver a restaurar stock.
     */
    if (pedido.estado === "CANCELADO") {
      await client.query("COMMIT");

      return {
        id: pedido.id,
        usuario_id: pedido.usuario_id,
        direccion_id: pedido.direccion_id,
        nombre: pedido.nombre,
        telefono: pedido.telefono,
        direccion: pedido.direccion,
        referencia: pedido.referencia,
        total: pedido.total,
        estado: pedido.estado,
        created_at: pedido.created_at,
        updated_at: pedido.updated_at,
      };
    }

    if (pedido.estado === "ENTREGADO") {
      throw new Error(
        "Un pedido entregado no puede cancelarse."
      );
    }

    if (
      pedido.estado === "EN_PREPARACION" ||
      pedido.estado === "EN_CAMINO"
    ) {
      throw new Error(
        "El pedido ya no puede cancelarse."
      );
    }

    /*
     * Restauramos el stock de las variantes
     * que fueron descontadas durante el checkout.
     */
    if (pedido.inventario_descontado) {
      const detallesResult =
        await client.query<{
          variante_id: string | null;
          cantidad: number;
        }>(
          `
          SELECT
            variante_id,
            SUM(cantidad)::int AS cantidad
          FROM pedido_detalles
          WHERE pedido_id = $1
          GROUP BY variante_id
          ORDER BY variante_id ASC
          `,
          [pedidoId]
        );

      for (const detalle of detallesResult.rows) {
        if (!detalle.variante_id) {
          throw new Error(
            "No se puede restaurar el inventario: existe un detalle sin variante asociada."
          );
        }

        const stockRestaurado =
          await client.query(
            `
            UPDATE producto_variantes
            SET
              stock = stock + $2,
              updated_at = NOW()
            WHERE id = $1
            RETURNING id
            `,
            [
              detalle.variante_id,
              detalle.cantidad,
            ]
          );

        if (stockRestaurado.rowCount !== 1) {
          throw new Error(
            "No se pudo restituir el inventario de una variante del pedido."
          );
        }
      }
    }

    /*
     * Actualizamos el estado del pedido.
     */
    const result =
      await client.query<Pedido>(
        `
        UPDATE pedidos
        SET
          estado = 'CANCELADO',
          inventario_descontado = FALSE,
          updated_at = NOW()
        WHERE id = $1
          AND usuario_id = $2
          AND estado IN (
            'PENDIENTE',
            'CONFIRMADO'
          )
        RETURNING
          id,
          usuario_id,
          direccion_id,
          nombre,
          telefono,
          direccion,
          referencia,
          total,
          estado,
          inventario_descontado,
          created_at,
          updated_at
        `,
        [
          pedidoId,
          usuarioId,
        ]
      );

    if (result.rows.length === 0) {
      throw new Error(
        "El pedido ya no puede cancelarse."
      );
    }

    /*
     * Anulamos el pago pendiente.
     */
    await client.query(
      `
      UPDATE pagos
      SET
        estado_pago = 'ANULADO',
        updated_at = NOW()
      WHERE pedido_id = $1
        AND estado_pago = 'PENDIENTE'
      `,
      [pedidoId]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    client.release();
  }
}
