import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";

import {
  anonymizeUserAccount,
  createUser,
  findUserByEmail,
  findUserById,
  updateUserPasswordHash,
  updateUserProfile,
  updateUserTelefono,
} from "../models/user.model";

const JWT_SECRET =
  process.env.JWT_SECRET ||
  "trovia-development-secret";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface CambiarPasswordData {
  passwordActual: string;
  passwordNueva: string;
}

export interface ActualizarPerfilData {
  name: string;
  telefono?: string | null;
}

function generateToken(
  userId: string
) {
  return jwt.sign(
    {
      userId,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

export async function registerUser(
  data: RegisterData
) {
  const name =
    data.name.trim();

  const email =
    data.email
      .trim()
      .toLowerCase();

  const existingUser =
    await findUserByEmail(
      email
    );

  if (existingUser) {
    throw new Error(
      "Ya existe una cuenta con este correo electrónico."
    );
  }

  const passwordHash =
    await bcrypt.hash(
      data.password,
      12
    );

  const user =
    await createUser(
      name,
      email,
      passwordHash
    );

  const token =
    generateToken(
      user.id
    );

  return {
    token,

    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      telefono:
        user.telefono,
    },
  };
}

export async function loginUser(
  data: LoginData
) {
  const email =
    data.email
      .trim()
      .toLowerCase();

  const user =
    await findUserByEmail(
      email
    );

  if (!user) {
    throw new Error(
      "Correo o contraseña incorrectos."
    );
  }

  const passwordValid =
    await bcrypt.compare(
      data.password,
      user.password_hash
    );

  if (!passwordValid) {
    throw new Error(
      "Correo o contraseña incorrectos."
    );
  }

  const token =
    generateToken(
      user.id
    );

  return {
    token,

    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      telefono:
        user.telefono,
    },
  };
}

export async function getCurrentUser(
  userId: string
) {
  const user =
    await findUserById(
      userId
    );

  if (!user) {
    throw new Error(
      "Usuario no encontrado."
    );
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    telefono:
      user.telefono,
  };
}

export async function actualizarTelefonoUsuario(
  userId: string,
  telefono: string
) {
  const telefonoLimpio =
    telefono.trim();

  if (!telefonoLimpio) {
    throw new Error(
      "El teléfono es obligatorio."
    );
  }

  const user =
    await updateUserTelefono(
      userId,
      telefonoLimpio
    );

  if (!user) {
    throw new Error(
      "Usuario no encontrado."
    );
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    telefono:
      user.telefono,
  };
}

/*
 * Actualiza los datos editables
 * del perfil.
 *
 * Por ahora:
 * - nombre
 * - teléfono
 *
 * El correo queda fuera de este flujo
 * porque más adelante debería tener
 * verificación propia.
 */
export async function actualizarPerfilUsuario(
  userId: string,
  data: ActualizarPerfilData
) {
  const name =
    data.name.trim();

  const telefono =
    data.telefono?.trim() ||
    null;

  if (!name) {
    throw new Error(
      "El nombre es obligatorio."
    );
  }

  if (name.length < 2) {
    throw new Error(
      "El nombre debe tener al menos 2 caracteres."
    );
  }

  if (
    telefono &&
    telefono.length < 6
  ) {
    throw new Error(
      "El teléfono no es válido."
    );
  }

  const user =
    await updateUserProfile(
      userId,
      name,
      telefono
    );

  if (!user) {
    throw new Error(
      "Usuario no encontrado."
    );
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    telefono:
      user.telefono,
  };
}

export async function cambiarPasswordUsuario(
  userId: string,
  data: CambiarPasswordData
) {
  const passwordActual =
    data.passwordActual;

  const passwordNueva =
    data.passwordNueva;

  if (
    !passwordActual ||
    !passwordNueva
  ) {
    throw new Error(
      "La contraseña actual y la nueva contraseña son obligatorias."
    );
  }

  if (
    passwordNueva.length < 8
  ) {
    throw new Error(
      "La nueva contraseña debe tener al menos 8 caracteres."
    );
  }

  const user =
    await findUserById(
      userId
    );

  if (!user) {
    throw new Error(
      "Usuario no encontrado."
    );
  }

  const passwordActualValida =
    await bcrypt.compare(
      passwordActual,
      user.password_hash
    );

  if (
    !passwordActualValida
  ) {
    throw new Error(
      "La contraseña actual es incorrecta."
    );
  }

  const passwordEsLaMisma =
    await bcrypt.compare(
      passwordNueva,
      user.password_hash
    );

  if (passwordEsLaMisma) {
    throw new Error(
      "La nueva contraseña debe ser diferente a la contraseña actual."
    );
  }

  const nuevoPasswordHash =
    await bcrypt.hash(
      passwordNueva,
      12
    );

  const updatedUser =
    await updateUserPasswordHash(
      userId,
      nuevoPasswordHash
    );

  if (!updatedUser) {
    throw new Error(
      "No se pudo actualizar la contraseña."
    );
  }

  return {
    id: updatedUser.id,
    name: updatedUser.name,
    email:
      updatedUser.email,
    telefono:
      updatedUser.telefono,
  };
}

export async function eliminarCuentaUsuario(
  userId: string,
  passwordActual: string
) {
  if (
    !passwordActual ||
    !passwordActual.trim()
  ) {
    throw new Error(
      "La contraseña actual es obligatoria."
    );
  }

  const user =
    await findUserById(
      userId
    );

  if (!user) {
    throw new Error(
      "Usuario no encontrado."
    );
  }

  const passwordValida =
    await bcrypt.compare(
      passwordActual,
      user.password_hash
    );

  if (!passwordValida) {
    throw new Error(
      "La contraseña actual es incorrecta."
    );
  }

  const randomPassword =
    randomBytes(
      48
    ).toString(
      "hex"
    );

  const unusablePasswordHash =
    await bcrypt.hash(
      randomPassword,
      12
    );

  const deletedUser =
    await anonymizeUserAccount(
      userId,
      unusablePasswordHash
    );

  if (!deletedUser) {
    throw new Error(
      "No se pudo eliminar la cuenta."
    );
  }

  return {
    id: deletedUser.id,
    deleted_at:
      deletedUser.deleted_at,
  };
}