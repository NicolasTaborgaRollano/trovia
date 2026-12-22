
import { db } from "../config/database";
import {
  assertRequestedStock,
  isInventoryControlEnabled,
} from "../config/inventory";

export interface CarritoItem {
  id: string;
  usuario_id: string;
  producto_id: string;
  variante_id: string;
  cantidad: number;
  created_at: Date;
  updated_at: Date;
}

export interface CarritoProducto {
  carrito_id: string;
  cantidad: number;

  id: string;
  nombre: string;
  descripcion: string | null;

  variante_id: string;
  sku: string | null;
  tamano: string | null;
  color: string | null;
  atributos: Record<string, unknown>;

  precio: number;
  precio_oferta: number | null;

  imagen_url: string | null;

  comercio_id: string;
  comercio: string;

  categoria_id: string;
  categoria: string;

  stock: number;
  inventario_controlado: boolean;

  created_at: Date;
  updated_at: Date;
}

export async function findCarritoByUsuario(
  usuarioId: string
): Promise<CarritoProducto[]> {
  const result = await db.query<CarritoProducto>(
    `
      SELECT
        ca.id AS carrito_id,
        ca.cantidad,

        p.id,
        p.nombre,
        p.descripcion,

        pv.id AS variante_id,
        pv.sku,
        pv.tamano,
        pv.color,
        pv.atributos,

        pv.precio,
        pv.precio_oferta,

        p.imagen_url,

        p.comercio_id,
        c.nombre AS comercio,

        p.categoria_id,
        cat.nombre AS categoria,

        pv.stock,
        $2::boolean AS inventario_controlado,

        ca.created_at,
        ca.updated_at

      FROM carrito ca

      INNER JOIN productos p
        ON ca.producto_id = p.id

      INNER JOIN producto_variantes pv
        ON ca.variante_id = pv.id
        AND pv.producto_id = p.id

      INNER JOIN comercios c
        ON p.comercio_id = c.id

      INNER JOIN categorias cat
        ON p.categoria_id = cat.id

      WHERE ca.usuario_id = $1
        AND p.activo = TRUE
        AND pv.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE

      ORDER BY ca.updated_at DESC
    `,
    [usuarioId, isInventoryControlEnabled()]
  );

  return result.rows;
}

export async function mutateCarritoItem(
  usuarioId: string,
  varianteId: string,
  cantidad: number,
  operation: "increment" | "set",
  inventoryControlEnabled: boolean
): Promise<CarritoItem> {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    // Obtener y bloquear la variante.
    const varianteResult = await client.query<{
      id: string;
      producto_id: string;
      stock: number;
      nombre: string;
      activo: boolean;
      producto_activo: boolean;
    }>(
      `
        SELECT
          pv.id,
          pv.producto_id,
          pv.stock,
          p.nombre,
          pv.activo,
          p.activo AS producto_activo

        FROM producto_variantes pv

        INNER JOIN productos p
          ON p.id = pv.producto_id

        WHERE pv.id = $1

        FOR UPDATE OF pv
      `,
      [varianteId]
    );

    const variante = varianteResult.rows[0];

    if (!variante) {
      throw new Error("Variante no encontrada.");
    }

    if (!variante.activo || !variante.producto_activo) {
      throw new Error("El producto o su variante no están disponibles.");
    }

    // Buscar la línea específica de esta variante.
    const carritoResult = await client.query<CarritoItem>(
      `
        SELECT
          id,
          usuario_id,
          producto_id,
          variante_id,
          cantidad,
          created_at,
          updated_at

        FROM carrito

        WHERE usuario_id = $1
          AND variante_id = $2

        FOR UPDATE
      `,
      [usuarioId, varianteId]
    );

    const existente = carritoResult.rows[0];

    const cantidadFinal =
      operation === "increment"
        ? (existente?.cantidad ?? 0) + cantidad
        : cantidad;

    if (
      !Number.isSafeInteger(cantidadFinal) ||
      cantidadFinal <= 0
    ) {
      throw new Error(
        "La cantidad debe ser un entero positivo válido."
      );
    }

    if (inventoryControlEnabled) {
      assertRequestedStock(
        cantidadFinal,
        Number(variante.stock),
        variante.nombre
      );
    }

    const result = existente
      ? await client.query<CarritoItem>(
          `
            UPDATE carrito

            SET
              cantidad = $3,
              updated_at = NOW()

            WHERE usuario_id = $1
              AND variante_id = $2

            RETURNING
              id,
              usuario_id,
              producto_id,
              variante_id,
              cantidad,
              created_at,
              updated_at
          `,
          [usuarioId, varianteId, cantidadFinal]
        )
      : await client.query<CarritoItem>(
          `
            INSERT INTO carrito (
              usuario_id,
              producto_id,
              variante_id,
              cantidad
            )

            VALUES ($1, $2, $3, $4)

            RETURNING
              id,
              usuario_id,
              producto_id,
              variante_id,
              cantidad,
              created_at,
              updated_at
          `,
          [
            usuarioId,
            variante.producto_id,
            varianteId,
            cantidadFinal,
          ]
        );

    const item = result.rows[0];

    if (!item) {
      throw new Error("No se pudo actualizar el carrito.");
    }

    await client.query("COMMIT");

    return item;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function findCarritoItem(
  usuarioId: string,
  varianteId: string
): Promise<CarritoItem | null> {
  const result = await db.query<CarritoItem>(
    `
      SELECT
        id,
        usuario_id,
        producto_id,
        variante_id,
        cantidad,
        created_at,
        updated_at

      FROM carrito

      WHERE usuario_id = $1
        AND variante_id = $2

      LIMIT 1
    `,
    [usuarioId, varianteId]
  );

  return result.rows[0] ?? null;
}

export async function createCarritoItem(
  usuarioId: string,
  productoId: string,
  varianteId: string,
  cantidad: number = 1
): Promise<CarritoItem> {
  const result = await db.query<CarritoItem>(
    `
      INSERT INTO carrito (
        usuario_id,
        producto_id,
        variante_id,
        cantidad
      )

      VALUES ($1, $2, $3, $4)

      RETURNING
        id,
        usuario_id,
        producto_id,
        variante_id,
        cantidad,
        created_at,
        updated_at
    `,
    [usuarioId, productoId, varianteId, cantidad]
  );

  return result.rows[0];
}

export async function updateCarritoCantidad(
  usuarioId: string,
  varianteId: string,
  cantidad: number
): Promise<CarritoItem | null> {
  const result = await db.query<CarritoItem>(
    `
      UPDATE carrito

      SET
        cantidad = $3,
        updated_at = NOW()

      WHERE usuario_id = $1
        AND variante_id = $2

      RETURNING
        id,
        usuario_id,
        producto_id,
        variante_id,
        cantidad,
        created_at,
        updated_at
    `,
    [usuarioId, varianteId, cantidad]
  );

  return result.rows[0] ?? null;
}

export async function incrementarCarritoItem(
  usuarioId: string,
  varianteId: string,
  cantidad: number = 1
): Promise<CarritoItem | null> {
  const result = await db.query<CarritoItem>(
    `
      UPDATE carrito

      SET
        cantidad = cantidad + $3,
        updated_at = NOW()

      WHERE usuario_id = $1
        AND variante_id = $2

      RETURNING
        id,
        usuario_id,
        producto_id,
        variante_id,
        cantidad,
        created_at,
        updated_at
    `,
    [usuarioId, varianteId, cantidad]
  );

  return result.rows[0] ?? null;
}

export async function deleteCarritoItem(
  usuarioId: string,
  varianteId: string
): Promise<boolean> {
  const result = await db.query(
    `
      DELETE FROM carrito

      WHERE usuario_id = $1
        AND variante_id = $2
    `,
    [usuarioId, varianteId]
  );

  return (result.rowCount ?? 0) > 0;
}

export async function clearCarrito(
  usuarioId: string
): Promise<number> {
  const result = await db.query(
    `
      DELETE FROM carrito
      WHERE usuario_id = $1
    `,
    [usuarioId]
  );

  return result.rowCount ?? 0;
}
