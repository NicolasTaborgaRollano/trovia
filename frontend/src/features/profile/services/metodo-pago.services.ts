import { api } from "@/services/api";

export type TipoMetodoPago =
  "TARJETA";

export interface MetodoPago {
  id: string;
  usuario_id: string;

  tipo: TipoMetodoPago;

  proveedor: string | null;
  proveedor_metodo_id: string | null;

  marca: string | null;
  ultimos4: string | null;

  exp_mes: number | null;
  exp_anio: number | null;

  titular: string | null;

  principal: boolean;
  activo: boolean;

  created_at: string;
  updated_at: string;
}

export interface MetodosPagoResponse {
  success: boolean;
  metodosPago: MetodoPago[];
}

export interface MetodoPagoResponse {
  success: boolean;
  message?: string;
  metodoPago: MetodoPago;
}

export interface CrearMetodoPagoDto {
  tipo?: TipoMetodoPago;

  proveedor?: string | null;
  proveedorMetodoId?: string | null;

  marca?: string | null;
  ultimos4?: string | null;

  expMes?: number | null;
  expAnio?: number | null;

  titular?: string | null;

  principal?: boolean;
}

class MetodoPagoService {
  async getMetodosPago(): Promise<
    MetodoPago[]
  > {
    const response =
      await api.get<MetodosPagoResponse>(
        "/metodos-pago"
      );

    return response.metodosPago;
  }

  async getMetodoPagoById(
    metodoPagoId: string
  ): Promise<MetodoPago> {
    const response =
      await api.get<MetodoPagoResponse>(
        `/metodos-pago/${metodoPagoId}`
      );

    return response.metodoPago;
  }

  async crearMetodoPago(
    data: CrearMetodoPagoDto
  ): Promise<MetodoPagoResponse> {
    return api.post<MetodoPagoResponse>(
      "/metodos-pago",
      data
    );
  }

  async marcarPrincipal(
    metodoPagoId: string
  ): Promise<MetodoPagoResponse> {
    return api.put<MetodoPagoResponse>(
      `/metodos-pago/${metodoPagoId}/principal`,
      {}
    );
  }

  async eliminarMetodoPago(
    metodoPagoId: string
  ): Promise<MetodoPagoResponse> {
    return api.delete<MetodoPagoResponse>(
      `/metodos-pago/${metodoPagoId}`
    );
  }
}

export const metodoPagoService =
  new MetodoPagoService();