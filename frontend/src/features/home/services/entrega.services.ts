import { api } from "@/services/api";

export interface Entrega {
  id: string;
  pedido_id: string;

  repartidor_nombre: string | null;
  repartidor_telefono: string | null;

  latitud_actual: string | null;
  longitud_actual: string | null;

  tiempo_estimado_min: number | null;

  created_at: string;
  updated_at: string;
}

export interface EntregaResponse {
  success: boolean;
  entrega: Entrega;
}

class EntregaService {
  async getEntregaByPedido(
    pedidoId: string
  ): Promise<EntregaResponse> {
    return api.get<EntregaResponse>(
      `/entregas/pedido/${pedidoId}`
    );
  }
}

export const entregaService =
  new EntregaService();