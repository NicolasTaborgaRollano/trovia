import {
  Response,
  Router,
} from "express";

import {
  authenticateToken,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";

import {
  crearMetodoPago,
  eliminarMetodoPago,
  getMetodoPagoById,
  getMetodosPago,
  marcarMetodoPagoPrincipal,
} from "../services/metodo-pago.service";

const router = Router();

/*
 * GET /api/metodos-pago
 *
 * Lista todos los métodos de pago
 * activos del usuario autenticado.
 */
router.get(
  "/",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res: Response
  ) => {
    try {
      const usuarioId =
        req.userId;

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const metodosPago =
        await getMetodosPago(
          usuarioId
        );

      return res.json({
        success: true,
        metodosPago,
      });
    } catch (error) {
      console.error(
        "Error obteniendo métodos de pago:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Error al obtener los métodos de pago.",
      });
    }
  }
);

/*
 * GET /api/metodos-pago/:metodoPagoId
 *
 * Obtiene un método de pago
 * perteneciente al usuario autenticado.
 */
router.get(
  "/:metodoPagoId",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res: Response
  ) => {
    try {
      const usuarioId =
        req.userId;

      const metodoPagoId =
        req.params
          .metodoPagoId as string;

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const metodoPago =
        await getMetodoPagoById(
          metodoPagoId,
          usuarioId
        );

      if (!metodoPago) {
        return res.status(404).json({
          success: false,
          message:
            "Método de pago no encontrado.",
        });
      }

      return res.json({
        success: true,
        metodoPago,
      });
    } catch (error) {
      console.error(
        "Error obteniendo método de pago:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Error al obtener el método de pago.",
      });
    }
  }
);

/*
 * POST /api/metodos-pago
 *
 * Crea un método de pago.
 *
 * IMPORTANTE:
 *
 * Nunca se deben recibir ni guardar:
 *
 * - número completo de tarjeta
 * - CVV
 *
 * Solo guardamos metadatos seguros
 * y el token/ID que eventualmente
 * entregue una pasarela de pago.
 */
router.post(
  "/",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res: Response
  ) => {
    try {
      const usuarioId =
        req.userId;

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const metodoPago =
        await crearMetodoPago(
          usuarioId,
          req.body
        );

      return res.status(201).json({
        success: true,
        message:
          "Método de pago guardado correctamente.",
        metodoPago,
      });
    } catch (error) {
      console.error(
        "Error creando método de pago:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Error al guardar el método de pago.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * PUT /api/metodos-pago/:metodoPagoId/principal
 *
 * Marca un método de pago
 * como principal.
 */
router.put(
  "/:metodoPagoId/principal",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res: Response
  ) => {
    try {
      const usuarioId =
        req.userId;

      const metodoPagoId =
        req.params
          .metodoPagoId as string;

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const metodoPago =
        await marcarMetodoPagoPrincipal(
          metodoPagoId,
          usuarioId
        );

      return res.json({
        success: true,
        message:
          "Método de pago principal actualizado.",
        metodoPago,
      });
    } catch (error) {
      console.error(
        "Error actualizando método principal:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Error al actualizar el método de pago.";

      const status =
        message ===
        "Método de pago no encontrado."
          ? 404
          : 400;

      return res.status(status).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * DELETE /api/metodos-pago/:metodoPagoId
 *
 * Desactiva un método de pago.
 *
 * La eliminación es lógica:
 * activo = FALSE
 */
router.delete(
  "/:metodoPagoId",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res: Response
  ) => {
    try {
      const usuarioId =
        req.userId;

      const metodoPagoId =
        req.params
          .metodoPagoId as string;

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const metodoPago =
        await eliminarMetodoPago(
          metodoPagoId,
          usuarioId
        );

      return res.json({
        success: true,
        message:
          "Método de pago eliminado correctamente.",
        metodoPago,
      });
    } catch (error) {
      console.error(
        "Error eliminando método de pago:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Error al eliminar el método de pago.";

      const status =
        message ===
        "Método de pago no encontrado."
          ? 404
          : 400;

      return res.status(status).json({
        success: false,
        message,
      });
    }
  }
);

export default router;