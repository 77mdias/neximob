/** Destino depois do login. Só aceita endereço do próprio app: `/\site.com` e parecidos voltam para a raiz. */
export function urlDoProximoCaminho(caminho: string | null, base: string): URL {
  const raiz = new URL("/", base);
  if (!caminho?.startsWith("/") || !URL.canParse(caminho, base)) return raiz;
  const destino = new URL(caminho, base);
  return destino.origin === raiz.origin ? destino : raiz;
}
