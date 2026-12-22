import {
  CrearAlertaData,
  createAlerta,
  deleteAlerta,
  findAlertaById,
  findAlertasByUsuario,
  updateAlertaEstado,
} from "../models/alerta.model";

export interface CrearAlertaInput {
  usuarioId: string;

  busqueda: string;

  categoriaId?: string | null;
  comercioId?: string | null;

  precioMax?: number | null;

  soloOfertas?: boolean;

  imagenUrl?: string | null;
}

export async function crearAlerta(
  data: CrearAlertaInput
) {
  const busqueda =
    data.busqueda.trim();

  if (!busqueda) {
    throw new Error(
      "La búsqueda es obligatoria."
    );
  }

  let precioMax:
    | number
    | null = null;

  if (
    data.precioMax !== undefined &&
    data.precioMax !== null
  ) {
    precioMax = Number(
      data.precioMax
    );

    if (
      Number.isNaN(precioMax) ||
      precioMax < 0
    ) {
      throw new Error(
        "El precio máximo no es válido."
      );
    }
  }

  let imagenUrl:
    | string
    | null = null;

  if (
    data.imagenUrl !== undefined &&
    data.imagenUrl !== null
  ) {
    const imagenLimpia =
      data.imagenUrl.trim();

    if (imagenLimpia) {
      imagenUrl =
        imagenLimpia;
    }
  }

  const alertaData:
    CrearAlertaData = {
    usuarioId:
      data.usuarioId,

    busqueda,

    categoriaId:
      data.categoriaId ??
      null,

    comercioId:
      data.comercioId ??
      null,

    precioMax,

    soloOfertas:
      data.soloOfertas ??
      false,

    imagenUrl,
  };

  return createAlerta(
    alertaData
  );
}

export async function getAlertas(
  usuarioId: string
) {
  return findAlertasByUsuario(
    usuarioId
  );
}

export async function getAlerta(
  alertaId: string,
  usuarioId: string
) {
  const alerta =
    await findAlertaById(
      alertaId,
      usuarioId
    );

  if (!alerta) {
    throw new Error(
      "Alerta no encontrada."
    );
  }

  return alerta;
}

export async function cambiarEstadoAlerta(
  alertaId: string,
  usuarioId: string,
  activa: boolean
) {
  const alerta =
    await updateAlertaEstado(
      alertaId,
      usuarioId,
      activa
    );

  if (!alerta) {
    throw new Error(
      "Alerta no encontrada."
    );
  }

  return alerta;
}

export async function eliminarAlerta(
  alertaId: string,
  usuarioId: string
) {
  const eliminada =
    await deleteAlerta(
      alertaId,
      usuarioId
    );

  if (!eliminada) {
    throw new Error(
      "Alerta no encontrada."
    );
  }

  return true;
}