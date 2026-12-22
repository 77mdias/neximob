// Fora do arquivo "use client": a página (Server Component) chama esta função.
export type AbaPainel = "cobrancas" | "obrigacoes" | "regua";

export function normalizarAbaPainel(raw?: string | null): AbaPainel {
  if (raw === "obrigacoes" || raw === "regua") return raw;
  return "cobrancas";
}
