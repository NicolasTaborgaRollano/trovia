import { Router } from "express";

import {
  getComercios,
  getComercioById,
  getComerciosByCategoria,
} from "../services/comercio.service";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const categoria =
      typeof req.query.categoria === "string"
        ? req.query.categoria.trim()
        : null;

    const comercios = categoria
      ? await getComerciosByCategoria(categoria)
      : await getComercios();

    return res.status(200).json({
      success: true,
      comercios,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error al obtener los comercios.";

    return res.status(500).json({
      success: false,
      message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const comercio = await getComercioById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      comercio,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error al obtener el comercio.";

    return res.status(404).json({
      success: false,
      message,
    });
  }
});

export default router;