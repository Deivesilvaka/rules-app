export function normalizeTechnologyNames(value: unknown): unknown {
  if (!Array.isArray(value)) {
    return value;
  }

  const normalized = value.map((item) =>
    typeof item === 'string' ? item.trim().toLowerCase() : item,
  );

  return [...new Set(normalized)].filter((item) => item !== '');
}
