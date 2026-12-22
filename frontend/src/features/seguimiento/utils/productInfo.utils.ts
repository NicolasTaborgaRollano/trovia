import type {
  PedidoDetalle,
} from "@/features/home/services/pedido.services";

import type {
  ProductInfoItem,
} from "@/features/seguimiento/components/ProductInfo";

export function createProductInfoItems(
  detalles: PedidoDetalle[]
): ProductInfoItem[] {
  return detalles.map(
    (detalle) => ({
      id:
        detalle.id,

      nombre:
        detalle.producto ??
        "Producto",

      cantidad:
        Number(
          detalle.cantidad
        ),

      /*
       * PRODUCTO
       */

      imagenUrl:
        detalle.imagen_url ??
        null,

      /*
       * TIENDA
       */

      comercio:
        detalle.comercio ??
        null,

      comercioImagenUrl:
        detalle.comercio_imagen_url ??
        null,

      /*
       * PRECIO
       */

      precioUnitario:
        detalle.precio_unitario !==
          null &&
        detalle.precio_unitario !==
          undefined
          ? Number(
              detalle.precio_unitario
            )
          : null,
    })
  );
}