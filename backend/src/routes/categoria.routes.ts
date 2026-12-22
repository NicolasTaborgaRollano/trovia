import { Router } from "express";

import {
  getCategorias,
  getCategoriaById,
  getCategoriasByAudiencia,
} from "../services/categoria.service";

const router = Router();

/*
 * =====================================================
 * TODAS LAS CATEGORÍAS
 * =====================================================
 */

router.get("/", async (_req, res) => {
  try {
    const result =
      await getCategorias();

    return res
      .status(200)
      .json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error al obtener las categorías.";

    return res
      .status(500)
      .json({
        success: false,
        message,
      });
  }
});

/*
 * =====================================================
 * CATEGORÍAS POR AUDIENCIA
 * =====================================================
 */

router.get(
  "/audiencia/:audiencia",
  async (req, res) => {
    try {
      const audiencia =
        req.params.audiencia;

      console.log(
        "========================================"
      );

      console.log(
        "🚨 RUTA categoria.routes.ts EJECUTADA"
      );

      console.log(
        "🔎 AUDIENCIA:",
        JSON.stringify(audiencia)
      );

      console.log(
        "🔎 LONGITUD:",
        audiencia.length
      );

      console.log(
        "🔎 CÓDIGOS:",
        [...audiencia].map(
          (char) => char.charCodeAt(0)
        )
      );

      const result =
        await getCategoriasByAudiencia(
          audiencia
        );

      console.log(
        "🔎 CATEGORÍAS DEVUELTAS:",
        result.categorias.length
      );

      console.log(
        "========================================"
      );

      return res
        .status(200)
        .json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al obtener las categorías por audiencia.";

      console.error(
        "❌ ERROR EN CATEGORÍAS POR AUDIENCIA:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message,
        });
    }
  }
);

/*
 * =====================================================
 * CATEGORÍA POR ID
 * =====================================================
 */

router.get("/:id", async (req, res) => {
  try {
    const result =
      await getCategoriaById(
        req.params.id
      );

    if (!result.success) {
      return res
        .status(404)
        .json(result);
    }

    return res
      .status(200)
      .json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error al obtener la categoría.";

    return res
      .status(500)
      .json({
        success: false,
        message,
      });
  }
});

export default router;