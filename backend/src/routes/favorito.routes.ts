import { Router } from "express";

import {
  agregarFavorito,
  quitarFavorito,
  getFavoritos,
  getEstadoFavorito,
} from "../services/favorito.service";

import {
  authenticateToken,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";

const router = Router();

function getParamString(
  value: string | string[] | undefined
): string | null {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

/**
 * GET /api/favoritos
 *
 * Devuelve todos los productos favoritos
 * del usuario autenticado.
 */
router.get(
  "/",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const favoritos = await getFavoritos(
        req.userId
      );

      return res.status(200).json({
        success: true,
        favoritos,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al obtener favoritos.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

/**
 * GET /api/favoritos/:productoId/estado
 *
 * Comprueba si un producto está guardado
 * como favorito por el usuario autenticado.
 */
router.get(
  "/:productoId/estado",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const productoId = getParamString(
        req.params.productoId
      );

      if (!productoId) {
        return res.status(400).json({
          success: false,
          message: "Producto inválido.",
        });
      }

      const favorito =
        await getEstadoFavorito(
          req.userId,
          productoId
        );

      return res.status(200).json({
        success: true,
        favorito,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al comprobar favorito.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

/**
 * POST /api/favoritos/:productoId
 *
 * Agrega un producto a favoritos.
 */
router.post(
  "/:productoId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const productoId = getParamString(
        req.params.productoId
      );

      if (!productoId) {
        return res.status(400).json({
          success: false,
          message: "Producto inválido.",
        });
      }

      const favorito =
        await agregarFavorito(
          req.userId,
          productoId
        );

      return res.status(201).json({
        success: true,
        message:
          "Producto agregado a favoritos.",
        favorito,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al agregar favorito.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

/**
 * DELETE /api/favoritos/:productoId
 *
 * Elimina un producto de favoritos.
 */
router.delete(
  "/:productoId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const productoId = getParamString(
        req.params.productoId
      );

      if (!productoId) {
        return res.status(400).json({
          success: false,
          message: "Producto inválido.",
        });
      }

      const eliminado =
        await quitarFavorito(
          req.userId,
          productoId
        );

      return res.status(200).json({
        success: true,
        message: eliminado
          ? "Producto eliminado de favoritos."
          : "El producto no estaba en favoritos.",
        eliminado,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al eliminar favorito.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

export default router;