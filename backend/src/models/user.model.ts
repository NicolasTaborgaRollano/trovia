import { db } from "../config/database";

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  telefono: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export async function findUserByEmail(
  email: string
): Promise<User | null> {
  const result =
    await db.query<User>(
      `
      SELECT
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      FROM users
      WHERE email = $1
        AND deleted_at IS NULL
      LIMIT 1
      `,
      [email]
    );

  return result.rows[0] ?? null;
}

export async function findUserById(
  id: string
): Promise<User | null> {
  const result =
    await db.query<User>(
      `
      SELECT
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      FROM users
      WHERE id = $1
        AND deleted_at IS NULL
      LIMIT 1
      `,
      [id]
    );

  return result.rows[0] ?? null;
}

export async function createUser(
  name: string,
  email: string,
  passwordHash: string
): Promise<User> {
  const result =
    await db.query<User>(
      `
      INSERT INTO users (
        name,
        email,
        password_hash
      )
      VALUES (
        $1,
        $2,
        $3
      )
      RETURNING
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      `,
      [
        name,
        email,
        passwordHash,
      ]
    );

  return result.rows[0];
}

export async function updateUserTelefono(
  userId: string,
  telefono: string
): Promise<User | null> {
  const result =
    await db.query<User>(
      `
      UPDATE users
      SET
        telefono = $2,
        updated_at = NOW()
      WHERE id = $1
        AND deleted_at IS NULL
      RETURNING
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      `,
      [
        userId,
        telefono,
      ]
    );

  return result.rows[0] ?? null;
}

/*
 * Actualiza los datos editables
 * básicos del perfil.
 *
 * Por ahora:
 * - nombre
 * - teléfono
 *
 * El correo no se modifica desde
 * aquí porque requerirá un flujo
 * de verificación propio.
 */
export async function updateUserProfile(
  userId: string,
  name: string,
  telefono: string | null
): Promise<User | null> {
  const result =
    await db.query<User>(
      `
      UPDATE users
      SET
        name = $2,
        telefono = $3,
        updated_at = NOW()
      WHERE id = $1
        AND deleted_at IS NULL
      RETURNING
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      `,
      [
        userId,
        name,
        telefono,
      ]
    );

  return result.rows[0] ?? null;
}

export async function updateUserPasswordHash(
  userId: string,
  passwordHash: string
): Promise<User | null> {
  const result =
    await db.query<User>(
      `
      UPDATE users
      SET
        password_hash = $2,
        updated_at = NOW()
      WHERE id = $1
        AND deleted_at IS NULL
      RETURNING
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      `,
      [
        userId,
        passwordHash,
      ]
    );

  return result.rows[0] ?? null;
}

export async function anonymizeUserAccount(
  userId: string,
  unusablePasswordHash: string
): Promise<User | null> {
  const result =
    await db.query<User>(
      `
      UPDATE users
      SET
        name = 'Usuario eliminado',

        email =
          'deleted_' ||
          id::text ||
          '@trovia.local',

        telefono = NULL,

        password_hash = $2,

        deleted_at = NOW(),

        updated_at = NOW()

      WHERE id = $1
        AND deleted_at IS NULL

      RETURNING
        id,
        name,
        email,
        password_hash,
        telefono,
        created_at,
        updated_at,
        deleted_at
      `,
      [
        userId,
        unusablePasswordHash,
      ]
    );

  return result.rows[0] ?? null;
}