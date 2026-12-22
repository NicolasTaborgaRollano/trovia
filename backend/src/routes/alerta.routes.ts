import { Router } from "express";

import {
  authenticateToken,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";

import { uploadAlertaImage } from "../middleware/upload.middleware";

import {
  cambiarEstadoAlerta,
  crearAlerta,
  eliminarAlerta,
  getAlerta,
  getAlertas,
} from "../services/alerta.service";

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
 * GET /api/alertas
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

      const alertas = await getAlertas(
        req.userId
      );

      return res.status(200).json({
        success: true,
        alertas,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudieron obtener las alertas.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * POST /api/alertas/imagen
 *
 * Recibe multipart/form-data
 * usando el campo "imagen".
 *
 * Devuelve la ruta que luego
 * guardaremos en imagen_url.
 */
router.post(
  "/imagen",
  authenticateToken,
  uploadAlertaImage,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message:
            "Debes seleccionar una imagen.",
        });
      }

      const imagenUrl =
        `/uploads/alertas/${req.file.filename}`;

      return res.status(201).json({
        success: true,
        message:
          "Imagen subida correctamente.",
        imagen_url: imagenUrl,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo subir la imagen.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * POST /api/alertas
 */
router.post(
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

      const {
        busqueda,
        categoria_id,
        comercio_id,
        precio_max,
        solo_ofertas,
        imagen_url,
      } = req.body;

      const alerta = await crearAlerta({
        usuarioId: req.userId,

        busqueda:
          typeof busqueda === "string"
            ? busqueda
            : "",

        categoriaId:
          categoria_id ?? null,

        comercioId:
          comercio_id ?? null,

        precioMax:
          precio_max ?? null,

        soloOfertas:
          solo_ofertas ?? false,

        imagenUrl:
          typeof imagen_url === "string"
            ? imagen_url
            : null,
      });

      return res.status(201).json({
        success: true,
        message:
          "Alerta creada correctamente.",
        alerta,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo crear la alerta.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * GET /api/alertas/:alertaId
 */
router.get(
  "/:alertaId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const alertaId = getParamString(
        req.params.alertaId
      );

      if (!alertaId) {
        return res.status(400).json({
          success: false,
          message: "Alerta inválida.",
        });
      }

      const alerta = await getAlerta(
        alertaId,
        req.userId
      );

      return res.status(200).json({
        success: true,
        alerta,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo obtener la alerta.";

      return res.status(404).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * PUT /api/alertas/:alertaId
 */
router.put(
  "/:alertaId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const alertaId = getParamString(
        req.params.alertaId
      );

      if (!alertaId) {
        return res.status(400).json({
          success: false,
          message: "Alerta inválida.",
        });
      }

      const { activa } = req.body;

      if (typeof activa !== "boolean") {
        return res.status(400).json({
          success: false,
          message:
            'El campo "activa" debe ser true o false.',
        });
      }

      const alerta =
        await cambiarEstadoAlerta(
          alertaId,
          req.userId,
          activa
        );

      return res.status(200).json({
        success: true,
        message: activa
          ? "Alerta activada."
          : "Alerta pausada.",
        alerta,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la alerta.";

      return res.status(404).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * DELETE /api/alertas/:alertaId
 */
router.delete(
  "/:alertaId",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message: "Usuario no autenticado.",
        });
      }

      const alertaId = getParamString(
        req.params.alertaId
      );

      if (!alertaId) {
        return res.status(400).json({
          success: false,
          message: "Alerta inválida.",
        });
      }

      await eliminarAlerta(
        alertaId,
        req.userId
      );

      return res.status(200).json({
        success: true,
        message:
          "Alerta eliminada correctamente.",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la alerta.";

      return res.status(404).json({
        success: false,
        message,
      });
    }
  }
);

export default router;