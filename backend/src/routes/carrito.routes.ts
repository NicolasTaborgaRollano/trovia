import { Router } from "express";

import {
  agregarAlCarrito,
  cambiarCantidadCarrito,
  getCarrito,
  quitarDelCarrito,
  vaciarCarrito,
} from "../services/carrito.service";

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

      const carrito = await getCarrito(req.userId);

      return res.status(200).json({
        success: true,
        carrito,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al obtener el carrito.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

router.post(
  "/:varianteId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const varianteId = getParamString(
        req.params.varianteId
      );

      if (!varianteId) {
        return res.status(400).json({
          success: false,
          message: "Variante inválida.",
        });
      }

      const body =
        req.body === undefined
          ? {}
          : req.body;

      if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        Object.keys(body).some(
          (field) => field !== "cantidad"
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "La solicitud contiene datos inválidos.",
        });
      }

      const cantidadRaw =
        (body as Record<string, unknown>).cantidad;

      const cantidad =
        cantidadRaw === undefined
          ? 1
          : cantidadRaw;

      if (
        typeof cantidad !== "number" ||
        !Number.isSafeInteger(cantidad) ||
        cantidad <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "La cantidad debe ser un número entero mayor a 0.",
        });
      }

      const item = await agregarAlCarrito(
        req.userId,
        varianteId,
        cantidad
      );

      return res.status(201).json({
        success: true,
        message: "Variante agregada al carrito.",
        item,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al agregar variante al carrito.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.put(
  "/:varianteId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const varianteId = getParamString(
        req.params.varianteId
      );

      if (!varianteId) {
        return res.status(400).json({
          success: false,
          message: "Variante inválida.",
        });
      }

      const body = req.body;

      if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body) ||
        Object.keys(body).length !== 1 ||
        !Object.prototype.hasOwnProperty.call(
          body,
          "cantidad"
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "La solicitud contiene datos inválidos.",
        });
      }

      const cantidad = body.cantidad;

      if (
        typeof cantidad !== "number" ||
        !Number.isSafeInteger(cantidad) ||
        cantidad <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "La cantidad debe ser un número entero mayor a 0.",
        });
      }

      const item = await cambiarCantidadCarrito(
        req.userId,
        varianteId,
        cantidad
      );

      return res.status(200).json({
        success: true,
        message: "Cantidad actualizada correctamente.",
        item,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al actualizar cantidad.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.delete(
  "/:varianteId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const varianteId = getParamString(
        req.params.varianteId
      );

      if (!varianteId) {
        return res.status(400).json({
          success: false,
          message: "Variante inválida.",
        });
      }

      const eliminado = await quitarDelCarrito(
        req.userId,
        varianteId
      );

      return res.status(200).json({
        success: true,
        message: eliminado
          ? "Variante eliminada del carrito."
          : "La variante no estaba en el carrito.",
        eliminado,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al eliminar variante.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

router.delete(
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

      const eliminados = await vaciarCarrito(
        req.userId
      );

      return res.status(200).json({
        success: true,
        message: "Carrito vaciado correctamente.",
        eliminados,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al vaciar el carrito.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

export default router;