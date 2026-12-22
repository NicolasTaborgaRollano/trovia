import { api } from "@/services/api";

export type PedidoEstado =
  | "PENDIENTE"
  | "CONFIRMADO"
  | "EN_PREPARACION"
  | "EN_CAMINO"
  | "ENTREGADO"
  | "CANCELADO";

export type EstadoPagoPedido =
  | "PENDIENTE"
  | "PAGADO"
  | "ANULADO";

export interface PagoPedido {
  id: string;
  pedido_id: string;
  metodo_pago: "EFECTIVO";
  estado_pago: EstadoPagoPedido;
  monto_efectivo_cliente: string;
  cambio_a_entregar: string;
  created_at: string;
  updated_at: string;
}

export interface Pedido {
  id: string;
  usuario_id: string;
  direccion_id: string | null;

  nombre: string;
  telefono: string;
  direccion: string;
  referencia: string | null;

  total: string;

  estado: PedidoEstado;

  created_at: string;
  updated_at: string;
}

export interface PedidoDetalle {
  id: string;
  pedido_id: string;
  producto_id: string;

  cantidad: number;

  precio_unitario: string;

  subtotal: string;

  created_at: string;

  /*
   * =====================================================
   * PRODUCTO
   * =====================================================
   */

  producto?: string;

  imagen_url?:
    | string
    | null;

  /*
   * =====================================================
   * COMERCIO
   * =====================================================
   */

  comercio_id?: string;

  comercio?: string;

  comercio_imagen_url?:
    | string
    | null;

  comercio_latitud?:
    | number
    | string
    | null;

  comercio_longitud?:
    | number
    | string
    | null;
}

export interface CrearPedidoData {
  direccion_id: string;
  metodo_pago: "EFECTIVO";
  monto_efectivo_cliente: string;
  idempotency_key: string;
}

export interface CrearPedidoResponse {
  success: boolean;
  message: string;
  replayed?: boolean;

  pedido: Pedido;

  detalles: PedidoDetalle[];

  pago: PagoPedido;
}

export interface PedidosResponse {
  success: boolean;

  pedidos: Pedido[];
}

export interface PedidoResponse {
  success: boolean;

  pedido: Pedido;

  detalles: PedidoDetalle[];
}

export interface CancelarPedidoResponse {
  success: boolean;
  message: string;

  pedido: Pedido;
}

class PedidoService {
  async crearPedido(
    data: CrearPedidoData
  ): Promise<CrearPedidoResponse> {
    return api.post<CrearPedidoResponse>(
      "/pedidos",
      data
    );
  }

  async getPedidos(): Promise<PedidosResponse> {
    return api.get<PedidosResponse>(
      "/pedidos"
    );
  }

  async getPedido(
    pedidoId: string
  ): Promise<PedidoResponse> {
    return api.get<PedidoResponse>(
      `/pedidos/${pedidoId}`
    );
  }

  async cancelarPedido(
    pedidoId: string
  ): Promise<CancelarPedidoResponse> {
    return api.patch<CancelarPedidoResponse>(
      `/pedidos/${pedidoId}/cancelar`,
      {}
    );
  }
}

export const pedidoService =
  new PedidoService();
