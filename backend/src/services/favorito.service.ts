import {
  createFavorito,
  deleteFavorito,
  findFavoritosByUsuario,
  findFavorito,
  isProductoFavorito,
  Favorito,
  FavoritoProducto,
} from "../models/favorito.model";

export async function agregarFavorito(
  usuarioId: string,
  productoId: string
): Promise<Favorito> {
  const existente = await findFavorito(
    usuarioId,
    productoId
  );

  if (existente) {
    return existente;
  }

  const favorito = await createFavorito(
    usuarioId,
    productoId
  );

  if (!favorito) {
    throw new Error(
      "No se pudo agregar el producto a favoritos."
    );
  }

  return favorito;
}

export async function quitarFavorito(
  usuarioId: string,
  productoId: string
): Promise<boolean> {
  return deleteFavorito(
    usuarioId,
    productoId
  );
}

export async function getFavoritos(
  usuarioId: string
): Promise<FavoritoProducto[]> {
  return findFavoritosByUsuario(
    usuarioId
  );
}

export async function getEstadoFavorito(
  usuarioId: string,
  productoId: string
): Promise<boolean> {
  return isProductoFavorito(
    usuarioId,
    productoId
  );
}