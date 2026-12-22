import { Platform } from "react-native";

import {
  API_ORIGIN,
  api,
} from "@/services/api";

/*
 * =====================================================
 * ESTADO HISTORIAL
 * =====================================================
 */

export type EstadoHistorialAlerta =
  | "PAUSADA"
  | "COINCIDENCIA"
  | "SIN_COINCIDENCIAS";

/*
 * =====================================================
 * ALERTA
 * =====================================================
 */

export interface Alerta {
  id: string;
  usuario_id: string;

  busqueda: string;

  categoria_id: string | null;
  comercio_id: string | null;

  precio_max: number | null;

  solo_ofertas: boolean;
  activa: boolean;

  estado_historial:
    | EstadoHistorialAlerta
    | null;

  imagen_url: string | null;

  categoria: string | null;
  comercio: string | null;

  created_at: string;
  updated_at: string;
}

/*
 * =====================================================
 * CREAR ALERTA
 * =====================================================
 */

export interface CrearAlertaData {
  busqueda: string;

  categoria_id?: string | null;
  comercio_id?: string | null;

  precio_max?: number | null;

  solo_ofertas?: boolean;

  imagen_url?: string | null;
}

/*
 * =====================================================
 * SUBIR IMAGEN
 * =====================================================
 */

export interface SubirImagenAlertaData {
  uri: string;

  fileName?: string | null;
  mimeType?: string | null;
}

/*
 * =====================================================
 * RESPUESTAS
 * =====================================================
 */

interface AlertasResponse {
  success: boolean;
  alertas: Alerta[];
}

interface AlertaResponse {
  success: boolean;
  alerta: Alerta;
}

interface ImagenAlertaResponse {
  success: boolean;

  imagen_url?: string;
  url?: string;
}

/*
 * =====================================================
 * URL IMAGEN
 * =====================================================
 */

function getImagenUrl(
  response: ImagenAlertaResponse
) {
  const value =
    response.imagen_url ??
    response.url;

  if (!value) {
    throw new Error(
      "El servidor no devolvió la URL de la imagen."
    );
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${API_ORIGIN}${value}`;
  }

  return `${API_ORIGIN}/${value}`;
}

/*
 * =====================================================
 * SERVICE
 * =====================================================
 */

export const alertaService = {
  async getAlertas() {
    return api.get<AlertasResponse>(
      "/alertas"
    );
  },

  async getAlerta(
    alertaId: string
  ) {
    return api.get<AlertaResponse>(
      `/alertas/${alertaId}`
    );
  },

  async crearAlerta(
    data: CrearAlertaData
  ) {
    return api.post<AlertaResponse>(
      "/alertas",
      data
    );
  },

  async subirImagen(
    imagen: SubirImagenAlertaData
  ): Promise<string> {
    const formData =
      new FormData();

    const fileName =
      imagen.fileName ??
      `alerta-${Date.now()}.jpg`;

    const mimeType =
      imagen.mimeType ??
      "image/jpeg";

    if (
      Platform.OS === "web"
    ) {
      const imageResponse =
        await fetch(
          imagen.uri
        );

      if (
        !imageResponse.ok
      ) {
        throw new Error(
          "No se pudo preparar la imagen."
        );
      }

      const blob =
        await imageResponse.blob();

      formData.append(
        "imagen",
        blob,
        fileName
      );
    } else {
      formData.append(
        "imagen",
        {
          uri:
            imagen.uri,

          name:
            fileName,

          type:
            mimeType,
        } as any
      );
    }

    const response =
      await api.postForm<ImagenAlertaResponse>(
        "/alertas/imagen",
        formData
      );

    return getImagenUrl(
      response
    );
  },

  async cambiarEstado(
    alertaId: string,
    activa: boolean
  ) {
    return api.put<AlertaResponse>(
      `/alertas/${alertaId}`,
      {
        activa,
      }
    );
  },

  async eliminarAlerta(
    alertaId: string
  ) {
    return api.delete<{
      success: boolean;
      message: string;
    }>(
      `/alertas/${alertaId}`
    );
  },
};
