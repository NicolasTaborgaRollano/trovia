import { Router } from "express";

import {
  getProductoById,
  getProductosConFiltros,
} from "../services/producto.service";

const router = Router();

function getQueryString(
  value: unknown
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();

  return trimmed || undefined;
}

function getQueryNumber(
  value: unknown
): number | undefined {
  const stringValue = getQueryString(value);

  if (!stringValue) {
    return undefined;
  }

  const numberValue = Number(stringValue);

  if (
    !Number.isFinite(numberValue) ||
    numberValue < 0
  ) {
    return undefined;
  }

  return numberValue;
}

function getQueryOrden(
  value: unknown
):
  | "relevancia"
  | "precio_asc"
  | "precio_desc"
  | undefined {
  if (
    value === "relevancia" ||
    value === "precio_asc" ||
    value === "precio_desc"
  ) {
    return value;
  }

  return undefined;
}

router.get("/", async (req, res) => {
  try {
    const search = getQueryString(
      req.query.search
    );

    const categoria = getQueryString(
      req.query.categoria
    );

    const comercioId = getQueryString(
      req.query.comercio_id
    );

    const precioMin = getQueryNumber(
      req.query.precio_min
    );

    const precioMax = getQueryNumber(
      req.query.precio_max
    );

    const soloOfertas =
      req.query.ofertas === "true";

    const orden =
      getQueryOrden(req.query.orden) ??
      (search ? "relevancia" : undefined);

    const productos =
      await getProductosConFiltros({
        search,
        categoria,
        comercioId,
        precioMin,
        precioMax,
        soloOfertas,
        orden,
      });

    return res.status(200).json({
      success: true,
      productos,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error al obtener los productos.";

    return res.status(500).json({
      success: false,
      message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const producto = await getProductoById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      producto,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error al obtener el producto.";

    return res.status(404).json({
      success: false,
      message,
    });
  }
});

export default router;