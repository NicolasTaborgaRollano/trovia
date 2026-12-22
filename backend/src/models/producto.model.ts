
import { db } from "../config/database";
import { isInventoryControlEnabled } from "../config/inventory";

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string | null;

  precio: number | null;
  precio_oferta: number | null;

  imagen_url: string | null;

  comercio_id: string;
  comercio: string;

  categoria_id: string;
  categoria: string;

  activo: boolean;

  created_at: Date;
  updated_at: Date;
}

export interface ProductoCaracteristica {
  id: string;
  nombre: string;
  valor: string | null;
  orden: number;
}

export interface ProductoVariante {
  id: string;
  producto_id: string;
  sku: string | null;
  tamano: string | null;
  color: string | null;
  atributos: Record<string, unknown>;
  precio: number;
  precio_oferta: number | null;
  stock: number;
  activo: boolean;
}

export interface ProductoDetalle extends Producto {
  calificacion_promedio: number | null;
  cantidad_resenas: number;
  stock: number;
  inventario_controlado: boolean;
  disponible: boolean | null;
  caracteristicas: ProductoCaracteristica[];
  variantes: ProductoVariante[];
}

export interface ProductoFilters {
  search?: string;
  categoria?: string;
  comercioId?: string;
  precioMin?: number;
  precioMax?: number;
  soloOfertas?: boolean;
  orden?: "relevancia" | "precio_asc" | "precio_desc";
}

/**
 * Consulta común del catálogo.
 *
 * Cada producto devuelve una sola variante:
 * la variante activa con menor precio efectivo.
 *
 * El precio y el precio de oferta siempre corresponden
 * a la misma variante.
 */
const PRODUCTO_SELECT = `
  SELECT
    p.id,
    p.nombre,
    p.descripcion,

    variante.precio,
    variante.precio_oferta,

    p.imagen_url,

    p.comercio_id,
    c.nombre AS comercio,

    p.categoria_id,
    cat.nombre AS categoria,

    p.activo,
    p.created_at,
    p.updated_at

  FROM productos p

  INNER JOIN comercios c
    ON p.comercio_id = c.id

  INNER JOIN categorias cat
    ON p.categoria_id = cat.id

  INNER JOIN LATERAL (
    SELECT
      pv.precio,
      pv.precio_oferta,
      COALESCE(pv.precio_oferta, pv.precio) AS precio_efectivo

    FROM producto_variantes pv

    WHERE pv.producto_id = p.id
      AND pv.activo = TRUE

    ORDER BY
      COALESCE(pv.precio_oferta, pv.precio) ASC,
      pv.precio ASC,
      pv.id ASC

    LIMIT 1
  ) variante ON TRUE
`;

/**
 * Obtener todos los productos activos.
 */
export async function findAllProductos(): Promise<Producto[]> {
  const result = await db.query<Producto>(
    `
      ${PRODUCTO_SELECT}

      WHERE p.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE

      ORDER BY p.nombre ASC
    `
  );

  return result.rows;
}

/**
 * Obtener un producto por ID con:
 * - Variante activa más económica.
 * - Stock total de variantes activas.
 * - Reseñas.
 * - Características.
 */
export async function findProductoById(
  id: string
): Promise<ProductoDetalle | null> {
  const inventarioControlado = isInventoryControlEnabled();

  const result = await db.query<ProductoDetalle>(
    `
      SELECT
        p.id,
        p.nombre,
        p.descripcion,

        variante.precio,
        variante.precio_oferta,

        p.imagen_url,

        p.comercio_id,
        c.nombre AS comercio,

        p.categoria_id,
        cat.nombre AS categoria,

        COALESCE(variante.stock, 0)::int AS stock,

        $2::boolean AS inventario_controlado,

        CASE
          WHEN $2::boolean THEN COALESCE(variante.stock, 0) > 0
          ELSE NULL
        END AS disponible,

        variantes.variantes,

        resenas.calificacion_promedio,

        COALESCE(resenas.cantidad_resenas, 0)::int
          AS cantidad_resenas,

        COALESCE(
          caracteristicas.caracteristicas,
          '[]'::json
        ) AS caracteristicas,

        p.activo,
        p.created_at,
        p.updated_at

      FROM productos p

      INNER JOIN comercios c
        ON p.comercio_id = c.id

      INNER JOIN categorias cat
        ON p.categoria_id = cat.id

      LEFT JOIN LATERAL (
        SELECT
          pv.precio,
          pv.precio_oferta,

          COALESCE(
            SUM(pv.stock) OVER (),
            0
          )::int AS stock

        FROM producto_variantes pv

        WHERE pv.producto_id = p.id
          AND pv.activo = TRUE

        ORDER BY
          COALESCE(pv.precio_oferta, pv.precio) ASC,
          pv.precio ASC,
          pv.id ASC

        LIMIT 1
      ) variante ON TRUE

      LEFT JOIN LATERAL (
        SELECT
          COALESCE(
            json_agg(
              json_build_object(
                'id', pv.id,
                'producto_id', pv.producto_id,
                'sku', pv.sku,
                'tamano', pv.tamano,
                'color', pv.color,
                'atributos', pv.atributos,
                'precio', pv.precio,
                'precio_oferta', pv.precio_oferta,
                'stock', pv.stock,
                'activo', pv.activo
              )
              ORDER BY pv.id
            ),
            '[]'::json
          ) AS variantes

        FROM producto_variantes pv

        WHERE pv.producto_id = p.id
          AND pv.activo = TRUE
      ) variantes ON TRUE

      LEFT JOIN LATERAL (
        SELECT
          ROUND(AVG(puntuacion)::numeric, 1)::float8
            AS calificacion_promedio,

          COUNT(*)::int AS cantidad_resenas

        FROM producto_resenas

        WHERE producto_id = p.id
      ) resenas ON TRUE

      LEFT JOIN LATERAL (
        SELECT
          json_agg(
            json_build_object(
              'id', id,
              'nombre', nombre,
              'valor', valor,
              'orden', orden
            )
            ORDER BY orden, created_at, id
          ) AS caracteristicas

        FROM producto_caracteristicas

        WHERE producto_id = p.id
      ) caracteristicas ON TRUE

      WHERE p.id = $1
        AND p.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE
    `,
    [id, inventarioControlado]
  );

  return result.rows[0] ?? null;
}

/**
 * Obtener productos por categoría.
 */
export async function findProductosByCategoria(
  categoria: string
): Promise<Producto[]> {
  const result = await db.query<Producto>(
    `
      ${PRODUCTO_SELECT}

      WHERE p.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE
        AND LOWER(cat.nombre) = LOWER($1)

      ORDER BY p.nombre ASC
    `,
    [categoria]
  );

  return result.rows;
}

/**
 * Obtener productos de un comercio.
 */
export async function findProductosByComercio(
  comercioId: string
): Promise<Producto[]> {
  const result = await db.query<Producto>(
    `
      ${PRODUCTO_SELECT}

      WHERE p.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE
        AND p.comercio_id = $1

      ORDER BY p.nombre ASC
    `,
    [comercioId]
  );

  return result.rows;
}

/**
 * Buscar productos por nombre, descripción,
 * comercio o categoría.
 */
export async function findProductosBySearch(
  search: string
): Promise<Producto[]> {
  const result = await db.query<Producto>(
    `
      ${PRODUCTO_SELECT}

      WHERE p.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE

        AND (
          p.nombre ILIKE '%' || $1 || '%'
          OR COALESCE(p.descripcion, '') ILIKE '%' || $1 || '%'
          OR c.nombre ILIKE '%' || $1 || '%'
          OR cat.nombre ILIKE '%' || $1 || '%'
        )

      ORDER BY
        CASE
          WHEN p.nombre ILIKE $1 THEN 1
          WHEN p.nombre ILIKE $1 || '%' THEN 2
          WHEN p.nombre ILIKE '%' || $1 || '%' THEN 3
          ELSE 4
        END,
        p.nombre ASC
    `,
    [search]
  );

  return result.rows;
}

/**
 * Obtener productos aplicando filtros dinámicos.
 *
 * Los filtros de precio y ofertas se aplican
 * directamente sobre las variantes activas.
 */
export async function findProductosConFiltros(
  filters: ProductoFilters
): Promise<Producto[]> {
  const conditions: string[] = [
    "p.activo = TRUE",
    "c.activo = TRUE",
    "cat.activo = TRUE"
  ];

  const values: Array<string | number> = [];

  let searchParameterIndex: number | null = null;

  if (filters.search?.trim()) {
    const search = filters.search.trim();

    values.push(search);
    searchParameterIndex = values.length;

    conditions.push(`
      (
        p.nombre ILIKE '%' || $${searchParameterIndex} || '%'
        OR COALESCE(p.descripcion, '') ILIKE '%' || $${searchParameterIndex} || '%'
        OR c.nombre ILIKE '%' || $${searchParameterIndex} || '%'
        OR cat.nombre ILIKE '%' || $${searchParameterIndex} || '%'
      )
    `);
  }

  if (filters.categoria?.trim()) {
    values.push(filters.categoria.trim());

    const parameterIndex = values.length;

    conditions.push(
      `LOWER(cat.nombre) = LOWER($${parameterIndex})`
    );
  }

  if (filters.comercioId?.trim()) {
    values.push(filters.comercioId.trim());

    const parameterIndex = values.length;

    conditions.push(
      `p.comercio_id = $${parameterIndex}`
    );
  }

  if (
    filters.precioMin !== undefined &&
    Number.isFinite(filters.precioMin)
  ) {
    values.push(filters.precioMin);

    const parameterIndex = values.length;

    conditions.push(
      `variante.precio_efectivo >= $${parameterIndex}`
    );
  }

  if (
    filters.precioMax !== undefined &&
    Number.isFinite(filters.precioMax)
  ) {
    values.push(filters.precioMax);

    const parameterIndex = values.length;

    conditions.push(
      `variante.precio_efectivo <= $${parameterIndex}`
    );
  }

  if (filters.soloOfertas) {
    conditions.push(
      "variante.precio_oferta IS NOT NULL"
    );
  }

  let orderBy = "p.nombre ASC";

  if (filters.orden === "precio_asc") {
    orderBy = `
      variante.precio_efectivo ASC,
      p.nombre ASC
    `;
  }

  if (filters.orden === "precio_desc") {
    orderBy = `
      variante.precio_efectivo DESC,
      p.nombre ASC
    `;
  }

  if (
    filters.orden === "relevancia" &&
    searchParameterIndex !== null
  ) {
    orderBy = `
      CASE
        WHEN p.nombre ILIKE $${searchParameterIndex}
          THEN 1
        WHEN p.nombre ILIKE $${searchParameterIndex} || '%'
          THEN 2
        WHEN p.nombre ILIKE '%' || $${searchParameterIndex} || '%'
          THEN 3
        ELSE 4
      END,
      p.nombre ASC
    `;
  }

  const result = await db.query<Producto>(
    `
      SELECT
        p.id,
        p.nombre,
        p.descripcion,

        variante.precio,
        variante.precio_oferta,

        p.imagen_url,

        p.comercio_id,
        c.nombre AS comercio,

        p.categoria_id,
        cat.nombre AS categoria,

        p.activo,
        p.created_at,
        p.updated_at

      FROM productos p

      INNER JOIN comercios c
        ON p.comercio_id = c.id

      INNER JOIN categorias cat
        ON p.categoria_id = cat.id

      INNER JOIN LATERAL (
        SELECT
          pv.precio,
          pv.precio_oferta,

          COALESCE(
            pv.precio_oferta,
            pv.precio
          ) AS precio_efectivo

        FROM producto_variantes pv

        WHERE pv.producto_id = p.id
          AND pv.activo = TRUE

        ORDER BY
          COALESCE(pv.precio_oferta, pv.precio) ASC,
          pv.precio ASC,
          pv.id ASC

        LIMIT 1
      ) variante ON TRUE

      WHERE ${conditions.join("\nAND ")}

      ORDER BY ${orderBy}
    `,
    values
  );

  return result.rows;
}
