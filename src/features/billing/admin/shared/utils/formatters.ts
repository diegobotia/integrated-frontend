export function getEntidadSigla(razonSocial: string): string {
  const tokens = razonSocial
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return "ENT";
  }

  return tokens
    .slice(0, 3)
    .map((token) => token[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatCurrencyCop(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}
