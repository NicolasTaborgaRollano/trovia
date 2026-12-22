import {
  Platform,
} from "react-native";

import {
  api,
} from "@/services/api";

import {
  VisualSearchResponse,
} from "../types";

class VisualSearchService {
  /*
   * =====================================================
   * BUSCAR PRODUCTOS POR IMAGEN
   * =====================================================
   */

  async searchByImage(
    imageUri: string
  ): Promise<VisualSearchResponse> {
    const formData =
      new FormData();

    /*
     * ===================================================
     * WEB
     * ===================================================
     *
     * En web convertimos la URI
     * de la cámara en Blob.
     */

    if (
      Platform.OS === "web"
    ) {
      const imageResponse =
        await fetch(
          imageUri
        );

      if (
        !imageResponse.ok
      ) {
        throw new Error(
          "No se pudo leer la imagen capturada."
        );
      }

      const blob =
        await imageResponse.blob();

      const mimeType =
        blob.type ||
        "image/jpeg";

      const extension =
        this.getExtension(
          mimeType
        );

      formData.append(
        "image",
        blob,
        `trovia-scan.${extension}`
      );
    }

    /*
     * ===================================================
     * ANDROID / IOS
     * ===================================================
     *
     * React Native permite enviar
     * directamente:
     *
     * {
     *   uri,
     *   name,
     *   type
     * }
     */

    else {
      formData.append(
        "image",
        {
          uri:
            imageUri,

          name:
            "trovia-scan.jpg",

          type:
            "image/jpeg",
        } as any
      );
    }

    /*
     * ===================================================
     * BACKEND
     * ===================================================
     *
     * POST:
     *
     * /api/visual-search
     *
     * El ApiService ya agrega:
     *
     * https://...trycloudflare.com/api
     */

    const response =
      await api.postForm<
        VisualSearchResponse
      >(
        "/visual-search",
        formData
      );

    if (
      !response.success
    ) {
      throw new Error(
        response.message ||
        "No se pudo realizar la búsqueda visual."
      );
    }

    return response;
  }

  /*
   * =====================================================
   * EXTENSIÓN SEGÚN MIME
   * =====================================================
   */

  private getExtension(
    mimeType: string
  ) {
    switch (
      mimeType.toLowerCase()
    ) {
      case "image/png":
        return "png";

      case "image/webp":
        return "webp";

      case "image/jpeg":
      case "image/jpg":
      default:
        return "jpg";
    }
  }
}

export const visualSearchService =
  new VisualSearchService();