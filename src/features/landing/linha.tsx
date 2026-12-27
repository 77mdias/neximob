import type { ReactNode } from "react";

/** Linha de manchete com máscara: o texto entra e sai por dentro dela. */
export function Linha({ children }: { children: ReactNode }) {
  return (
    <span className="lp-mascara">
      <span className="lp-linha">{children}</span>
    </span>
  );
}
