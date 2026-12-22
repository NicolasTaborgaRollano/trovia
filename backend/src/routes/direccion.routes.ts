import {
  Router,
  Response,
} from "express";

import {
  authenticateToken,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";

import {
  crearDireccionUsuario,
  getDireccionUsuarioById,
  getDireccionesUsuario,
  marcarDireccionPrincipal,
} from "../services/direccion.service";

const router = Router();

router.use(authenticateToken);

function getParam(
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
 * GET /api/direcciones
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

      const direcciones =
        await getDireccionesUsuario(
          req.userId
        );

      return res.json({
        success: true,
        direcciones,
      });
    } catch (error) {
      console.error(
        "Error obteniendo direcciones:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "No se pudieron obtener las direcciones.",
      });
    }
  }
);

/*
 * GET /api/direcciones/:direccionId
 */
router.get(
  "/:direccionId",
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

      const direccionId =
        getParam(
          req.params.direccionId
        );

      if (!direccionId) {
        return res.status(400).json({
          success: false,
          message:
            "ID de dirección inválido.",
        });
      }

      const direccion =
        await getDireccionUsuarioById(
          direccionId,
          req.userId
        );

      return res.json({
        success: true,
        direccion,
      });
    } catch (error) {
      console.error(
        "Error obteniendo dirección:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo obtener la dirección.";

      const status =
        message ===
        "Dirección no encontrada."
          ? 404
          : 500;

      return res.status(status).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * POST /api/direcciones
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

      const {
        nombre,
        direccion,
        referencia,
        latitud,
        longitud,
        principal,
      } = req.body;

      const nuevaDireccion =
        await crearDireccionUsuario(
          req.userId,
          {
            nombre:
              typeof nombre === "string"
                ? nombre
                : "",

            direccion:
              typeof direccion ===
              "string"
                ? direccion
                : "",

            referencia:
              typeof referencia ===
              "string"
                ? referencia
                : null,

            latitud:
              typeof latitud === "number"
                ? latitud
                : null,

            longitud:
              typeof longitud === "number"
                ? longitud
                : null,

            principal:
              typeof principal ===
              "boolean"
                ? principal
                : false,
          }
        );

      return res.status(201).json({
        success: true,
        message:
          "Dirección creada correctamente.",
        direccion: nuevaDireccion,
      });
    } catch (error) {
      console.error(
        "Error creando dirección:",
        error
      );

      return res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "No se pudo crear la dirección.",
      });
    }
  }
);

/*
 * PUT /api/direcciones/:direccionId/principal
 */
router.put(
  "/:direccionId/principal",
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

      const direccionId =
        getParam(
          req.params.direccionId
        );

      if (!direccionId) {
        return res.status(400).json({
          success: false,
          message:
            "ID de dirección inválido.",
        });
      }

      const direccion =
        await marcarDireccionPrincipal(
          direccionId,
          req.userId
        );

      return res.json({
        success: true,
        message:
          "Dirección principal actualizada.",
        direccion,
      });
    } catch (error) {
      console.error(
        "Error actualizando dirección principal:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la dirección principal.";

      const status =
        message ===
        "Dirección no encontrada."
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