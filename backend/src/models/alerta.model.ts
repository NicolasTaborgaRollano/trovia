import { db } from "../config/database";

export type EstadoHistorialAlerta =
  | "PAUSADA"
  | "COINCIDENCIA"
  | "SIN_COINCIDENCIAS";

export interface Alerta {
  id: string;
  usuario_id: string;

  busqueda: string;

  categoria_id: string | null;
  comercio_id: string | null;

  precio_max: number | null;

  solo_ofertas: boolean;
  activa: boolean;

  estado_historial:
    | EstadoHistorialAlerta
    | null;

  imagen_url: string | null;

  created_at: Date;
  updated_at: Date;
}

export interface AlertaDetalle
  extends Alerta {
  categoria: string | null;
  comercio: string | null;
}

export interface CrearAlertaData {
  usuarioId: string;

  busqueda: string;

  categoriaId?: string | null;
  comercioId?: string | null;

  precioMax?: number | null;

  soloOfertas?: boolean;

  imagenUrl?: string | null;
}

/*
 * =====================================================
 * CREAR ALERTA
 * =====================================================
 */

export async function createAlerta(
  data: CrearAlertaData
): Promise<Alerta> {
  const result =
    await db.query(
      `
      INSERT INTO alertas (
        usuario_id,
        busqueda,
        categoria_id,
        comercio_id,
        precio_max,
        solo_ofertas,
        imagen_url,
        estado_historial
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        NULL
      )
      RETURNING *
      `,
      [
        data.usuarioId,
        data.busqueda,
        data.categoriaId ??
          null,
        data.comercioId ??
          null,
        data.precioMax ??
          null,
        data.soloOfertas ??
          false,
        data.imagenUrl ??
          null,
      ]
    );

  return result.rows[0];
}

/*
 * =====================================================
 * ALERTAS DEL USUARIO
 * =====================================================
 */

export async function findAlertasByUsuario(
  usuarioId: string
): Promise<
  AlertaDetalle[]
> {
  const result =
    await db.query(
      `
      SELECT
        a.id,
        a.usuario_id,
        a.busqueda,
        a.categoria_id,
        a.comercio_id,
        a.precio_max,
        a.solo_ofertas,
        a.activa,
        a.estado_historial,
        a.imagen_url,
        a.created_at,
        a.updated_at,

        cat.nombre AS categoria,
        c.nombre AS comercio

      FROM alertas a

      LEFT JOIN categorias cat
        ON a.categoria_id = cat.id

      LEFT JOIN comercios c
        ON a.comercio_id = c.id

      WHERE a.usuario_id = $1

      ORDER BY
        a.activa DESC,
        a.updated_at DESC,
        a.created_at DESC
      `,
      [
        usuarioId,
      ]
    );

  return result.rows;
}

/*
 * =====================================================
 * ALERTA POR ID
 * =====================================================
 */

export async function findAlertaById(
  alertaId: string,
  usuarioId: string
): Promise<
  AlertaDetalle | null
> {
  const result =
    await db.query(
      `
      SELECT
        a.id,
        a.usuario_id,
        a.busqueda,
        a.categoria_id,
        a.comercio_id,
        a.precio_max,
        a.solo_ofertas,
        a.activa,
        a.estado_historial,
        a.imagen_url,
        a.created_at,
        a.updated_at,

        cat.nombre AS categoria,
        c.nombre AS comercio

      FROM alertas a

      LEFT JOIN categorias cat
        ON a.categoria_id = cat.id

      LEFT JOIN comercios c
        ON a.comercio_id = c.id

      WHERE a.id = $1
        AND a.usuario_id = $2

      LIMIT 1
      `,
      [
        alertaId,
        usuarioId,
      ]
    );

  return (
    result.rows[0] ??
    null
  );
}

/*
 * =====================================================
 * ACTIVAR / PAUSAR ALERTA
 * =====================================================
 *
 * activa = true:
 * vuelve a Mis alertas activas
 * estado_historial = NULL
 *
 * activa = false:
 * pasa al Historial
 * estado_historial = PAUSADA
 */

export async function updateAlertaEstado(
  alertaId: string,
  usuarioId: string,
  activa: boolean
): Promise<
  Alerta | null
> {
  const result =
    await db.query(
      `
      UPDATE alertas

      SET
        activa = $3,

        estado_historial =
          CASE
            WHEN $3 = TRUE
              THEN NULL
            ELSE 'PAUSADA'
          END,

        updated_at = NOW()

      WHERE id = $1
        AND usuario_id = $2

      RETURNING *
      `,
      [
        alertaId,
        usuarioId,
        activa,
      ]
    );

  return (
    result.rows[0] ??
    null
  );
}

/*
 * =====================================================
 * CAMBIAR ESTADO DE HISTORIAL
 * =====================================================
 *
 * Esto nos servirá después para:
 *
 * COINCIDENCIA
 * SIN_COINCIDENCIAS
 *
 * No lo usamos automáticamente todavía.
 */

export async function updateAlertaEstadoHistorial(
  alertaId: string,
  usuarioId: string,
  estado:
    EstadoHistorialAlerta
): Promise<
  Alerta | null
> {
  const result =
    await db.query(
      `
      UPDATE alertas

      SET
        activa = FALSE,
        estado_historial = $3,
        updated_at = NOW()

      WHERE id = $1
        AND usuario_id = $2

      RETURNING *
      `,
      [
        alertaId,
        usuarioId,
        estado,
      ]
    );

  return (
    result.rows[0] ??
    null
  );
}

/*
 * =====================================================
 * ELIMINAR ALERTA
 * =====================================================
 *
 * Por ahora mantenemos exactamente
 * el comportamiento existente:
 * borrado físico.
 */

export async function deleteAlerta(
  alertaId: string,
  usuarioId: string
): Promise<boolean> {
  const result =
    await db.query(
      `
      DELETE FROM alertas

      WHERE id = $1
        AND usuario_id = $2
      `,
      [
        alertaId,
        usuarioId,
      ]
    );

  return (
    (result.rowCount ?? 0) >
    0
  );
}