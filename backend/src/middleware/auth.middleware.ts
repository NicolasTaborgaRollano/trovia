import {
  NextFunction,
  Request,
  Response,
} from "express";

import jwt from "jsonwebtoken";

import {
  findUserById,
} from "../models/user.model";

const JWT_SECRET =
  process.env.JWT_SECRET ||
  "trovia-development-secret";

export interface AuthenticatedRequest
  extends Request {
  userId?: string;
}

interface JwtPayload {
  userId: string;
}

export async function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  /*
   * =====================================================
   * OBTENER TOKEN
   * =====================================================
   */

  const authorization =
    req.headers.authorization;

  if (!authorization) {
    res.status(401).json({
      success: false,
      message:
        "Token de autenticación requerido.",
    });

    return;
  }

  const [type, token] =
    authorization.split(" ");

  if (
    type !== "Bearer" ||
    !token
  ) {
    res.status(401).json({
      success: false,
      message:
        "Formato de token inválido.",
    });

    return;
  }

  /*
   * =====================================================
   * VALIDAR JWT
   * =====================================================
   */

  let userId: string;

  try {
    const decoded =
      jwt.verify(
        token,
        JWT_SECRET,
        {
          algorithms: ["HS256"],
        }
      );

    if (
      typeof decoded !== "object" ||
      !decoded ||
      !("userId" in decoded) ||
      typeof decoded.userId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        decoded.userId
      )
    ) {
      res.status(401).json({
        success: false,
        message: "Token inválido.",
      });

      return;
    }

    userId = decoded.userId;
  } catch {
    res.status(401).json({
      success: false,
      message:
        "Token inválido o expirado.",
    });

    return;
  }

  /*
   * =====================================================
   * VALIDAR USUARIO EN POSTGRESQL
   * =====================================================
   */

  try {
    const user =
      await findUserById(
        userId
      );

    if (!user) {
      res.status(401).json({
        success: false,
        message:
          "La sesión ya no es válida. Inicia sesión nuevamente.",
      });

      return;
    }

    /*
     * El usuario existe y no está eliminado.
     */

    req.userId = user.id;

    next();
  } catch (error) {
    console.error(
      "❌ Error verificando usuario:",
      error
    );

    res.status(503).json({
      success: false,
      message:
        "No se pudo verificar la sesión. Intenta nuevamente.",
    });

    return;
  }
}