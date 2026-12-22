import {
  findAllComercios,
  findComercioById,
  findComerciosByCategoria,
  Comercio,
} from "../models/comercio.model";

export async function getComercios(): Promise<Comercio[]> {
  return findAllComercios();
}

export async function getComerciosByCategoria(
  categoria: string
): Promise<Comercio[]> {
  return findComerciosByCategoria(categoria);
}

export async function getComercioById(
  id: string
): Promise<Comercio> {
  const comercio = await findComercioById(id);

  if (!comercio) {
    throw new Error("Comercio no encontrado.");
  }

  return comercio;
}