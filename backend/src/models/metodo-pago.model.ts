import { db } from "../config/database";

export interface MetodoPago {
  id: string;
  usuario_id: string;

  tipo: "TARJETA";

  proveedor: string | null;
  proveedor_metodo_id: string | null;

  marca: string | null;
  ultimos4: string | null;

  exp_mes: number | null;
  exp_anio: number | null;

  titular: string | null;

  principal: boolean;
  activo: boolean;

  created_at: string;
  updated_at: string;
}

export interface CrearMetodoPagoInput {
  usuarioId: string;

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
 * Devuelve todos los métodos de pago
 * activos del usuario.
 */
export async function findMetodosPagoByUsuario(
  usuarioId: string
): Promise<MetodoPago[]> {
  const result =
    await db.query<MetodoPago>(
      `
      SELECT
        id,
        usuario_id,
        tipo,
        proveedor,
        proveedor_metodo_id,
        marca,
        ultimos4,
        exp_mes,
        exp_anio,
        titular,
        principal,
        activo,
        created_at,
        updated_at
      FROM metodos_pago
      WHERE usuario_id = $1
        AND activo = TRUE
      ORDER BY
        principal DESC,
        created_at DESC
      `,
      [usuarioId]
    );

  return result.rows;
}

/*
 * Devuelve un método de pago específico
 * siempre que pertenezca al usuario.
 */
export async function findMetodoPagoById(
  metodoPagoId: string,
  usuarioId: string
): Promise<MetodoPago | null> {
  const result =
    await db.query<MetodoPago>(
      `
      SELECT
        id,
        usuario_id,
        tipo,
        proveedor,
        proveedor_metodo_id,
        marca,
        ultimos4,
        exp_mes,
        exp_anio,
        titular,
        principal,
        activo,
        created_at,
        updated_at
      FROM metodos_pago
      WHERE id = $1
        AND usuario_id = $2
      LIMIT 1
      `,
      [
        metodoPagoId,
        usuarioId,
      ]
    );

  return (
    result.rows[0] ??
    null
  );
}

/*
 * Crea un método de pago.
 *
 * IMPORTANTE:
 * nunca recibe ni guarda:
 *
 * - número completo de tarjeta
 * - CVV
 *
 * Cuando exista una pasarela real,
 * proveedor_metodo_id almacenará
 * el identificador/token seguro
 * entregado por esa pasarela.
 */
export async function createMetodoPago(
  input: CrearMetodoPagoInput
): Promise<MetodoPago> {
  const client =
    await db.connect();

  try {
    await client.query(
      "BEGIN"
    );

    /*
     * Si este método será principal,
     * quitamos primero el principal
     * anterior del usuario.
     */
    if (input.principal) {
      await client.query(
        `
        UPDATE metodos_pago
        SET
          principal = FALSE,
          updated_at = NOW()
        WHERE usuario_id = $1
          AND principal = TRUE
        `,
        [input.usuarioId]
      );
    }

    const result =
      await client.query<MetodoPago>(
        `
        INSERT INTO metodos_pago (
          usuario_id,
          tipo,
          proveedor,
          proveedor_metodo_id,
          marca,
          ultimos4,
          exp_mes,
          exp_anio,
          titular,
          principal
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
          $9,
          $10
        )
        RETURNING
          id,
          usuario_id,
          tipo,
          proveedor,
          proveedor_metodo_id,
          marca,
          ultimos4,
          exp_mes,
          exp_anio,
          titular,
          principal,
          activo,
          created_at,
          updated_at
        `,
        [
          input.usuarioId,

          input.tipo ??
            "TARJETA",

          input.proveedor ??
            null,

          input.proveedorMetodoId ??
            null,

          input.marca ??
            null,

          input.ultimos4 ??
            null,

          input.expMes ??
            null,

          input.expAnio ??
            null,

          input.titular ??
            null,

          input.principal ??
            false,
        ]
      );

    await client.query(
      "COMMIT"
    );

    return result.rows[0];
  } catch (error) {
    await client.query(
      "ROLLBACK"
    );

    throw error;
  } finally {
    client.release();
  }
}

/*
 * Marca un método de pago como
 * principal para el usuario.
 */
export async function setMetodoPagoPrincipal(
  metodoPagoId: string,
  usuarioId: string
): Promise<MetodoPago | null> {
  const client =
    await db.connect();

  try {
    await client.query(
      "BEGIN"
    );

    /*
     * Verificamos que el método exista,
     * pertenezca al usuario y esté activo.
     */
    const existing =
      await client.query(
        `
        SELECT id
        FROM metodos_pago
        WHERE id = $1
          AND usuario_id = $2
          AND activo = TRUE
        LIMIT 1
        `,
        [
          metodoPagoId,
          usuarioId,
        ]
      );

    if (
      existing.rows.length ===
      0
    ) {
      await client.query(
        "ROLLBACK"
      );

      return null;
    }

    /*
     * Quitamos el principal anterior.
     */
    await client.query(
      `
      UPDATE metodos_pago
      SET
        principal = FALSE,
        updated_at = NOW()
      WHERE usuario_id = $1
        AND principal = TRUE
      `,
      [usuarioId]
    );

    /*
     * Marcamos el seleccionado.
     */
    const result =
      await client.query<MetodoPago>(
        `
        UPDATE metodos_pago
        SET
          principal = TRUE,
          updated_at = NOW()
        WHERE id = $1
          AND usuario_id = $2
          AND activo = TRUE
        RETURNING
          id,
          usuario_id,
          tipo,
          proveedor,
          proveedor_metodo_id,
          marca,
          ultimos4,
          exp_mes,
          exp_anio,
          titular,
          principal,
          activo,
          created_at,
          updated_at
        `,
        [
          metodoPagoId,
          usuarioId,
        ]
      );

    await client.query(
      "COMMIT"
    );

    return (
      result.rows[0] ??
      null
    );
  } catch (error) {
    await client.query(
      "ROLLBACK"
    );

    throw error;
  } finally {
    client.release();
  }
}

/*
 * Eliminación lógica.
 *
 * No borramos físicamente el registro
 * para conservar consistencia histórica.
 */
export async function deactivateMetodoPago(
  metodoPagoId: string,
  usuarioId: string
): Promise<MetodoPago | null> {
  const result =
    await db.query<MetodoPago>(
      `
      UPDATE metodos_pago
      SET
        activo = FALSE,
        principal = FALSE,
        updated_at = NOW()
      WHERE id = $1
        AND usuario_id = $2
        AND activo = TRUE
      RETURNING
        id,
        usuario_id,
        tipo,
        proveedor,
        proveedor_metodo_id,
        marca,
        ultimos4,
        exp_mes,
        exp_anio,
        titular,
        principal,
        activo,
        created_at,
        updated_at
      `,
      [
        metodoPagoId,
        usuarioId,
      ]
    );

  return (
    result.rows[0] ??
    null
  );
}