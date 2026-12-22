import {
  clearCarrito,
  deleteCarritoItem,
  findCarritoByUsuario,
  mutateCarritoItem,
  CarritoItem,
  CarritoProducto,
} from "../models/carrito.model";

import { isInventoryControlEnabled } from "../config/inventory";

export async function getCarrito(
  usuarioId: string
): Promise<CarritoProducto[]> {
  return findCarritoByUsuario(usuarioId);
}

export async function agregarAlCarrito(
  usuarioId: string,
  varianteId: string,
  cantidad: number = 1
): Promise<CarritoItem> {
  if (
    !Number.isSafeInteger(cantidad) ||
    cantidad <= 0
  ) {
    throw new Error(
      "La cantidad debe ser un número entero mayor a 0."
    );
  }

  return mutateCarritoItem(
    usuarioId,
    varianteId,
    cantidad,
    "increment",
    isInventoryControlEnabled()
  );
}

export async function cambiarCantidadCarrito(
  usuarioId: string,
  varianteId: string,
  cantidad: number
): Promise<CarritoItem> {
  if (
    !Number.isSafeInteger(cantidad) ||
    cantidad <= 0
  ) {
    throw new Error(
      "La cantidad debe ser un número entero mayor a 0."
    );
  }

  return mutateCarritoItem(
    usuarioId,
    varianteId,
    cantidad,
    "set",
    isInventoryControlEnabled()
  );
}

export async function quitarDelCarrito(
  usuarioId: string,
  varianteId: string
): Promise<boolean> {
  return deleteCarritoItem(
    usuarioId,
    varianteId
  );
}

export async function vaciarCarrito(
  usuarioId: string
): Promise<number> {
  return clearCarrito(usuarioId);
}