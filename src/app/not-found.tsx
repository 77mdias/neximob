import Link from "next/link";
import { Grito, Objeto } from "@/features/conta/cenas-conta";
import { TelaAviso } from "@/features/conta/tela-conta";

export default function NotFoundPage() {
  return (
    <TelaAviso cena={<Objeto nome="calculadora" nota="404" />}>
      <Grito como="h1" linhas={["Este endereço", "não existe."]} />
      <p className="tc-apoio">Confira se o link está completo ou volte para o painel do escritório.</p>
      <div className="lp-acoes">
        <Link href="/" className="lp-botao">
          Ir para o painel
        </Link>
      </div>
    </TelaAviso>
  );
}
