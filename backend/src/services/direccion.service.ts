import {
  CreateDireccionData,
  Direccion,
  createDireccion,
  findDireccionById,
  findDireccionesByUsuario,
  setDireccionPrincipal,
} from "../models/direccion.model";

export interface CrearDireccionInput {
  nombre: string;
  direccion: string;
  referencia?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  principal?: boolean;
}

export async function getDireccionesUsuario(
  usuarioId: string
): Promise<Direccion[]> {
  return findDireccionesByUsuario(
    usuarioId
  );
}

export async function getDireccionUsuarioById(
  direccionId: string,
  usuarioId: string
): Promise<Direccion> {
  const direccion =
    await findDireccionById(
      direccionId,
      usuarioId
    );

  if (!direccion) {
    throw new Error(
      "Dirección no encontrada."
    );
  }

  return direccion;
}

export async function crearDireccionUsuario(
  usuarioId: string,
  input: CrearDireccionInput
): Promise<Direccion> {
  const nombre =
    input.nombre.trim();

  const direccion =
    input.direccion.trim();

  const referencia =
    input.referencia?.trim() || null;

  if (!nombre) {
    throw new Error(
      "El nombre de la dirección es obligatorio."
    );
  }

  if (!direccion) {
    throw new Error(
      "La dirección es obligatoria."
    );
  }

  if (
    input.latitud !== undefined &&
    input.latitud !== null &&
    (
      input.latitud < -90 ||
      input.latitud > 90
    )
  ) {
    throw new Error(
      "La latitud no es válida."
    );
  }

  if (
    input.longitud !== undefined &&
    input.longitud !== null &&
    (
      input.longitud < -180 ||
      input.longitud > 180
    )
  ) {
    throw new Error(
      "La longitud no es válida."
    );
  }

  const direccionesExistentes =
    await findDireccionesByUsuario(
      usuarioId
    );

  /*
   * Si es la primera dirección
   * del usuario, la convertimos
   * automáticamente en principal.
   */
  const principal =
    direccionesExistentes.length === 0
      ? true
      : input.principal ?? false;

  const data: CreateDireccionData = {
    usuario_id: usuarioId,
    nombre,
    direccion,
    referencia,
    latitud:
      input.latitud ?? null,
    longitud:
      input.longitud ?? null,
    principal,
  };

  return createDireccion(data);
}

export async function marcarDireccionPrincipal(
  direccionId: string,
  usuarioId: string
): Promise<Direccion> {
  const direccion =
    await setDireccionPrincipal(
      direccionId,
      usuarioId
    );

  if (!direccion) {
    throw new Error(
      "Dirección no encontrada."
    );
  }

  return direccion;
}