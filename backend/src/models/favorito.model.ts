
import { db } from "../config/database";

export interface Favorito {
  id: string;
  usuario_id: string;
  producto_id: string;
  created_at: Date;
}

export interface FavoritoProducto {
  favorito_id: string;
  favorito_created_at: Date;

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
}

export async function createFavorito(
  usuarioId: string,
  productoId: string
): Promise<Favorito | null> {
  const result = await db.query<Favorito>(
    `
      INSERT INTO favoritos (
        usuario_id,
        producto_id
      )
      VALUES ($1, $2)

      ON CONFLICT (
        usuario_id,
        producto_id
      )
      DO NOTHING

      RETURNING
        id,
        usuario_id,
        producto_id,
        created_at
    `,
    [usuarioId, productoId]
  );

  return result.rows[0] ?? null;
}

export async function deleteFavorito(
  usuarioId: string,
  productoId: string
): Promise<boolean> {
  const result = await db.query(
    `
      DELETE FROM favoritos

      WHERE usuario_id = $1
        AND producto_id = $2
    `,
    [usuarioId, productoId]
  );

  return (result.rowCount ?? 0) > 0;
}

export async function findFavoritosByUsuario(
  usuarioId: string
): Promise<FavoritoProducto[]> {
  const result = await db.query<FavoritoProducto>(
    `
      SELECT
        f.id AS favorito_id,
        f.created_at AS favorito_created_at,

        p.id,
        p.nombre,
        p.descripcion,

        variante.precio,
        variante.precio_oferta,

        p.imagen_url,

        p.comercio_id,
        c.nombre AS comercio,

        p.categoria_id,
        cat.nombre AS categoria

      FROM favoritos f

      INNER JOIN productos p
        ON f.producto_id = p.id

      INNER JOIN comercios c
        ON p.comercio_id = c.id

      INNER JOIN categorias cat
        ON p.categoria_id = cat.id

      INNER JOIN LATERAL (
        SELECT
          pv.precio,
          pv.precio_oferta

        FROM producto_variantes pv

        WHERE pv.producto_id = p.id
          AND pv.activo = TRUE

        ORDER BY
          COALESCE(pv.precio_oferta, pv.precio) ASC,
          pv.precio ASC,
          pv.id ASC

        LIMIT 1
      ) variante ON TRUE

      WHERE f.usuario_id = $1
        AND p.activo = TRUE
        AND c.activo = TRUE
        AND cat.activo = TRUE

      ORDER BY f.created_at DESC
    `,
    [usuarioId]
  );

  return result.rows;
}

export async function findFavorito(
  usuarioId: string,
  productoId: string
): Promise<Favorito | null> {
  const result = await db.query<Favorito>(
    `
      SELECT
        id,
        usuario_id,
        producto_id,
        created_at

      FROM favoritos

      WHERE usuario_id = $1
        AND producto_id = $2

      LIMIT 1
    `,
    [usuarioId, productoId]
  );

  return result.rows[0] ?? null;
}

export async function isProductoFavorito(
  usuarioId: string,
  productoId: string
): Promise<boolean> {
  const result = await db.query<{ existe: boolean }>(
    `
      SELECT EXISTS (
        SELECT 1

        FROM favoritos

        WHERE usuario_id = $1
          AND producto_id = $2
      ) AS existe
    `,
    [usuarioId, productoId]
  );

  return result.rows[0]?.existe ?? false;
}
