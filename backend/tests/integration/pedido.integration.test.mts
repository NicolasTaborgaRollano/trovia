import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { Pool } from "pg";

import type {
  CrearPedidoInput,
} from "../../src/services/pedido.service.js";

const REQUIRED_DATABASE = "trovia_integration_test";
const connectionString = process.env.TROVIA_TEST_DATABASE_URL;

let adminPool: Pool | null = null;
let testPool: Pool | null = null;
let testSchema: string | null = null;

function validateTestDatabaseUrl(value: string): void {
  let parsed: URL;

  try {
    parsed = new URL(value);
  } catch {
    throw new Error("TROVIA_TEST_DATABASE_URL no es una URL válida.");
  }

  const databaseName = decodeURIComponent(parsed.pathname.slice(1));
  const isLocalHost = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(
    parsed.hostname
  );

  if (databaseName !== REQUIRED_DATABASE || !isLocalHost) {
    throw new Error(
      `La suite solo admite localhost y la base aislada ${REQUIRED_DATABASE}.`
    );
  }
}

async function prepareIsolatedSchema(): Promise<void> {
  if (!connectionString) {
    throw new Error("Falta TROVIA_TEST_DATABASE_URL.");
  }

  validateTestDatabaseUrl(connectionString);
  adminPool = new Pool({ connectionString });

  const identity = await adminPool.query<{
    current_database: string;
    current_user: string;
    rolsuper: boolean;
  }>(`
    SELECT current_database(), current_user, rol.rolsuper
    FROM pg_catalog.pg_roles rol
    WHERE rol.rolname = current_user
  `);

  if (
    identity.rows[0]?.current_database !== REQUIRED_DATABASE ||
    identity.rows[0]?.current_user === "postgres" ||
    identity.rows[0]?.rolsuper !== false
  ) {
    throw new Error(
      "La conexión de prueba no apunta a la base aislada o utiliza el rol postgres."
    );
  }

  testSchema = `trovia_it_${process.pid}_${randomUUID().replaceAll("-", "")}`;
  await adminPool.query(`CREATE SCHEMA ${testSchema}`);

  testPool = new Pool({
    connectionString,
    options: `-c search_path=${testSchema}`,
  });

  await testPool.query(`
    CREATE TABLE users (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      telefono TEXT NOT NULL
    );

    CREATE TABLE direcciones (
      id UUID PRIMARY KEY,
      usuario_id UUID NOT NULL REFERENCES users(id),
      nombre TEXT NOT NULL,
      direccion TEXT NOT NULL,
      referencia TEXT,
      latitud NUMERIC,
      longitud NUMERIC,
      principal BOOLEAN NOT NULL DEFAULT FALSE
    );

    CREATE TABLE productos (
      id UUID PRIMARY KEY,
      nombre TEXT NOT NULL,
      precio NUMERIC(10, 2) NOT NULL,
      precio_oferta NUMERIC(10, 2),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      activo BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE carrito (
      usuario_id UUID NOT NULL REFERENCES users(id),
      producto_id UUID NOT NULL REFERENCES productos(id),
      cantidad INTEGER NOT NULL CHECK (cantidad > 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (usuario_id, producto_id)
    );

    CREATE TABLE pedidos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      usuario_id UUID NOT NULL REFERENCES users(id),
      direccion_id UUID REFERENCES direcciones(id),
      nombre TEXT NOT NULL,
      telefono TEXT NOT NULL,
      direccion TEXT NOT NULL,
      referencia TEXT,
      total NUMERIC(10, 2) NOT NULL,
      estado TEXT NOT NULL DEFAULT 'PENDIENTE',
      inventario_descontado BOOLEAN NOT NULL DEFAULT FALSE,
      clave_idempotencia TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT chk_test_idempotency_key CHECK (
        clave_idempotencia IS NULL
        OR (
          char_length(clave_idempotencia) BETWEEN 16 AND 128
          AND clave_idempotencia ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'
        )
      )
    );

    CREATE UNIQUE INDEX uq_test_pedidos_usuario_key
      ON pedidos (usuario_id, clave_idempotencia)
      WHERE clave_idempotencia IS NOT NULL;

    CREATE TABLE entregas (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      pedido_id UUID NOT NULL UNIQUE REFERENCES pedidos(id),
      repartidor_nombre TEXT,
      repartidor_telefono TEXT,
      latitud_actual NUMERIC,
      longitud_actual NUMERIC,
      tiempo_estimado_min INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE pedido_detalles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      pedido_id UUID NOT NULL REFERENCES pedidos(id),
      producto_id UUID NOT NULL REFERENCES productos(id),
      cantidad INTEGER NOT NULL CHECK (cantidad > 0),
      precio_unitario NUMERIC(10, 2) NOT NULL,
      subtotal NUMERIC(10, 2) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE pagos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      pedido_id UUID NOT NULL UNIQUE REFERENCES pedidos(id),
      metodo_pago TEXT NOT NULL,
      estado_pago TEXT NOT NULL,
      monto_efectivo_cliente NUMERIC(10, 2) NOT NULL,
      cambio_a_entregar NUMERIC(10, 2) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  process.env.INVENTORY_CONTROL_ENABLED = "true";
}

async function closeConnections(): Promise<void> {
  await testPool?.end();
  testPool = null;

  if (adminPool && testSchema) {
    await adminPool.query(
      `DROP SCHEMA IF EXISTS "${testSchema}" CASCADE`
    );
    testSchema = null;
  }

  await adminPool?.end();
  adminPool = null;
}

async function createProduct(stock: number): Promise<string> {
  const id = randomUUID();
  await testPool!.query(
    `
    INSERT INTO productos (id, nombre, precio, precio_oferta, stock)
    VALUES ($1, 'Producto de integración', 10.00, NULL, $2)
    `,
    [id, stock]
  );
  return id;
}

async function createBuyer(productId: string): Promise<CrearPedidoInput> {
  const usuarioId = randomUUID();
  const direccionId = randomUUID();

  await testPool!.query(
    `INSERT INTO users (id, name, telefono) VALUES ($1, 'Comprador prueba', '70000000')`,
    [usuarioId]
  );
  await testPool!.query(
    `
    INSERT INTO direcciones (
      id, usuario_id, nombre, direccion, referencia, principal
    ) VALUES ($1, $2, 'Casa', 'Dirección de prueba', NULL, TRUE)
    `,
    [direccionId, usuarioId]
  );
  await testPool!.query(
    `INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES ($1, $2, 1)`,
    [usuarioId, productId]
  );

  return {
    usuarioId,
    direccionId,
    metodoPago: "EFECTIVO",
    montoEfectivoCliente: "20.00",
    claveIdempotencia: `checkout_${randomUUID()}`,
  };
}

async function countRows(table: "pedidos", usuarioId: string) {
  const result = await testPool!.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM ${table} WHERE usuario_id = $1`,
    [usuarioId]
  );

  return Number(result.rows[0]?.total ?? 0);
}

test("concurrencia e idempotencia de pedidos en PostgreSQL aislado", async (t) => {
  if (!connectionString) {
    t.skip(
      `Configura TROVIA_TEST_DATABASE_URL hacia localhost/${REQUIRED_DATABASE}; no se abrió ninguna conexión.`
    );
    return;
  }

  let pedidoService: typeof import("../../src/services/pedido.service.js");

  try {
    await prepareIsolatedSchema();
    pedidoService = await import("../../src/services/pedido.service.js");
  } catch {
    await closeConnections();
    throw new Error(
      "No se pudo preparar el esquema PostgreSQL temporal de integración."
    );
  }

  try {
    await t.test("dos usuarios no venden la última unidad", async () => {
      const productId = await createProduct(1);
      const buyerA = await createBuyer(productId);
      const buyerB = await createBuyer(productId);

      const results = await Promise.allSettled([
        pedidoService.crearPedido(buyerA, testPool!),
        pedidoService.crearPedido(buyerB, testPool!),
      ]);

      assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
      assert.equal(results.filter((result) => result.status === "rejected").length, 1);

      const stock = await testPool!.query<{ stock: number }>(
        "SELECT stock FROM productos WHERE id = $1",
        [productId]
      );
      const orders = await testPool!.query<{ total: string }>(
        "SELECT COUNT(*)::text AS total FROM pedidos WHERE usuario_id = ANY($1::uuid[])",
        [[buyerA.usuarioId, buyerB.usuarioId]]
      );

      assert.equal(stock.rows[0]?.stock, 0);
      assert.equal(Number(orders.rows[0]?.total), 1);
    });

    await t.test("dos solicitudes simultáneas del mismo checkout devuelven un pedido", async () => {
      const productId = await createProduct(3);
      const buyer = await createBuyer(productId);

      const results = await Promise.all([
        pedidoService.crearPedido(buyer, testPool!),
        pedidoService.crearPedido(buyer, testPool!),
      ]);

      assert.equal(results[0].pedido.id, results[1].pedido.id);
      assert.deepEqual(
        results.map((result) => result.replayed).sort(),
        [false, true]
      );
      assert.equal(await countRows("pedidos", buyer.usuarioId), 1);

      const details = await testPool!.query<{ total: string }>(
        `
        SELECT COUNT(*)::text AS total
        FROM pedido_detalles pd
        INNER JOIN pedidos p ON p.id = pd.pedido_id
        WHERE p.usuario_id = $1
        `,
        [buyer.usuarioId]
      );
      assert.equal(Number(details.rows[0]?.total), 1);
    });

    await t.test("una clave nueva permite una compra nueva", async () => {
      const productId = await createProduct(3);
      const buyer = await createBuyer(productId);
      const first = await pedidoService.crearPedido(buyer, testPool!);

      await testPool!.query(
        `INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES ($1, $2, 1)`,
        [buyer.usuarioId, productId]
      );

      const second = await pedidoService.crearPedido(
        { ...buyer, claveIdempotencia: `checkout_${randomUUID()}` },
        testPool!
      );

      assert.notEqual(first.pedido.id, second.pedido.id);
      assert.equal(await countRows("pedidos", buyer.usuarioId), 2);
    });

    await t.test("cancelaciones simultáneas restituyen el stock una sola vez", async () => {
      const productId = await createProduct(2);
      const buyer = await createBuyer(productId);
      const created = await pedidoService.crearPedido(buyer, testPool!);

      const results = await Promise.allSettled([
        pedidoService.cancelarPedido(created.pedido.id, buyer.usuarioId, testPool!),
        pedidoService.cancelarPedido(created.pedido.id, buyer.usuarioId, testPool!),
      ]);

      assert.equal(results.filter((result) => result.status === "fulfilled").length, 2);
      assert.equal(results[0].status, "fulfilled");
      assert.equal(results[1].status, "fulfilled");
      if (results[0].status === "fulfilled" && results[1].status === "fulfilled") {
        assert.equal(results[0].value.id, results[1].value.id);
        assert.equal(results[0].value.estado, "CANCELADO");
        assert.equal(results[1].value.estado, "CANCELADO");
      }

      const state = await testPool!.query<{
        stock: number;
        estado: string;
        inventario_descontado: boolean;
      }>(
        `
        SELECT p.stock, pe.estado, pe.inventario_descontado
        FROM productos p
        CROSS JOIN pedidos pe
        WHERE p.id = $1 AND pe.id = $2
        `,
        [productId, created.pedido.id]
      );

      assert.equal(state.rows[0]?.stock, 2);
      assert.equal(state.rows[0]?.estado, "CANCELADO");
      assert.equal(state.rows[0]?.inventario_descontado, false);
    });

    await t.test("un fallo posterior al descuento revierte toda la transacción", async () => {
      const productId = await createProduct(1);
      const buyer = await createBuyer(productId);

      await testPool!.query(`
        CREATE FUNCTION fail_test_detail_insert() RETURNS trigger
        LANGUAGE plpgsql AS $$
        BEGIN
          IF NEW.producto_id::text = TG_ARGV[0] THEN
            RAISE EXCEPTION 'forced integration failure';
          END IF;
          RETURN NEW;
        END;
        $$;
        CREATE TRIGGER fail_test_detail_insert
          BEFORE INSERT ON pedido_detalles
          FOR EACH ROW EXECUTE FUNCTION fail_test_detail_insert('${productId}');
      `);

      await assert.rejects(
        pedidoService.crearPedido(buyer, testPool!),
        /forced integration failure/
      );

      const state = await testPool!.query<{ stock: number; orders: string }>(
        `
        SELECT
          p.stock,
          (SELECT COUNT(*)::text FROM pedidos WHERE usuario_id = $2) AS orders
        FROM productos p
        WHERE p.id = $1
        `,
        [productId, buyer.usuarioId]
      );

      assert.equal(state.rows[0]?.stock, 1);
      assert.equal(Number(state.rows[0]?.orders), 0);
    });

    await t.test("un reintento tras perder la respuesta recupera el pedido confirmado", async () => {
      const productId = await createProduct(2);
      const buyer = await createBuyer(productId);
      const firstAttempt = pedidoService.crearPedido(buyer, testPool!).then(() => {
        throw new Error("Simulated client timeout after server commit");
      });

      await assert.rejects(firstAttempt, /Simulated client timeout/);
      const retry = await pedidoService.crearPedido(buyer, testPool!);

      assert.equal(retry.replayed, true);
      assert.equal(await countRows("pedidos", buyer.usuarioId), 1);
    });
  } finally {
    await closeConnections();
  }
});
