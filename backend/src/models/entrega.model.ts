import { db } from "../config/database";

export interface Entrega {
  id: string;
  pedido_id: string;

  repartidor_nombre: string | null;
  repartidor_telefono: string | null;

  latitud_actual: string | null;
  longitud_actual: string | null;

  tiempo_estimado_min: number | null;

  created_at: Date;
  updated_at: Date;
}

export interface CreateEntregaData {
  pedido_id: string;

  repartidor_nombre?: string | null;
  repartidor_telefono?: string | null;

  latitud_actual?: number | null;
  longitud_actual?: number | null;

  tiempo_estimado_min?: number | null;
}

export async function findEntregaByPedido(
  pedidoId: string
): Promise<Entrega | null> {
  const result =
    await db.query<Entrega>(
      `
      SELECT
        id,
        pedido_id,
        repartidor_nombre,
        repartidor_telefono,
        latitud_actual,
        longitud_actual,
        tiempo_estimado_min,
        created_at,
        updated_at
      FROM entregas
      WHERE pedido_id = $1
      LIMIT 1
      `,
      [pedidoId]
    );

  return result.rows[0] ?? null;
}

export async function createEntrega(
  data: CreateEntregaData
): Promise<Entrega> {
  const result =
    await db.query<Entrega>(
      `
      INSERT INTO entregas (
        pedido_id,
        repartidor_nombre,
        repartidor_telefono,
        latitud_actual,
        longitud_actual,
        tiempo_estimado_min
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6
      )
      RETURNING
        id,
        pedido_id,
        repartidor_nombre,
        repartidor_telefono,
        latitud_actual,
        longitud_actual,
        tiempo_estimado_min,
        created_at,
        updated_at
      `,
      [
        data.pedido_id,
        data.repartidor_nombre ?? null,
        data.repartidor_telefono ?? null,
        data.latitud_actual ?? null,
        data.longitud_actual ?? null,
        data.tiempo_estimado_min ?? null,
      ]
    );

  return result.rows[0];
}

export async function updateEntregaTracking(
  pedidoId: string,
  latitud: number,
  longitud: number
): Promise<Entrega | null> {
  const result =
    await db.query<Entrega>(
      `
      UPDATE entregas
      SET
        latitud_actual = $2,
        longitud_actual = $3,
        updated_at = NOW()
      WHERE pedido_id = $1
      RETURNING
        id,
        pedido_id,
        repartidor_nombre,
        repartidor_telefono,
        latitud_actual,
        longitud_actual,
        tiempo_estimado_min,
        created_at,
        updated_at
      `,
      [
        pedidoId,
        latitud,
        longitud,
      ]
    );

  return result.rows[0] ?? null;
}

export async function asignarRepartidor(
  pedidoId: string,
  nombre: string,
  telefono: string | null,
  tiempoEstimadoMin: number | null
): Promise<Entrega | null> {
  const result =
    await db.query<Entrega>(
      `
      UPDATE entregas
      SET
        repartidor_nombre = $2,
        repartidor_telefono = $3,
        tiempo_estimado_min = $4,
        updated_at = NOW()
      WHERE pedido_id = $1
      RETURNING
        id,
        pedido_id,
        repartidor_nombre,
        repartidor_telefono,
        latitud_actual,
        longitud_actual,
        tiempo_estimado_min,
        created_at,
        updated_at
      `,
      [
        pedidoId,
        nombre,
        telefono,
        tiempoEstimadoMin,
      ]
    );

  return result.rows[0] ?? null;
}