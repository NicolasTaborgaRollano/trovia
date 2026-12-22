
export type NotificacionTipo = "pedido" | "oferta" | "sistema";

export interface Notificacion {
  id: string;
  usuario_id: string;
  pedido_id: string;
  estado_pedido: string;
  tipo: NotificacionTipo;
  titulo: string;
  descripcion: string;
  leida: boolean;
  created_at: Date | string;
}
