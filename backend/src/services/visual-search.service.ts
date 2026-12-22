import {
  findProductoById,
  Producto,
} from "../models/producto.model";

const OPEN_CLIP_URL =
  process.env.OPEN_CLIP_URL ||
  "http://127.0.0.1:8000";

/*
 * =======================================================
 * RESPUESTA OPENCLIP
 * =======================================================
 */

interface OpenClipResultado {
  producto_id: string;

  nombre: string;

  archivo: string;

  similaridad: number;

  porcentaje: number;

  posicion: number;
}

interface OpenClipResponse {
  success: boolean;

  imagen: string;

  total: number;

  resultados: OpenClipResultado[];
}

/*
 * =======================================================
 * PRODUCTO SIMILAR
 * =======================================================
 */

export interface ProductoSimilar
  extends Producto {
  similaridad: number;

  porcentaje: number;

  posicion: number;
}

/*
 * =======================================================
 * SERVICE
 * =======================================================
 */

export class VisualSearchService {
  /*
   * =====================================================
   * OPENCLIP
   * =====================================================
   */

  private async searchOpenClip(
    image: Express.Multer.File
  ): Promise<OpenClipResponse> {
    const formData =
      new FormData();

    const bytes =
      new Uint8Array(
        image.buffer
      );

    const blob =
      new Blob(
        [bytes],
        {
          type:
            image.mimetype,
        }
      );

    formData.append(
      "file",
      blob,
      image.originalname
    );

    /*
     * Podemos pedir hasta 50.
     *
     * Actualmente tienes 17 productos,
     * así que devolverá los 17.
     */

    const url =
      `${OPEN_CLIP_URL}/search?limit=50`;

    console.log(
      "🤖 Enviando imagen a OpenCLIP:",
      url
    );

    const response =
      await fetch(
        url,
        {
          method:
            "POST",

          body:
            formData,
        }
      );

    if (
      !response.ok
    ) {
      const errorText =
        await response.text();

      console.error(
        "❌ Error OpenCLIP:",
        response.status,
        errorText
      );

      throw new Error(
        `OpenCLIP respondió con HTTP ${response.status}`
      );
    }

    const data =
      (
        await response.json()
      ) as OpenClipResponse;

    if (
      !data.success
    ) {
      throw new Error(
        "OpenCLIP no pudo realizar la búsqueda."
      );
    }

    return data;
  }

  /*
   * =====================================================
   * PRODUCTOS POSTGRESQL
   * =====================================================
   */

  private async getProductos(
    resultados:
      OpenClipResultado[]
  ): Promise<
    ProductoSimilar[]
  > {
    const productos:
      ProductoSimilar[] =
      [];

    /*
     * Recorremos los resultados
     * EN EL MISMO ORDEN
     * que devolvió OpenCLIP.
     */

    for (
      const resultado
      of resultados
    ) {
      try {
        const producto =
          await findProductoById(
            resultado.producto_id
          );

        /*
         * Puede ocurrir que el producto
         * haya sido eliminado/desactivado
         * después de sincronizar OpenCLIP.
         */

        if (
          !producto
        ) {
          console.log(
            "⚠️ Producto OpenCLIP no encontrado en PostgreSQL:",
            resultado.producto_id
          );

          continue;
        }

        productos.push({
          ...producto,

          similaridad:
            resultado.similaridad,

          porcentaje:
            resultado.porcentaje,

          posicion:
            resultado.posicion,
        });
      } catch (
        error
      ) {
        console.error(
          "❌ Error recuperando producto:",
          resultado.producto_id,
          error
        );
      }
    }

    return productos;
  }

  /*
   * =====================================================
   * BÚSQUEDA VISUAL
   * =====================================================
   */

  async search(
    image: Express.Multer.File
  ) {
    /*
     * 1. IA
     */

    const aiResult =
      await this.searchOpenClip(
        image
      );

    console.log(
      "🔎 Resultados OpenCLIP:",
      aiResult.total
    );

    /*
     * 2. POSTGRESQL
     */

    const productos =
      await this.getProductos(
        aiResult.resultados
      );

    console.log(
      "🛍️ Productos encontrados:",
      productos.length
    );

    /*
     * 3. RESPUESTA
     */

    return {
      imagen:
        aiResult.imagen,

      total_openclip:
        aiResult.total,

      total_productos:
        productos.length,

      productos,
    };
  }
}

export const visualSearchService =
  new VisualSearchService();