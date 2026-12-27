"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Grito, Objeto } from "@/features/conta/cenas-conta";
import { TelaAviso } from "@/features/conta/tela-conta";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Erro na interface Neximob:", error.message);
  }, [error]);

  return (
    <TelaAviso cena={<Objeto nome="calculadora" nota="ERRO" />}>
      <Grito como="h1" linhas={["Algo travou", "por aqui."]} />
      <p className="tc-apoio">
        Seus registros salvos continuam intactos. Tente carregar esta tela de novo ou volte para o painel.
      </p>
      <div className="lp-acoes">
        <button type="button" onClick={reset} className="lp-botao">
          Tentar novamente
        </button>
        <Link href="/" className="lp-texto-link">
          Voltar para o painel
        </Link>
      </div>
    </TelaAviso>
  );
}
