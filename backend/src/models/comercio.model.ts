import { db } from "../config/database";

export interface Comercio {
  id: string;
  nombre: string;
  descripcion: string | null;

  categoria_id: string | null;
  categoria: string | null;

  direccion: string | null;
  ciudad: string | null;

  latitud: number | null;
  longitud: number | null;

  imagen_url: string | null;

  calificacion: number | null;
  horario_cierre: string | null;

  activo: boolean;

  created_at: Date;
  updated_at: Date;
}

export async function findAllComercios(): Promise<
  Comercio[]
> {
  const result = await db.query<Comercio>(
    `
      SELECT
        c.id,
        c.nombre,
        c.descripcion,
        c.categoria_id,
        cat.nombre AS categoria,
        c.direccion,
        c.ciudad,
        c.latitud,
        c.longitud,
        c.imagen_url,

        c.calificacion::float8
          AS calificacion,

        TO_CHAR(
          c.horario_cierre,
          'HH24:MI'
        ) AS horario_cierre,

        c.activo,
        c.created_at,
        c.updated_at

      FROM comercios c

      LEFT JOIN categorias cat
        ON c.categoria_id = cat.id

      WHERE c.activo = TRUE

      ORDER BY c.nombre ASC
    `
  );

  return result.rows;
}

export async function findComerciosByCategoria(
  categoria: string
): Promise<Comercio[]> {
  const result = await db.query<Comercio>(
    `
      SELECT
        c.id,
        c.nombre,
        c.descripcion,
        c.categoria_id,
        cat.nombre AS categoria,
        c.direccion,
        c.ciudad,
        c.latitud,
        c.longitud,
        c.imagen_url,

        c.calificacion::float8
          AS calificacion,

        TO_CHAR(
          c.horario_cierre,
          'HH24:MI'
        ) AS horario_cierre,

        c.activo,
        c.created_at,
        c.updated_at

      FROM comercios c

      INNER JOIN categorias cat
        ON c.categoria_id = cat.id

      WHERE c.activo = TRUE
        AND cat.activo = TRUE
        AND LOWER(cat.nombre) = LOWER($1)

      ORDER BY c.nombre ASC
    `,
    [categoria]
  );

  return result.rows;
}

export async function findComercioById(
  id: string
): Promise<Comercio | null> {
  const result = await db.query<Comercio>(
    `
      SELECT
        c.id,
        c.nombre,
        c.descripcion,
        c.categoria_id,
        cat.nombre AS categoria,
        c.direccion,
        c.ciudad,
        c.latitud,
        c.longitud,
        c.imagen_url,

        c.calificacion::float8
          AS calificacion,

        TO_CHAR(
          c.horario_cierre,
          'HH24:MI'
        ) AS horario_cierre,

        c.activo,
        c.created_at,
        c.updated_at

      FROM comercios c

      LEFT JOIN categorias cat
        ON c.categoria_id = cat.id

      WHERE c.id = $1
        AND c.activo = TRUE
    `,
    [id]
  );

  return result.rows[0] ?? null;
}