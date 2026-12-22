
import { db } from "../config/database";
import { Notificacion } from "../models/notificacion.model";

/**
 * Crea una notificación por cada estado real de pedido
 * que todavía no tenga una notificación registrada.
 */
export const sincronizarNotificacionesPedidos = async (
  usuarioId: string
): Promise<void> => {
  await db.query(
    `
      INSERT INTO notificaciones (
        usuario_id,
        pedido_id,
        estado_pedido,
        tipo,
        titulo,
        descripcion,
        leida,
        created_at
      )
      SELECT
        p.usuario_id,
        p.id,
        p.estado,
        'pedido',
        CASE UPPER(p.estado)
          WHEN 'PENDIENTE' THEN 'Tu pedido fue recibido'
          WHEN 'CONFIRMADO' THEN 'Tu pedido fue confirmado'
          WHEN 'EN_PREPARACION' THEN 'Tu pedido está en preparación'
          WHEN 'EN_CAMINO' THEN 'Tu pedido está en camino'
          WHEN 'ENTREGADO' THEN 'Pedido entregado'
          WHEN 'CANCELADO' THEN 'Pedido cancelado'
          ELSE 'Estado de tu pedido actualizado'
        END,
        CASE UPPER(p.estado)
          WHEN 'PENDIENTE' THEN 'Tu pedido está pendiente de confirmación.'
          WHEN 'CONFIRMADO' THEN 'Tu pedido ha sido confirmado.'
          WHEN 'EN_PREPARACION' THEN 'Estamos preparando tu pedido.'
          WHEN 'EN_CAMINO' THEN 'Tu pedido está en camino a tu dirección.'
          WHEN 'ENTREGADO' THEN 'Tu pedido fue entregado correctamente.'
          WHEN 'CANCELADO' THEN 'Tu pedido fue cancelado.'
          ELSE 'El estado de tu pedido es: ' || p.estado || '.'
        END,
        FALSE,
        COALESCE(p.updated_at, p.created_at, NOW())
      FROM pedidos p
      WHERE p.usuario_id = $1
        AND p.estado IS NOT NULL
      ON CONFLICT (usuario_id, pedido_id, estado_pedido)
      DO NOTHING
    `,
    [usuarioId]
  );
};

/**
 * Obtiene las notificaciones del usuario autenticado.
 */
export const obtenerNotificaciones = async (
  usuarioId: string
): Promise<Notificacion[]> => {
  await sincronizarNotificacionesPedidos(usuarioId);

  const resultado = await db.query<Notificacion>(
    `
      SELECT
        id,
        usuario_id,
        pedido_id,
        estado_pedido,
        tipo,
        titulo,
        descripcion,
        leida,
        created_at
      FROM notificaciones
      WHERE usuario_id = $1
      ORDER BY created_at DESC
    `,
    [usuarioId]
  );

  return resultado.rows;
};

/**
 * Marca una notificación como leída.
 * Solo permite modificar notificaciones del usuario autenticado.
 */
export const marcarNotificacionLeida = async (
  usuarioId: string,
  notificacionId: string
): Promise<boolean> => {
  const resultado = await db.query(
    `
      UPDATE notificaciones
      SET leida = TRUE
      WHERE id = $1
        AND usuario_id = $2
      RETURNING id
    `,
    [notificacionId, usuarioId]
  );

  return resultado.rowCount !== null && resultado.rowCount > 0;
};

/**
 * Marca todas las notificaciones del usuario como leídas.
 */
export const marcarTodasNotificacionesLeidas = async (
  usuarioId: string
): Promise<void> => {
  await db.query(
    `
      UPDATE notificaciones
      SET leida = TRUE
      WHERE usuario_id = $1
        AND leida = FALSE
    `,
    [usuarioId]
  );
};
