export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("record");
  return value as Record<string, unknown>;
}

export function rows(value: unknown) {
  return Array.isArray(value) ? value.map(record) : [];
}

export function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function required(value: unknown) {
  const result = text(value);
  if (!result) throw Error("missing field");
  return result;
}
