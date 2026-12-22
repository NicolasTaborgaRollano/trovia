import { carritoService } from "@/features/home/services/carrito.services";
import { productoService } from "@/features/home/services/producto.services";

export type CatalogCartResult =
  | { status: "added" }
  | { status: "select_variant" }
  | { status: "unavailable"; message: string }
  | { status: "error" }
  | { status: "busy" };

const productsBeingAdded = new Set<string>();

/** Adds the sole active variant, or returns a status for the caller to handle. */
export async function addCatalogProductToCart(
  productoId: string
): Promise<CatalogCartResult> {
  if (productsBeingAdded.has(productoId)) {
    return { status: "busy" };
  }

  productsBeingAdded.add(productoId);
  try {
    const response = await productoService.getProductoById(productoId);
    if (!response.success || !response.producto) {
      return { status: "error" };
    }

    const producto = response.producto;
    const variantesActivas = (producto.variantes ?? []).filter(
      (variante) => variante.activo
    );

    if (variantesActivas.length > 1) {
      return { status: "select_variant" };
    }
    if (variantesActivas.length === 0) {
      return {
        status: "unavailable",
        message: "Este producto no tiene variantes disponibles.",
      };
    }

    const variante = variantesActivas[0];
    if (producto.inventario_controlado && variante.stock <= 0) {
      return {
        status: "unavailable",
        message: "Esta variante está agotada.",
      };
    }

    const cartResponse = await carritoService.agregarProducto(variante.id, 1);
    if (!cartResponse.success) {
      return { status: "unavailable", message: cartResponse.message };
    }
    return { status: "added" };
  } catch {
    return { status: "error" };
  } finally {
    productsBeingAdded.delete(productoId);
  }
}
