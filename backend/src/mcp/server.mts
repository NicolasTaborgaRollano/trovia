import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { Pool, type PoolClient } from "pg";
import { z } from "zod/v4";

import { formatDatabaseFailure } from "./database-errors.mjs";
import {
  SqlPolicyError,
  validateDmlStatement,
  validateReadQuery,
  type SqlParameter,
} from "./sql-guard.mjs";

const REQUIRED_DB_USER = "trovia_codex";
const STATEMENT_TIMEOUT_MS = 7_000;
const LOCK_TIMEOUT_MS = 2_000;
const DEFAULT_MAX_ROWS = 100;
const MAX_ROWS = 500;
const MAX_RESULT_BYTES = 512_000;

type DatabaseEnvironment = {
  DB_HOST: string;
  DB_PORT: number;
  DB_NAME: string;
  DB_USER: typeof REQUIRED_DB_USER;
  DB_PASSWORD: string;
};

const parameterSchema = z.union([
  z.string().max(64_000),
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

const queryInputSchema = z.object({
  sql: z.string().min(1).max(20_000),
  parameters: z.array(parameterSchema).max(100).default([]),
  maxRows: z.number().int().min(1).max(MAX_ROWS).default(DEFAULT_MAX_ROWS),
});

const executeInputSchema = z.object({
  sql: z.string().min(1).max(20_000),
  parameters: z.array(parameterSchema).max(100),
});

function readDatabaseEnvironment(): DatabaseEnvironment | null {
  const host = process.env.DB_HOST;
  const portValue = process.env.DB_PORT;
  const name = process.env.DB_NAME;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const port = Number(portValue);

  if (
    !host?.trim() ||
    !portValue ||
    !/^\d+$/.test(portValue) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65_535 ||
    !name?.trim() ||
    user !== REQUIRED_DB_USER ||
    password === undefined ||
    password.length === 0
  ) {
    return null;
  }

  return {
    DB_HOST: host,
    DB_PORT: port,
    DB_NAME: name,
    DB_USER: REQUIRED_DB_USER,
    DB_PASSWORD: password,
  };
}

function logDatabaseFailure(error: unknown): void {
  console.error(
    `[trovia-mcp] ${formatDatabaseFailure("Database operation", error)}`,
  );
}

function toolError(message: string) {
  const output = { error: message };
  return {
    isError: true,
    content: [{ type: "text" as const, text: JSON.stringify(output) }],
    structuredContent: output,
  };
}

function toolSuccess(output: Record<string, unknown>) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(output) }],
    structuredContent: output,
  };
}

function serializeRows(rows: unknown[]): string | null {
  try {
    const serialized = JSON.stringify(rows);
    return typeof serialized === "string" ? serialized : null;
  } catch {
    return null;
  }
}

function limitOutputRows(
  rows: unknown[],
  maxRows: number,
): { rows: unknown[]; truncated: boolean } {
  let limitedRows = rows.slice(0, maxRows);
  let truncated = rows.length > maxRows;

  while (limitedRows.length > 0) {
    const serialized = serializeRows(limitedRows);
    if (serialized && Buffer.byteLength(serialized, "utf8") <= MAX_RESULT_BYTES) {
      return { rows: limitedRows, truncated };
    }

    limitedRows = limitedRows.slice(0, Math.floor(limitedRows.length / 2));
    truncated = true;
  }

  return { rows: [], truncated: truncated || rows.length > 0 };
}

async function rollbackQuietly(client: PoolClient): Promise<void> {
  try {
    await client.query("ROLLBACK");
  } catch {
    // The original database error is reported without exposing query or parameter data.
  }
}

function createMcpServer(pool: Pool): McpServer {
  const server = new McpServer({
    name: "trovia-postgresql",
    version: "1.0.0",
  });

  server.registerTool(
    "db_query",
    {
      title: "Consultar PostgreSQL Trovia",
      description:
        "Ejecuta una sola consulta SELECT o WITH de solo lectura, con parámetros PostgreSQL separados y límite de filas. Usa exclusivamente consultas necesarias para la tarea.",
      inputSchema: queryInputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async ({ sql, parameters, maxRows }) => {
      let boundedSql: string;
      try {
        boundedSql = validateReadQuery(sql, parameters, maxRows);
      } catch (error) {
        if (error instanceof SqlPolicyError) return toolError(error.message);
        return toolError("The SQL request could not be validated.");
      }

      let client: PoolClient | undefined;
      let transactionStarted = false;

      try {
        client = await pool.connect();
        await client.query("BEGIN READ ONLY");
        transactionStarted = true;
        await client.query(`SET LOCAL statement_timeout = '${STATEMENT_TIMEOUT_MS}ms'`);
        await client.query("SET LOCAL search_path = pg_catalog, public");

        const result = await client.query({
          text: boundedSql,
          values: parameters,
        });

        await client.query("COMMIT");
        transactionStarted = false;

        const limited = limitOutputRows(result.rows, maxRows);
        return toolSuccess({
          rows: limited.rows,
          rowCount: limited.rows.length,
          truncated: limited.truncated,
        });
      } catch (error) {
        if (client && transactionStarted) await rollbackQuietly(client);
        logDatabaseFailure(error);
        return toolError(formatDatabaseFailure("The read-only database query", error));
      } finally {
        client?.release();
      }
    },
  );

  server.registerTool(
    "db_execute",
    {
      title: "Modificar datos de PostgreSQL Trovia",
      description:
        "Ejecuta una sola sentencia parametrizada INSERT, UPDATE o DELETE. Esta herramienta modifica datos reales. Codex debe explicar qué registros pretende afectar y solicitar aprobación explícita del usuario antes de llamarla; las validaciones del servidor no sustituyen esa aprobación. No permite cambios de esquema ni administración de PostgreSQL.",
      inputSchema: executeInputSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: false,
      },
    },
    async ({ sql, parameters }) => {
      let mayReturnRows = false;
      try {
        const validation = validateDmlStatement(sql, parameters);
        mayReturnRows = validation.mayReturnRows;
      } catch (error) {
        if (error instanceof SqlPolicyError) return toolError(error.message);
        return toolError("The SQL request could not be validated.");
      }

      let client: PoolClient | undefined;
      let transactionStarted = false;

      try {
        client = await pool.connect();
        await client.query("BEGIN");
        transactionStarted = true;
        await client.query(`SET LOCAL statement_timeout = '${STATEMENT_TIMEOUT_MS}ms'`);
        await client.query(`SET LOCAL lock_timeout = '${LOCK_TIMEOUT_MS}ms'`);
        await client.query("SET LOCAL search_path = pg_catalog, public");

        const result = await client.query({
          text: sql,
          values: parameters as SqlParameter[],
        });

        await client.query("COMMIT");
        transactionStarted = false;

        const output: Record<string, unknown> = {
          rowsAffected: result.rowCount ?? result.rows.length,
        };

        if (mayReturnRows) {
          const limited = limitOutputRows(result.rows, MAX_ROWS);
          output.rows = limited.rows;
          output.rowsTruncated = limited.truncated;
        }

        return toolSuccess(output);
      } catch (error) {
        if (client && transactionStarted) await rollbackQuietly(client);
        logDatabaseFailure(error);
        return toolError(
          `${formatDatabaseFailure("The data change", error).replace(/\.$/, "")} and was rolled back when possible.`,
        );
      } finally {
        client?.release();
      }
    },
  );

  return server;
}

const databaseEnvironment = readDatabaseEnvironment();

if (!databaseEnvironment) {
  console.error("[trovia-mcp] Required database configuration is invalid or incomplete.");
  process.exitCode = 1;
} else {
  const pool = new Pool({
    host: databaseEnvironment.DB_HOST,
    port: databaseEnvironment.DB_PORT,
    database: databaseEnvironment.DB_NAME,
    user: databaseEnvironment.DB_USER,
    password: databaseEnvironment.DB_PASSWORD,
    max: 1,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 10_000,
    application_name: "trovia-codex-mcp",
  });

  pool.on("error", (error) => logDatabaseFailure(error));

  const stdioHandle = serveStdio(() => createMcpServer(pool));
  let isShuttingDown = false;

  const shutdown = (): void => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    void (async () => {
      try {
        await stdioHandle.close();
      } catch {
        console.error("[trovia-mcp] MCP transport shutdown failed.");
      }

      try {
        await pool.end();
      } catch {
        console.error("[trovia-mcp] Database pool shutdown failed.");
      }
    })();
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  process.stdin.once("end", shutdown);
}
