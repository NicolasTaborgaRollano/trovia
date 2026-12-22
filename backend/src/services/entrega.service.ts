import {
  Entrega,
  asignarRepartidor,
  createEntrega,
  findEntregaByPedido,
  updateEntregaTracking,
} from "../models/entrega.model";

import {
  findPedidoById,
} from "../models/pedido.model";

export async function getEntregaByPedido(
  pedidoId: string,
  usuarioId: string
): Promise<Entrega> {
  const pedido =
    await findPedidoById(
      pedidoId,
      usuarioId
    );

  if (!pedido) {
    throw new Error(
      "Pedido no encontrado."
    );
  }

  const entrega =
    await findEntregaByPedido(
      pedidoId
    );

  if (!entrega) {
    throw new Error(
      "Seguimiento no disponible."
    );
  }

  return entrega;
}

export async function crearEntregaParaPedido(
  pedidoId: string,
  usuarioId: string
): Promise<Entrega> {
  const pedido =
    await findPedidoById(
      pedidoId,
      usuarioId
    );

  if (!pedido) {
    throw new Error(
      "Pedido no encontrado."
    );
  }

  const existente =
    await findEntregaByPedido(
      pedidoId
    );

  if (existente) {
    return existente;
  }

  return createEntrega({
    pedido_id:
      pedidoId,
  });
}

export async function actualizarUbicacionEntrega(
  pedidoId: string,
  usuarioId: string,
  latitud: number,
  longitud: number
): Promise<Entrega> {
  const pedido =
    await findPedidoById(
      pedidoId,
      usuarioId
    );

  if (!pedido) {
    throw new Error(
      "Pedido no encontrado."
    );
  }

  if (
    latitud < -90 ||
    latitud > 90
  ) {
    throw new Error(
      "Latitud inválida."
    );
  }

  if (
    longitud < -180 ||
    longitud > 180
  ) {
    throw new Error(
      "Longitud inválida."
    );
  }

  const entrega =
    await updateEntregaTracking(
      pedidoId,
      latitud,
      longitud
    );

  if (!entrega) {
    throw new Error(
      "Seguimiento no disponible."
    );
  }

  return entrega;
}

export async function asignarRepartidorEntrega(
  pedidoId: string,
  usuarioId: string,
  nombre: string,
  telefono?: string | null,
  tiempoEstimadoMin?: number | null
): Promise<Entrega> {
  const pedido =
    await findPedidoById(
      pedidoId,
      usuarioId
    );

  if (!pedido) {
    throw new Error(
      "Pedido no encontrado."
    );
  }

  const nombreLimpio =
    nombre.trim();

  if (!nombreLimpio) {
    throw new Error(
      "El nombre del repartidor es obligatorio."
    );
  }

  if (
    tiempoEstimadoMin !== undefined &&
    tiempoEstimadoMin !== null &&
    tiempoEstimadoMin < 0
  ) {
    throw new Error(
      "El tiempo estimado no puede ser negativo."
    );
  }

  const entrega =
    await asignarRepartidor(
      pedidoId,
      nombreLimpio,
      telefono?.trim() || null,
      tiempoEstimadoMin ?? null
    );

  if (!entrega) {
    throw new Error(
      "Seguimiento no disponible."
    );
  }

  return entrega;
}