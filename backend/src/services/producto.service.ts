import {
  findAllProductos,
  findProductoById,
  findProductosByCategoria,
  findProductosByComercio,
  findProductosBySearch,
  findProductosConFiltros,
  Producto,
  ProductoDetalle,
  ProductoFilters,
} from "../models/producto.model";

export async function getProductos(): Promise<
  Producto[]
> {
  return findAllProductos();
}

export async function getProductoById(
  id: string
): Promise<ProductoDetalle> {
  const producto = await findProductoById(id);

  if (!producto) {
    throw new Error("Producto no encontrado.");
  }

  return producto;
}

export async function getProductosByCategoria(
  categoria: string
): Promise<Producto[]> {
  return findProductosByCategoria(categoria);
}

export async function getProductosByComercio(
  comercioId: string
): Promise<Producto[]> {
  return findProductosByComercio(comercioId);
}

export async function getProductosBySearch(
  search: string
): Promise<Producto[]> {
  return findProductosBySearch(search);
}

export async function getProductosConFiltros(
  filters: ProductoFilters
): Promise<Producto[]> {
  return findProductosConFiltros(filters);
}
