import Link from "next/link";
import type { ReactNode } from "react";
import { VERSAO_TERMOS_ATUAL } from "@/lib/validation";
import { Rodape } from "./cenas";
import "./landing.css";

/** Termos e Privacidade, na mesma composição das dúvidas da landing. */
export function PaginaLegal({
  titulo,
  nota,
  abertura,
  secoes,
}: {
  titulo: string;
  /** Complemento ao lado da versão. */
  nota?: string;
  abertura: string;
  secoes: ReadonlyArray<{ titulo: string; texto: ReactNode }>;
}) {
  return (
    <div className="lp">
      <header className="lp-legal-topo">
        <Link href="/" aria-label="Neximob, início">
          <img src="/brand/logo-horizontal.svg" alt="" width={216} height={44} />
        </Link>
        <Link href="/entrar" className="lp-texto-link">
          Voltar ao sistema
        </Link>
      </header>
      <main id="conteudo-principal" className="lp-legal">
        <div className="lp-legal-titulo">
          <h1>{titulo}</h1>
          <p>
            Versão {VERSAO_TERMOS_ATUAL}
            {nota ? ` · ${nota}` : null}
          </p>
        </div>
        <div>
          <p className="lp-legal-abertura">{abertura}</p>
          {secoes.map((secao) => (
            <section key={secao.titulo}>
              <h2>{secao.titulo}</h2>
              <p>{secao.texto}</p>
            </section>
          ))}
        </div>
      </main>
      <Rodape />
    </div>
  );
}
