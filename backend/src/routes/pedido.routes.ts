import {
  Response,
  Router,
} from "express";

import {
  AuthenticatedRequest,
  authenticateToken,
} from "../middleware/auth.middleware";
import { InventoryAvailabilityError } from "../config/inventory";

import {
  cancelarPedido,
  crearPedido,
  getPedido,
  getPedidos,
} from "../services/pedido.service";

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
 * Todas las rutas de pedidos requieren
 * que el usuario esté autenticado.
 */
router.use(authenticateToken);

/*
 * GET /api/pedidos
 *
 * Devuelve todos los pedidos
 * del usuario autenticado.
 */
router.get(
  "/",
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

      const pedidos =
        await getPedidos(
          req.userId
        );

      return res.json({
        success: true,
        pedidos,
      });
    } catch (error) {
      console.error(
        "Error obteniendo pedidos:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "No se pudieron obtener los pedidos.",
      });
    }
  }
);

/*
 * POST /api/pedidos
 *
 * Convierte el carrito actual del usuario
 * en un pedido con pago en efectivo contra entrega.
 */
router.post(
  "/",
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

      const body = req.body;

      if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
      ) {
        return res.status(400).json({
          success: false,
          message: "El cuerpo de la solicitud no es válido.",
        });
      }

      const allowedFields = new Set([
        "direccion_id",
        "metodo_pago",
        "monto_efectivo_cliente",
        "idempotency_key",
      ]);

      if (
        Object.keys(body).some(
          (field) => !allowedFields.has(field)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "La solicitud contiene campos no permitidos.",
        });
      }

      const {
        direccion_id,
        metodo_pago,
        monto_efectivo_cliente,
        idempotency_key,
      } = body as Record<string, unknown>;

      if (
        typeof idempotency_key !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{15,127}$/.test(
          idempotency_key
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "La solicitud necesita una clave de idempotencia válida.",
        });
      }

      if (
        typeof direccion_id !==
          "string" ||
        !direccion_id.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Debes seleccionar una dirección de entrega.",
        });
      }

      if (metodo_pago !== "EFECTIVO") {
        return res.status(400).json({
          success: false,
          message: "Por ahora solo está disponible el pago en efectivo contra entrega.",
        });
      }

      if (
        typeof monto_efectivo_cliente !== "string" ||
        !/^\d{1,8}(?:\.\d{1,2})?$/.test(
          monto_efectivo_cliente.trim()
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Ingresa un monto en efectivo válido con hasta dos decimales.",
        });
      }

      const resultado =
        await crearPedido({
          usuarioId:
            req.userId,

          direccionId:
            direccion_id.trim(),

          metodoPago:
            metodo_pago,

          montoEfectivoCliente:
            monto_efectivo_cliente.trim(),

          claveIdempotencia:
            idempotency_key,
        });

      return res.status(resultado.replayed ? 200 : 201).json({
        success: true,

        message:
          resultado.replayed
            ? "Se recuperó el pedido de esta compra."
            : "Pedido creado correctamente.",

        replayed:
          resultado.replayed,

        pedido:
          resultado.pedido,

        detalles:
          resultado.detalles,

        entrega:
          resultado.entrega,

        pago:
          resultado.pago,
      });
    } catch (error) {
      console.error(
        "Error creando pedido:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo crear el pedido.";

      const erroresCliente = [
        "Debes seleccionar una dirección de entrega.",
        "Usuario no encontrado.",
        "El usuario no tiene un nombre válido.",
        "Debes registrar tu número de celular antes de realizar el pedido.",
        "La dirección seleccionada no existe o no pertenece al usuario.",
        "La dirección seleccionada no es válida.",
        "El carrito está vacío.",
        "Por ahora solo está disponible el pago en efectivo contra entrega.",
        "Ingresa un monto en efectivo válido con hasta dos decimales.",
        "El monto en efectivo debe ser mayor que cero.",
        "El monto en efectivo no puede ser menor al total del pedido.",
        "El total del pedido no es válido.",
        "El precio de un producto no es válido.",
        "El total del pedido supera el máximo permitido.",
      ];

      const status =
        error instanceof InventoryAvailabilityError ||
        erroresCliente.includes(message)
          ? 400
          : 500;

      return res
        .status(status)
        .json({
          success: false,
          message,
        });
    }
  }
);

/*
 * PATCH /api/pedidos/:pedidoId/cancelar
 *
 * Permite al usuario cancelar
 * uno de sus pedidos.
 *
 * La lógica del servicio controla
 * en qué estados se permite cancelar.
 */
router.patch(
  "/:pedidoId/cancelar",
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

      const pedido =
        await cancelarPedido(
          pedidoId,
          req.userId
        );

      return res.json({
        success: true,

        message:
          "Pedido cancelado correctamente.",

        pedido,
      });
    } catch (error) {
      console.error(
        "Error cancelando pedido:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo cancelar el pedido.";

      if (
        message ===
        "Pedido no encontrado."
      ) {
        return res.status(404).json({
          success: false,
          message,
        });
      }

      const erroresCliente = [
        "El pedido ya está cancelado.",
        "Un pedido entregado no puede cancelarse.",
        "El pedido ya no puede cancelarse.",
      ];

      if (
        erroresCliente.includes(
          message
        )
      ) {
        return res.status(400).json({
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

/*
 * GET /api/pedidos/:pedidoId
 *
 * Devuelve un pedido específico
 * junto con sus productos.
 */
router.get(
  "/:pedidoId",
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

      const resultado =
        await getPedido(
          pedidoId,
          req.userId
        );

      return res.json({
        success: true,

        pedido:
          resultado.pedido,

        detalles:
          resultado.detalles,
      });
    } catch (error) {
      console.error(
        "Error obteniendo pedido:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo obtener el pedido.";

      if (
        message ===
        "Pedido no encontrado."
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
