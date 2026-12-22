import { db } from "../config/database";

export interface Direccion {
  id: string;
  usuario_id: string;
  nombre: string;
  direccion: string;
  referencia: string | null;
  latitud: string | null;
  longitud: string | null;
  principal: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDireccionData {
  usuario_id: string;
  nombre: string;
  direccion: string;
  referencia?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  principal?: boolean;
}

export async function findDireccionesByUsuario(
  usuarioId: string
): Promise<Direccion[]> {
  const result = await db.query<Direccion>(
    `
      SELECT
        id,
        usuario_id,
        nombre,
        direccion,
        referencia,
        latitud,
        longitud,
        principal,
        created_at,
        updated_at
      FROM direcciones
      WHERE usuario_id = $1
      ORDER BY
        principal DESC,
        created_at ASC
    `,
    [usuarioId]
  );

  return result.rows;
}

export async function findDireccionById(
  id: string,
  usuarioId: string
): Promise<Direccion | null> {
  const result = await db.query<Direccion>(
    `
      SELECT
        id,
        usuario_id,
        nombre,
        direccion,
        referencia,
        latitud,
        longitud,
        principal,
        created_at,
        updated_at
      FROM direcciones
      WHERE id = $1
        AND usuario_id = $2
      LIMIT 1
    `,
    [id, usuarioId]
  );

  return result.rows[0] ?? null;
}

export async function createDireccion(
  data: CreateDireccionData
): Promise<Direccion> {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    if (data.principal) {
      await client.query(
        `
          UPDATE direcciones
          SET
            principal = FALSE,
            updated_at = NOW()
          WHERE usuario_id = $1
            AND principal = TRUE
        `,
        [data.usuario_id]
      );
    }

    const result =
      await client.query<Direccion>(
        `
          INSERT INTO direcciones (
            usuario_id,
            nombre,
            direccion,
            referencia,
            latitud,
            longitud,
            principal
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7
          )
          RETURNING
            id,
            usuario_id,
            nombre,
            direccion,
            referencia,
            latitud,
            longitud,
            principal,
            created_at,
            updated_at
        `,
        [
          data.usuario_id,
          data.nombre,
          data.direccion,
          data.referencia ?? null,
          data.latitud ?? null,
          data.longitud ?? null,
          data.principal ?? false,
        ]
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

export async function setDireccionPrincipal(
  id: string,
  usuarioId: string
): Promise<Direccion | null> {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const direccion =
      await client.query<Direccion>(
        `
          SELECT
            id,
            usuario_id,
            nombre,
            direccion,
            referencia,
            latitud,
            longitud,
            principal,
            created_at,
            updated_at
          FROM direcciones
          WHERE id = $1
            AND usuario_id = $2
          LIMIT 1
        `,
        [id, usuarioId]
      );

    if (!direccion.rows[0]) {
      await client.query("ROLLBACK");

      return null;
    }

    await client.query(
      `
        UPDATE direcciones
        SET
          principal = FALSE,
          updated_at = NOW()
        WHERE usuario_id = $1
          AND principal = TRUE
      `,
      [usuarioId]
    );

    const result =
      await client.query<Direccion>(
        `
          UPDATE direcciones
          SET
            principal = TRUE,
            updated_at = NOW()
          WHERE id = $1
            AND usuario_id = $2
          RETURNING
            id,
            usuario_id,
            nombre,
            direccion,
            referencia,
            latitud,
            longitud,
            principal,
            created_at,
            updated_at
        `,
        [id, usuarioId]
      );

    await client.query("COMMIT");

    return result.rows[0] ?? null;
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    client.release();
  }
}