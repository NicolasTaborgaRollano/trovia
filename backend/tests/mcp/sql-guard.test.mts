import assert from "node:assert/strict";
import test from "node:test";

import {
  SqlPolicyError,
  validateDmlStatement,
  validateParameters,
  validateReadQuery,
} from "../../src/mcp/sql-guard.mjs";
import { formatDatabaseFailure, getSqlState } from "../../src/mcp/database-errors.mjs";

function expectPolicyError(action: () => unknown): void {
  assert.throws(action, SqlPolicyError);
}

test("adds the bounded row limit to a SELECT without an explicit LIMIT", () => {
  const sql = validateReadQuery(
    "SELECT id, nombre FROM productos WHERE id = $1 ORDER BY nombre; -- comentario final",
    [7],
    25,
  );

  assert.match(sql, /LIMIT \(26\)$/);
  assert.match(sql, /\$1/);
  assert.match(sql, /ORDER BY nombre LIMIT/);
  assert.doesNotMatch(sql, /__trovia_mcp_rows/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
});

test("allows a read-only WITH query and safe aggregate functions", () => {
  const sql = validateReadQuery(
    "WITH activos AS (SELECT id FROM productos WHERE activo = $1) SELECT count(*) FROM activos",
    [true],
    50,
  );

  assert.match(sql, /^WITH/);
  assert.match(sql, /LIMIT \(51\)$/);
});

test("allows explicitly approved PostgreSQL metadata functions and keywords", () => {
  for (const expression of [
    "current_database()",
    "current_user",
    "version()",
  ]) {
    const sql = validateReadQuery(`SELECT ${expression} AS valor`, [], 1);
    assert.match(sql, /LIMIT \(2\)$/);
  }
});

test("accepts the public table-listing query and preserves its filters and cap", () => {
  const sql = validateReadQuery(
    `SELECT
      table_schema,
      table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
    LIMIT 100;`,
    [],
    100,
  );

  assert.match(sql, /FROM information_schema\.tables/);
  assert.match(sql, /table_schema = \('public'\)/);
  assert.match(sql, /table_type = \('BASE TABLE'\)/);
  assert.match(sql, /ORDER BY table_name/);
  assert.match(sql, /LIMIT \(least/);
  assert.match(sql, /coalesce/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
  assert.match(sql, /\(101\)/);
});

test("database diagnostics expose SQLSTATE but not the original error text", () => {
  const diagnostic = formatDatabaseFailure("The read-only database query", {
    code: "42501",
    message: "sensitive detail must not be returned",
  });

  assert.equal(diagnostic, "The read-only database query failed (SQLSTATE 42501).");
  assert.doesNotMatch(diagnostic, /sensitive detail/);
  assert.equal(getSqlState({ code: "not-a-sqlstate" }), undefined);
  assert.equal(
    formatDatabaseFailure("The read-only database query", new Error("hidden detail")),
    "The read-only database query failed.",
  );
});

test("allows safe string expressions and rejects table-valued function calls", () => {
  assert.match(
    validateReadQuery("SELECT substring(nombre from 1 for 2) FROM productos", [], 10),
    /LIMIT \(11\)$/,
  );
  expectPolicyError(() =>
    validateReadQuery("SELECT * FROM generate_series(1, 10)", [], 10),
  );
});

test("caps an existing parameterized LIMIT without losing ORDER BY", () => {
  const sql = validateReadQuery(
    "SELECT id FROM productos ORDER BY id LIMIT $1",
    [10_000],
    20,
  );

  assert.match(sql, /ORDER BY id LIMIT \(least/);
  assert.match(sql, /coalesce/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
  assert.match(sql, /\$1/);
  assert.match(sql, /\(21\)/);
});

test("caps LIMIT 10 by the server row maximum without schema-qualified expressions", () => {
  const sql = validateReadQuery("SELECT id FROM productos LIMIT 10", [], 10);

  assert.match(sql, /LIMIT \(least/);
  assert.match(sql, /coalesce/);
  assert.match(sql, /\(10\)/);
  assert.match(sql, /\(11\)/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
});

test("caps a LIMIT above the maximum rows permitted by the MCP request", () => {
  const sql = validateReadQuery("SELECT id FROM productos LIMIT 999999", [], 500);

  assert.match(sql, /LIMIT \(least/);
  assert.match(sql, /\(999999\)/);
  assert.match(sql, /\(501\)/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
});

test("preserves LIMIT 0", () => {
  const sql = validateReadQuery("SELECT id FROM productos LIMIT 0", [], 10);

  assert.match(sql, /LIMIT \(least/);
  assert.match(sql, /\(0\)/);
  assert.match(sql, /\(11\)/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
});

test("preserves ORDER BY with an explicit LIMIT", () => {
  const sql = validateReadQuery(
    "SELECT id FROM productos ORDER BY id DESC LIMIT 10",
    [],
    10,
  );

  assert.match(sql, /ORDER BY id DESC/);
  assert.match(sql, /LIMIT \(least/);
  assert.match(sql, /\(11\)/);
});

test("preserves OFFSET while capping LIMIT to the server maximum", () => {
  const sql = validateReadQuery(
    "SELECT id FROM productos ORDER BY id LIMIT 999999 OFFSET 25",
    [],
    10,
  );

  assert.match(sql, /ORDER BY id/);
  assert.match(sql, /LIMIT \(least/);
  assert.match(sql, /\(11\)/);
  assert.match(sql, /OFFSET \(25\)/);
  assert.doesNotMatch(sql, /pg_catalog\.(?:least|coalesce)/i);
});

test("rejects multiple statements in db_query", () => {
  expectPolicyError(() =>
    validateReadQuery("SELECT id FROM productos; DELETE FROM productos WHERE id = $1", [1], 10),
  );
});

test("rejects compound SELECT forms the parser cannot normalize conservatively", () => {
  expectPolicyError(() =>
    validateReadQuery("SELECT id FROM productos UNION SELECT id FROM categorias", [], 10),
  );
});

test("rejects DDL in db_query", () => {
  expectPolicyError(() => validateReadQuery("CREATE TABLE prueba (id integer)", [], 10));
});

test("rejects write statements in db_query", () => {
  expectPolicyError(() =>
    validateReadQuery("UPDATE productos SET nombre = $1 WHERE id = $2", ["x", 1], 10),
  );
});

test("rejects data-modifying CTEs in db_query", () => {
  expectPolicyError(() =>
    validateReadQuery(
      "WITH borrado AS (DELETE FROM productos WHERE id = $1 RETURNING id) SELECT * FROM borrado",
      [1],
      10,
    ),
  );
});

test("rejects dangerous functions and row-locking clauses in db_query", () => {
  expectPolicyError(() => validateReadQuery("SELECT pg_sleep(1)", [], 10));
  expectPolicyError(() => validateReadQuery("SELECT id FROM productos FOR UPDATE", [], 10));
});

test("rejects unsafe schemas even when the function name is allowlisted", () => {
  expectPolicyError(() => validateReadQuery("SELECT public.count(*) FROM productos", [], 10));
  expectPolicyError(() => validateReadQuery("SELECT public.current_database()", [], 10));
});

test("continues to reject PostgreSQL functions outside the explicit allowlist", () => {
  expectPolicyError(() =>
    validateReadQuery("SELECT current_setting('search_path')", [], 10),
  );
  expectPolicyError(() =>
    validateReadQuery("SELECT pg_read_file('/etc/passwd')", [], 10),
  );
});

test("validates positional parameters conservatively", () => {
  const parsed = validateDmlStatement(
    "INSERT INTO productos (nombre) VALUES ($1) RETURNING id",
    ["camisa"],
  );

  validateParameters(parsed.statement, ["camisa"], true);
  expectPolicyError(() =>
    validateDmlStatement("UPDATE productos SET nombre = $3 WHERE id = $1", [1, "camisa", 7]),
  );
  expectPolicyError(() =>
    validateDmlStatement("UPDATE productos SET nombre = $1 WHERE id = $1", [{ value: "x" }]),
  );
});

test("allows one parameterized INSERT, UPDATE, or DELETE", () => {
  assert.equal(
    validateDmlStatement("INSERT INTO productos (nombre) VALUES ($1) RETURNING id", ["x"])
      .mayReturnRows,
    true,
  );
  assert.equal(
    validateDmlStatement("UPDATE productos SET nombre = $1 WHERE id = $2", ["x", 1])
      .mayReturnRows,
    false,
  );
  assert.equal(
    validateDmlStatement("DELETE FROM productos WHERE id = $1 RETURNING id", [1])
      .mayReturnRows,
    true,
  );
  assert.equal(
    validateDmlStatement(
      "UPDATE productos SET nombre = $1 WHERE id = $2 RETURNING id AS user_email",
      ["x", 1],
    ).mayReturnRows,
    false,
  );
});

test("rejects DDL, reads, and multiple statements in db_execute", () => {
  expectPolicyError(() => validateDmlStatement("CREATE TABLE prueba (id integer)", []));
  expectPolicyError(() => validateDmlStatement("SELECT id FROM productos WHERE id = $1", [1]));
  expectPolicyError(() => validateDmlStatement("DELETE FROM productos", []));
  expectPolicyError(() => validateDmlStatement("UPDATE productos SET activo = false", []));
  expectPolicyError(() =>
    validateDmlStatement("DELETE FROM productos WHERE id = $1; DELETE FROM categorias WHERE id = $2", [1, 2]),
  );
  expectPolicyError(() =>
    validateDmlStatement("WITH x AS (SELECT 1) DELETE FROM productos WHERE id = $1", [1]),
  );
});
