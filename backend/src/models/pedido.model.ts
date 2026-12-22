import { db } from "../config/database";

export interface Pedido {
  id: string;
  usuario_id: string;
  direccion_id: string | null;

  nombre: string;
  telefono: string;
  direccion: string;
  referencia: string | null;

  total: string;

  estado:
    | "PENDIENTE"
    | "CONFIRMADO"
    | "EN_PREPARACION"
    | "EN_CAMINO"
    | "ENTREGADO"
    | "CANCELADO";

  inventario_descontado?: boolean;

  created_at: Date;
  updated_at: Date;
}

export interface PedidoDetalle {
  id: string;
  pedido_id: string;
  producto_id: string;

  variante_id: string | null;
  variante_sku: string | null;
  variante_detalle: Record<string, unknown> | null;

  cantidad: number;
  precio_unitario: string;
  subtotal: string;

  created_at: Date;

  producto?: string;
  imagen_url?: string | null;

  comercio_id?: string;
  comercio?: string;
  comercio_imagen_url?: string | null;

  comercio_latitud?: string | number | null;
  comercio_longitud?: string | number | null;
}

export interface CrearPedidoData {
  usuarioId: string;
  nombre: string;
  telefono: string;
  direccion: string;
  referencia?: string | null;
}

export interface CarritoPedidoItem {
  producto_id: string;
  variante_id: string;

  nombre?: string;

  cantidad: number;

  precio: string;
  precio_oferta: string | null;
  stock: number;

  sku: string | null;
  tamano: string | null;
  color: string | null;
  atributos: Record<string, unknown>;
}

export type MetodoPagoPedido = "EFECTIVO";

export type EstadoPagoPedido =
  | "PENDIENTE"
  | "PAGADO"
  | "ANULADO";

export interface PagoPedido {
  id: string;
  pedido_id: string;
  metodo_pago: MetodoPagoPedido;
  estado_pago: EstadoPagoPedido;
  monto_efectivo_cliente: string;
  cambio_a_entregar: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Obtiene el carrito con los datos de cada variante.
 */
export async function findCarritoParaPedido(
  usuarioId: string
): Promise<CarritoPedidoItem[]> {
  const result = await db.query<CarritoPedidoItem>(
    `
    SELECT
      c.producto_id,
      c.variante_id,
      c.cantidad,

      p.nombre,

      pv.precio,
      pv.precio_oferta,
      pv.stock,

      pv.sku,
      pv.tamano,
      pv.color,
      pv.atributos

    FROM carrito c

    INNER JOIN productos p
      ON c.producto_id = p.id

    INNER JOIN producto_variantes pv
      ON c.variante_id = pv.id
      AND pv.producto_id = p.id

    WHERE c.usuario_id = $1
      AND p.activo = TRUE
      AND pv.activo = TRUE

    ORDER BY c.created_at ASC
    `,
    [usuarioId]
  );

  return result.rows;
}

/**
 * Crea un pedido.
 */
export async function createPedido(
  data: CrearPedidoData,
  total: number
): Promise<Pedido> {
  const result = await db.query<Pedido>(
    `
    INSERT INTO pedidos (
      usuario_id,
      nombre,
      telefono,
      direccion,
      referencia,
      total
    )
    VALUES (
      $1,
      $2,
      $3,
      $4,
      $5,
      $6
    )
    RETURNING *
    `,
    [
      data.usuarioId,
      data.nombre,
      data.telefono,
      data.direccion,
      data.referencia ?? null,
      total,
    ]
  );

  return result.rows[0];
}

/**
 * Crea el detalle de un pedido y conserva
 * una copia de las características de la variante.
 */
export async function createPedidoDetalle(
  pedidoId: string,
  productoId: string,
  cantidad: number,
  precioUnitario: number,
  varianteId?: string | null,
  varianteSku?: string | null,
  varianteDetalle?: Record<string, unknown> | null
): Promise<PedidoDetalle> {
  const subtotal = precioUnitario * cantidad;

  const result = await db.query<PedidoDetalle>(
    `
    INSERT INTO pedido_detalles (
      pedido_id,
      producto_id,
      variante_id,
      variante_sku,
      variante_detalle,
      cantidad,
      precio_unitario,
      subtotal
    )
    VALUES (
      $1,
      $2,
      $3,
      $4,
      $5,
      $6,
      $7,
      $8
    )
    RETURNING *
    `,
    [
      pedidoId,
      productoId,
      varianteId ?? null,
      varianteSku ?? null,
      varianteDetalle
        ? JSON.stringify(varianteDetalle)
        : null,
      cantidad,
      precioUnitario,
      subtotal,
    ]
  );

  return result.rows[0];
}

/**
 * Vacía el carrito de un usuario.
 */
export async function clearCarritoByUsuario(
  usuarioId: string
): Promise<void> {
  await db.query(
    `
    DELETE FROM carrito
    WHERE usuario_id = $1
    `,
    [usuarioId]
  );
}

/**
 * Obtiene los pedidos de un usuario.
 */
export async function findPedidosByUsuario(
  usuarioId: string
): Promise<Pedido[]> {
  const result = await db.query<Pedido>(
    `
    SELECT
      id,
      usuario_id,
      direccion_id,
      nombre,
      telefono,
      direccion,
      referencia,
      total,
      estado,
      inventario_descontado,
      created_at,
      updated_at
    FROM pedidos
    WHERE usuario_id = $1
    ORDER BY created_at DESC
    `,
    [usuarioId]
  );

  return result.rows;
}

/**
 * Obtiene un pedido específico de un usuario.
 */
export async function findPedidoById(
  pedidoId: string,
  usuarioId: string
): Promise<Pedido | null> {
  const result = await db.query<Pedido>(
    `
    SELECT
      id,
      usuario_id,
      direccion_id,
      nombre,
      telefono,
      direccion,
      referencia,
      total,
      estado,
      inventario_descontado,
      created_at,
      updated_at
    FROM pedidos
    WHERE id = $1
      AND usuario_id = $2
    LIMIT 1
    `,
    [
      pedidoId,
      usuarioId,
    ]
  );

  return result.rows[0] ?? null;
}

/**
 * Obtiene los detalles de un pedido.
 *
 * Prioriza los datos históricos de la variante
 * guardados en pedido_detalles.
 */
export async function findDetallesByPedido(
  pedidoId: string
): Promise<PedidoDetalle[]> {
  const result = await db.query<PedidoDetalle>(
    `
    SELECT
      pd.id,
      pd.pedido_id,
      pd.producto_id,

      pd.variante_id,
      pd.variante_sku,
      pd.variante_detalle,

      pd.cantidad,
      pd.precio_unitario,
      pd.subtotal,
      pd.created_at,

      p.nombre AS producto,
      p.imagen_url,

      c.id AS comercio_id,
      c.nombre AS comercio,
      c.imagen_url AS comercio_imagen_url,
      c.latitud AS comercio_latitud,
      c.longitud AS comercio_longitud

    FROM pedido_detalles pd

    INNER JOIN productos p
      ON pd.producto_id = p.id

    INNER JOIN comercios c
      ON p.comercio_id = c.id

    WHERE pd.pedido_id = $1

    ORDER BY
      pd.created_at ASC,
      pd.id ASC
    `,
    [pedidoId]
  );

  return result.rows;
}