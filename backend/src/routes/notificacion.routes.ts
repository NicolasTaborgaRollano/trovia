
import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  obtenerNotificaciones,
  marcarNotificacionLeida,
  marcarTodasNotificacionesLeidas,
} from "../services/notificacion.service";

const router = Router();

router.use(authenticateToken);

// Obtener notificaciones del usuario autenticado
router.get("/", async (req: AuthenticatedRequest, res: Response) => {
  try {
    const notificaciones = await obtenerNotificaciones(req.userId!);

    return res.status(200).json({
      success: true,
      notificaciones,
    });
  } catch (error) {
    console.error("Error al obtener notificaciones:", error);

    return res.status(500).json({
      success: false,
      message: "Error al obtener las notificaciones.",
    });
  }
});

// Marcar todas las notificaciones como leídas
router.patch("/leidas", async (req: AuthenticatedRequest, res: Response) => {
  try {
    await marcarTodasNotificacionesLeidas(req.userId!);

    return res.status(200).json({
      success: true,
      message: "Todas las notificaciones fueron marcadas como leídas.",
    });
  } catch (error) {
    console.error("Error al marcar las notificaciones como leídas:", error);

    return res.status(500).json({
      success: false,
      message: "Error al actualizar las notificaciones.",
    });
  }
});

// Marcar una notificación como leída
router.patch("/:notificacionId/leida", async (req: AuthenticatedRequest, res: Response) => {
  try {
    
const notificacionId = req.params.notificacionId;

if (typeof notificacionId !== "string") {
  return res.status(400).json({
    success: false,
    message: "El ID de la notificación no es válido.",
  });
}

const actualizada = await marcarNotificacionLeida(
  req.userId!,
  notificacionId
);


    if (!actualizada) {
      return res.status(404).json({
        success: false,
        message: "No se encontró la notificación.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notificación marcada como leída.",
    });
  } catch (error) {
    console.error("Error al marcar la notificación como leída:", error);

    return res.status(500).json({
      success: false,
      message: "Error al actualizar la notificación.",
    });
  }
});

export default router;
