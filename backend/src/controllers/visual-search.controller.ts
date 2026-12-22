import {
  Request,
  Response,
} from "express";

import {
  visualSearchService,
} from "../services/visual-search.service";

export async function visualSearch(
  req: Request,
  res: Response
) {
  try {
    /*
     * ===================================================
     * VALIDAR IMAGEN
     * ===================================================
     */

    if (
      !req.file
    ) {
      res
        .status(400)
        .json({
          success:
            false,

          message:
            "No se recibió ninguna imagen.",
        });

      return;
    }

    /*
     * ===================================================
     * VALIDAR TIPO
     * ===================================================
     */

    if (
      !req.file.mimetype.startsWith(
        "image/"
      )
    ) {
      res
        .status(400)
        .json({
          success:
            false,

          message:
            "El archivo debe ser una imagen.",
        });

      return;
    }

    console.log(
      "📷 Imagen recibida:",
      req.file.originalname
    );

    console.log(
      "📦 Tamaño:",
      req.file.size
    );

    /*
     * ===================================================
     * BÚSQUEDA VISUAL
     * ===================================================
     */

    const result =
      await visualSearchService.search(
        req.file
      );

    /*
     * ===================================================
     * RESPUESTA
     * ===================================================
     */

    res
      .status(200)
      .json({
        success:
          true,

        ...result,
      });
  } catch (
    error
  ) {
    console.error(
      "❌ Error en búsqueda visual:",
      error
    );

    const message =
      error instanceof Error
        ? error.message
        : "Error desconocido.";

    res
      .status(500)
      .json({
        success:
          false,

        message:
          "No se pudo realizar la búsqueda visual.",

        error:
          message,
      });
  }
}