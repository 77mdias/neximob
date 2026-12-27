import Link from "next/link";
import type { ReactNode } from "react";
import "@/features/landing/landing.css";
import "./tela-conta.css";

/** Cor do campo da cena: a mesma que a landing dá a cada momento do mês. */
type Tom = "areia" | "amarelo" | "vinho" | "oliva" | "verde";

function Marca({ tom }: { tom: Tom }) {
  const fundoClaro = tom === "areia" || tom === "amarelo";
  return (
    <header className="tc-topo">
      <Link href="/" aria-label="Neximob, início">
        <img
          src={fundoClaro ? "/brand/logo-horizontal.svg" : "/brand/logo-horizontal-dark.svg"}
          alt=""
          width={216}
          height={44}
        />
      </Link>
    </header>
  );
}

/** Moldura das telas de conta: a cena da landing de um lado, o formulário do outro. */
export function TelaConta({ tom, cena, children }: { tom: Tom; cena: ReactNode; children: ReactNode }) {
  return (
    <div className="lp tc" data-tom={tom}>
      <Marca tom={tom} />
      <div className="tc-cena">{cena}</div>
      <main id="conteudo-principal" className="tc-ficha">
        {children}
      </main>
      <footer className="tc-rodape">
        <Link href="/termos">Termos de Uso</Link>
        <Link href="/privacidade">Política de Privacidade</Link>
      </footer>
    </div>
  );
}

/** Tela cheia de aviso (endereço que não existe, erro inesperado), sem formulário. */
export function TelaAviso({ cena, children }: { cena: ReactNode; children: ReactNode }) {
  return (
    <div className="lp tc tc-inteira" data-tom="vinho">
      <Marca tom="vinho" />
      <main id="conteudo-principal" className="tc-cena">
        {cena}
        {children}
      </main>
    </div>
  );
}
