import {
  parse,
  toSql,
  type Statement,
} from "pgsql-ast-parser";

export type SqlParameter = string | number | boolean | null;

type AstNode = Record<string, unknown> & { type?: string };

export class SqlPolicyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SqlPolicyError";
  }
}

const MAX_SQL_LENGTH = 20_000;
const MAX_PARAMETERS = 100;

const READ_ROOT_TYPES = new Set([
  "select",
  "with",
  "with recursive",
]);

const DML_ROOT_TYPES = new Set(["insert", "update", "delete"]);

const FORBIDDEN_NESTED_TYPES = new Set([
  "insert",
  "update",
  "delete",
  "truncate table",
  "create table",
  "create sequence",
  "create index",
  "create extension",
  "create view",
  "create materialized view",
  "create schema",
  "create function",
  "alter table",
  "alter index",
  "alter sequence",
  "alter enum",
  "drop",
  "drop function",
  "refresh materialized view",
  "comment",
  "set global",
  "set timezone",
  "set names",
  "prepare",
  "deallocate",
  "do",
  "raise",
  "begin",
  "start transaction",
  "commit",
  "rollback",
  "transaction",
  "tablespace",
]);

const SAFE_FUNCTIONS = new Set([
  "abs",
  "array_agg",
  "avg",
  "btrim",
  "ceil",
  "ceiling",
  "char_length",
  "coalesce",
  "concat",
  "concat_ws",
  "count",
  "current_database",
  "date_part",
  "date_trunc",
  "floor",
  "greatest",
  "json_agg",
  "json_build_object",
  "jsonb_agg",
  "jsonb_build_object",
  "least",
  "length",
  "lower",
  "ltrim",
  "max",
  "min",
  "now",
  "nullif",
  "octet_length",
  "round",
  "rtrim",
  "string_agg",
  "sum",
  "to_char",
  "to_date",
  "to_timestamp",
  "trim",
  "upper",
  "version",
]);

// pgsql-ast-parser represents CURRENT_USER as a keyword expression, not a call.
const SAFE_KEYWORDS = new Set(["current_user"]);

const SAFE_RETURNING_COLUMN_NAME =
  /^(?:id|[a-z0-9_]*_id|estado|status|activo|stock|precio|precio_oferta|created_at|updated_at)$/i;

function isRecord(value: unknown): value is AstNode {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseOneStatement(sql: string): Statement {
  if (sql.trim().length === 0 || sql.length > MAX_SQL_LENGTH) {
    throw new SqlPolicyError("SQL is empty or exceeds the maximum length.");
  }

  let statements: Statement[];
  try {
    statements = parse(sql);
  } catch {
    throw new SqlPolicyError("SQL could not be parsed safely.");
  }

  if (statements.length !== 1) {
    throw new SqlPolicyError("Exactly one SQL statement is allowed.");
  }

  return statements[0];
}

function collectNodes(root: unknown): AstNode[] {
  const nodes: AstNode[] = [];
  const visited = new WeakSet<object>();

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry);
      return;
    }

    if (!isRecord(value) || visited.has(value)) return;
    visited.add(value);
    nodes.push(value);

    for (const child of Object.values(value)) visit(child);
  };

  visit(root);
  return nodes;
}

function validateFunctions(root: unknown): void {
  const visit = (value: unknown, inFromClause = false): void => {
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry, inFromClause);
      return;
    }

    if (!isRecord(value)) return;

    const nodeType = value.type;
    const nestedFromClause = nodeType === "select" ? false : inFromClause;

    if (nodeType === "keyword" && typeof value.keyword === "string") {
      const keyword = value.keyword.toLowerCase();
      if (keyword === "current_user" && !SAFE_KEYWORDS.has(keyword)) {
        throw new SqlPolicyError(
          "Only allowlisted read-safe PostgreSQL functions are allowed.",
        );
      }
    }

    if (nodeType === "call") {
      if (nestedFromClause) {
        throw new SqlPolicyError("Table-valued function calls are not allowed.");
      }

      const functionName = value.function;
      if (!isRecord(functionName) || typeof functionName.name !== "string") {
        throw new SqlPolicyError("Unrecognized function calls are not allowed.");
      }

      const normalizedName = functionName.name.toLowerCase();
      const schema =
        typeof functionName.schema === "string"
          ? functionName.schema.toLowerCase()
          : undefined;

      if (
        !SAFE_FUNCTIONS.has(normalizedName) ||
        (schema !== undefined && schema !== "pg_catalog")
      ) {
        throw new SqlPolicyError(
          "Only allowlisted read-safe PostgreSQL functions are allowed.",
        );
      }
    }

    if (nodeType === "substring" || nodeType === "overlay") {
      if (nestedFromClause) {
        throw new SqlPolicyError("Function expressions in FROM are not allowed.");
      }
    }

    for (const [key, child] of Object.entries(value)) {
      visit(child, key === "from" ? true : nestedFromClause);
    }
  };

  visit(root);
}

function validateNoNestedWritesOrLocks(root: unknown): void {
  const nodes = collectNodes(root);

  for (const node of nodes) {
    if (node !== root && typeof node.type === "string" && FORBIDDEN_NESTED_TYPES.has(node.type)) {
      throw new SqlPolicyError("Nested writes and administrative SQL are not allowed.");
    }

    if (node.type === "select" && Object.hasOwn(node, "for")) {
      throw new SqlPolicyError("Row-locking SELECT clauses are not allowed.");
    }
  }
}

export function validateParameters(
  statement: Statement,
  parameters: readonly unknown[],
  requireAtLeastOne = false,
): asserts parameters is readonly SqlParameter[] {
  if (!Array.isArray(parameters) || parameters.length > MAX_PARAMETERS) {
    throw new SqlPolicyError("The parameter list is invalid or too large.");
  }

  if (
    parameters.some(
      (parameter) =>
        parameter !== null &&
        typeof parameter !== "string" &&
        typeof parameter !== "boolean" &&
        !(typeof parameter === "number" && Number.isFinite(parameter)),
    )
  ) {
    throw new SqlPolicyError("Parameters must be strings, finite numbers, booleans, or null.");
  }

  const referencedNumbers = new Set<number>();
  for (const node of collectNodes(statement)) {
    if (node.type !== "parameter") continue;

    if (typeof node.name !== "string" || !/^\$[1-9]\d*$/.test(node.name)) {
      throw new SqlPolicyError("Only positional PostgreSQL parameters are allowed.");
    }

    const parameterNumber = Number(node.name.slice(1));
    if (!Number.isSafeInteger(parameterNumber) || parameterNumber > MAX_PARAMETERS) {
      throw new SqlPolicyError("The query references an unsupported parameter index.");
    }
    referencedNumbers.add(parameterNumber);
  }

  const highestParameter = referencedNumbers.size
    ? Math.max(...referencedNumbers)
    : 0;

  for (let index = 1; index <= highestParameter; index += 1) {
    if (!referencedNumbers.has(index)) {
      throw new SqlPolicyError("PostgreSQL parameter indexes must be contiguous from $1.");
    }
  }

  if (
    highestParameter !== parameters.length ||
    (requireAtLeastOne && highestParameter === 0)
  ) {
    throw new SqlPolicyError(
      requireAtLeastOne
        ? "Data changes must use at least one separate SQL parameter."
        : "The number of supplied parameters must match the SQL placeholders.",
    );
  }
}

function renderStatement(statement: Statement): string {
  try {
    return toSql.statement(statement).trim();
  } catch {
    throw new SqlPolicyError("SQL syntax cannot be normalized safely.");
  }
}

function applyReadRowLimit(statement: Statement, limitValue: number): void {
  const node = statement as AstNode;

  if (node.type === "with" || node.type === "with recursive") {
    if (!isRecord(node.in)) {
      throw new SqlPolicyError("The final WITH query cannot be limited safely.");
    }
    applyReadRowLimit(node.in as Statement, limitValue);
    return;
  }

  if (node.type !== "select") {
    throw new SqlPolicyError("This SELECT form cannot be limited safely.");
  }

  const existingLimit = isRecord(node.limit) ? node.limit : {};
  const currentLimit = existingLimit.limit;
  const cap = { type: "integer", value: limitValue };

  if (currentLimit === undefined || currentLimit === null) {
    existingLimit.limit = cap;
  } else {
    existingLimit.limit = {
      type: "call",
      function: { name: "least" },
      args: [
        {
          type: "call",
          function: { name: "coalesce" },
          args: [currentLimit, cap],
        },
        cap,
      ],
    };
  }

  node.limit = existingLimit;
}

export function validateReadQuery(
  sql: string,
  parameters: readonly unknown[],
  maxRows: number,
): string {
  const statement = parseOneStatement(sql);
  const rootType = (statement as AstNode).type;

  if (typeof rootType !== "string" || !READ_ROOT_TYPES.has(rootType)) {
    throw new SqlPolicyError("db_query accepts only SELECT or read-only WITH queries.");
  }

  validateNoNestedWritesOrLocks(statement);
  validateFunctions(statement);
  validateParameters(statement, parameters);

  if (!Number.isInteger(maxRows) || maxRows < 1 || maxRows > 500) {
    throw new SqlPolicyError("The requested row limit is outside the allowed range.");
  }

  applyReadRowLimit(statement, maxRows + 1);
  return renderStatement(statement);
}

export function validateDmlStatement(
  sql: string,
  parameters: readonly unknown[],
): { statement: Statement; mayReturnRows: boolean } {
  const statement = parseOneStatement(sql);
  const rootType = (statement as AstNode).type;

  if (typeof rootType !== "string" || !DML_ROOT_TYPES.has(rootType)) {
    throw new SqlPolicyError("db_execute accepts only one INSERT, UPDATE, or DELETE statement.");
  }

  if (
    (rootType === "update" || rootType === "delete") &&
    !(statement as AstNode).where
  ) {
    throw new SqlPolicyError("UPDATE and DELETE statements must include a WHERE clause.");
  }

  validateNoNestedWritesOrLocks(statement);
  validateFunctions(statement);
  validateParameters(statement, parameters, true);

  return {
    statement,
    mayReturnRows: canSafelyReturnRows(statement),
  };
}

function canSafelyReturnRows(statement: Statement): boolean {
  const returning = (statement as AstNode).returning;
  if (!Array.isArray(returning) || returning.length === 0) return false;

  return returning.every((column) => {
    if (!isRecord(column) || !isRecord(column.expr) || column.expr.type !== "ref") {
      return false;
    }

    const name = column.expr.name;
    const alias = column.alias;
    const aliasName =
      typeof alias === "string"
        ? alias
        : isRecord(alias) && typeof alias.name === "string"
          ? alias.name
          : undefined;
    return (
      typeof name === "string" &&
      SAFE_RETURNING_COLUMN_NAME.test(name) &&
      (!aliasName || SAFE_RETURNING_COLUMN_NAME.test(aliasName))
    );
  });
}
