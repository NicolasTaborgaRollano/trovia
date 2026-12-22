import { Router } from "express";

import {
  actualizarPerfilUsuario,
  actualizarTelefonoUsuario,
  cambiarPasswordUsuario,
  eliminarCuentaUsuario,
  getCurrentUser,
  loginUser,
  registerUser,
} from "../services/auth.service";

import {
  authenticateToken,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";

const router = Router();

router.post(
  "/register",
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
      } = req.body;

      if (
        !name ||
        !email ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Nombre, correo y contraseña son obligatorios.",
        });
      }

      const result =
        await registerUser({
          name,
          email,
          password,
        });

      return res.status(201).json({
        success: true,
        message:
          "Registro exitoso.",
        token: result.token,
        user: result.user,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al registrar usuario.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.post(
  "/login",
  async (req, res) => {
    try {
      const {
        email,
        password,
      } = req.body;

      if (
        !email ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Correo y contraseña son obligatorios.",
        });
      }

      const result =
        await loginUser({
          email,
          password,
        });

      return res.status(200).json({
        success: true,
        message:
          "Inicio de sesión exitoso.",
        token: result.token,
        user: result.user,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error al iniciar sesión.";

      return res.status(401).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/me",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res
  ) => {
    try {
      if (!req.userId) {
        return res.status(401).json({
          success: false,
          message:
            "Usuario no autenticado.",
        });
      }

      const user =
        await getCurrentUser(
          req.userId
        );

      return res
        .status(200)
        .json(user);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error obteniendo usuario.";

      return res.status(404).json({
        success: false,
        message,
      });
    }
  }
);

/*
 * PUT /api/auth/perfil
 *
 * Actualiza los datos básicos
 * editables del perfil:
 *
 * - nombre
 * - teléfono
 *
 * El correo no se modifica aquí.
 */
router.put(
  "/perfil",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res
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
        name,
        telefono,
      } = req.body;

      if (
        typeof name !==
          "string" ||
        !name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "El nombre es obligatorio.",
        });
      }

      if (
        telefono !== undefined &&
        telefono !== null &&
        typeof telefono !==
          "string"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "El teléfono no es válido.",
        });
      }

      const user =
        await actualizarPerfilUsuario(
          req.userId,
          {
            name,
            telefono:
              telefono ?? null,
          }
        );

      return res.status(200).json({
        success: true,
        message:
          "Perfil actualizado correctamente.",
        user,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error actualizando perfil.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.put(
  "/telefono",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res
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
        telefono,
      } = req.body;

      if (
        typeof telefono !==
          "string" ||
        !telefono.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "El teléfono es obligatorio.",
        });
      }

      const user =
        await actualizarTelefonoUsuario(
          req.userId,
          telefono
        );

      return res.status(200).json({
        success: true,
        message:
          "Teléfono actualizado correctamente.",
        user,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error actualizando teléfono.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.put(
  "/password",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res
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
        passwordActual,
        passwordNueva,
      } = req.body;

      if (
        typeof passwordActual !==
          "string" ||
        typeof passwordNueva !==
          "string" ||
        !passwordActual ||
        !passwordNueva
      ) {
        return res.status(400).json({
          success: false,
          message:
            "La contraseña actual y la nueva contraseña son obligatorias.",
        });
      }

      const user =
        await cambiarPasswordUsuario(
          req.userId,
          {
            passwordActual,
            passwordNueva,
          }
        );

      return res.status(200).json({
        success: true,
        message:
          "Contraseña actualizada correctamente.",
        user,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error actualizando contraseña.";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.delete(
  "/account",
  authenticateToken,
  async (
    req: AuthenticatedRequest,
    res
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
        passwordActual,
      } = req.body;

      if (
        typeof passwordActual !==
          "string" ||
        !passwordActual.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "La contraseña actual es obligatoria.",
        });
      }

      const result =
        await eliminarCuentaUsuario(
          req.userId,
          passwordActual
        );

      return res.status(200).json({
        success: true,
        message:
          "Cuenta eliminada correctamente.",
        deleted_at:
          result.deleted_at,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Error eliminando cuenta.";

      const status =
        message ===
        "Usuario no encontrado."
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