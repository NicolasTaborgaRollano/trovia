import { db } from "../config/database";

/*
 * =====================================================
 * MODELOS
 * =====================================================
 */

export interface Categoria {
  id: string;
  nombre: string;
  icono: string | null;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CategoriaPorAudiencia
  extends Categoria {
  audiencia: string;
  seccion: string | null;
  orden: number;
}

/*
 * =====================================================
 * TODAS LAS CATEGORÍAS
 * =====================================================
 */

export async function findAllCategorias(): Promise<
  Categoria[]
> {
  const result =
    await db.query<Categoria>(
      `
        SELECT
          id,
          nombre,
          icono,
          activo,
          created_at,
          updated_at

        FROM categorias

        WHERE activo = TRUE

        ORDER BY nombre ASC
      `
    );

  return result.rows;
}

/*
 * =====================================================
 * CATEGORÍA POR ID
 * =====================================================
 */

export async function findCategoriaById(
  id: string
): Promise<Categoria | null> {
  const result =
    await db.query<Categoria>(
      `
        SELECT
          id,
          nombre,
          icono,
          activo,
          created_at,
          updated_at

        FROM categorias

        WHERE id = $1
          AND activo = TRUE
      `,
      [id]
    );

  return result.rows[0] ?? null;
}

/*
 * =====================================================
 * CATEGORÍAS POR AUDIENCIA
 * =====================================================
 */

export async function findCategoriasByAudiencia(
  audiencia: string
): Promise<CategoriaPorAudiencia[]> {
  /*
   * =====================================================
   * DIAGNÓSTICO
   * =====================================================
   */

  console.log(
    "========================================"
  );

  console.log(
    "🔬 MODEL DIAGNÓSTICO"
  );

  /*
   * -----------------------------------------------------
   * CONEXIÓN
   * -----------------------------------------------------
   */

  const connectionInfo =
    await db.query<{
      database: string;
      usuario: string;
      schema: string;
      server: string;
      port: number;
    }>(
      `
        SELECT
          current_database() AS database,
          current_user AS usuario,
          current_schema() AS schema,
          inet_server_addr()::text AS server,
          inet_server_port() AS port
      `
    );

  console.log(
    "🔬 database:",
    connectionInfo.rows[0].database
  );

  console.log(
    "🔬 usuario:",
    connectionInfo.rows[0].usuario
  );

  console.log(
    "🔬 schema:",
    connectionInfo.rows[0].schema
  );

  console.log(
    "🔬 server:",
    connectionInfo.rows[0].server
  );

  console.log(
    "🔬 port:",
    connectionInfo.rows[0].port
  );

  /*
   * -----------------------------------------------------
   * TODAS LAS AUDIENCIAS QUE VE NODE
   * -----------------------------------------------------
   */

  const audiencias =
    await db.query<{
      id: string;
      nombre: string;
      activo: boolean;
    }>(
      `
        SELECT
          id,
          nombre,
          activo
        FROM audiencias
        ORDER BY nombre ASC
      `
    );

  console.log(
    "🔬 AUDIENCIAS VISIBLES PARA NODE:"
  );

  console.log(
    audiencias.rows
  );

  /*
   * -----------------------------------------------------
   * LONGITUD Y HEX DE CADA AUDIENCIA
   * -----------------------------------------------------
   */

  const audienciasHex =
    await db.query<{
      nombre: string;
      longitud: number;
      hexadecimal: string;
    }>(
      `
        SELECT
          nombre,
          LENGTH(nombre) AS longitud,
          ENCODE(
            CONVERT_TO(nombre, 'UTF8'),
            'hex'
          ) AS hexadecimal
        FROM audiencias
        ORDER BY nombre ASC
      `
    );

  console.log(
    "🔬 AUDIENCIAS + HEX:"
  );

  console.log(
    audienciasHex.rows
  );

  /*
   * -----------------------------------------------------
   * CONSULTA PRINCIPAL
   * -----------------------------------------------------
   */

  const result =
    await db.query<CategoriaPorAudiencia>(
      `
        SELECT
          c.id,
          c.nombre,
          c.icono,
          c.activo,
          c.created_at,
          c.updated_at,

          a.nombre AS audiencia,

          TRIM(ac.seccion) AS seccion,

          ac.orden

        FROM audiencia_categorias ac

        INNER JOIN audiencias a
          ON a.id = ac.audiencia_id

        INNER JOIN categorias c
          ON c.id = ac.categoria_id

        WHERE
          LOWER(TRIM(a.nombre)) =
            LOWER(TRIM($1))

          AND a.activo = TRUE

          AND c.activo = TRUE

          AND ac.activo = TRUE

        ORDER BY

          CASE TRIM(ac.seccion)
            WHEN 'Ropa' THEN 1
            WHEN 'Calzados' THEN 2
            WHEN 'Accesorios' THEN 3
            ELSE 99
          END ASC,

          ac.orden ASC,

          c.nombre ASC
      `,
      [audiencia]
    );

  console.log(
    "🔬 RESULTADO CONSULTA PRINCIPAL:",
    result.rows.length
  );

  console.log(
    "========================================"
  );

  return result.rows;
}