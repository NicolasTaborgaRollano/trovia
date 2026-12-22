import {
  Response,
  Router,
} from "express";

import {
  AuthenticatedRequest,
  authenticateToken,
} from "../middleware/auth.middleware";

import {
  getEntregaByPedido,
} from "../services/entrega.service";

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

/*
 * Todas las rutas de seguimiento
 * requieren autenticación.
 */
router.use(authenticateToken);

/*
 * GET /api/entregas/pedido/:pedidoId
 *
 * Devuelve el seguimiento de un pedido
 * que pertenece al usuario autenticado.
 */
router.get(
  "/pedido/:pedidoId",
  async (
    req: AuthenticatedRequest,
    res: Response
  ) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const pedidoId =
        getParamString(
          req.params.pedidoId
        );

      if (!pedidoId) {
        return res.status(400).json({
          success: false,
          message:
            "ID de pedido inválido.",
        });
      }

      const entrega =
        await getEntregaByPedido(
          pedidoId,
          req.userId
        );

      return res.json({
        success: true,
        entrega,
      });
    } catch (error) {
      console.error(
        "Error obteniendo seguimiento:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo obtener el seguimiento.";

      if (
        message ===
        "Pedido no encontrado."
      ) {
        return res.status(404).json({
          success: false,
          message,
        });
      }

      if (
        message ===
        "Seguimiento no disponible."
      ) {
        return res.status(404).json({
          success: false,
          message,
        });
      }

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

export default router;