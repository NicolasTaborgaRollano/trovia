const SQLSTATE_PATTERN = /^[0-9A-Z]{5}$/;

export function getSqlState(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("code" in error)) {
    return undefined;
  }

  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && SQLSTATE_PATTERN.test(code)
    ? code
    : undefined;
}

export function formatDatabaseFailure(context: string, error: unknown): string {
  const sqlState = getSqlState(error);
  const diagnostic = sqlState ? ` (SQLSTATE ${sqlState})` : "";
  return `${context} failed${diagnostic}.`;
}
