import type { ReactNode } from "react";
import { OBJETOS } from "@/features/landing/conteudo";
import { Linha } from "@/features/landing/linha";
import { diaDoMesIso, formatarDiaMes, nomeMesMinusculo, parseAnoMes } from "@/lib/dates";

/** Objeto da mesa da landing. A posição de cada um vem da classe `tc-<nome>`. */
export function Objeto({ nome, nota }: { nome: (typeof OBJETOS)[number]["nome"]; nota?: ReactNode }) {
  const { largura, altura } = OBJETOS.find((objeto) => objeto.nome === nome)!;
  return (
    <div className={`lp-objeto tc-objeto tc-${nome}`} aria-hidden="true">
      <div className="lp-objeto-queda">
        <img src={`/landing/${nome}.webp`} alt="" width={largura} height={altura} />
        {nota ? <span>{nota}</span> : null}
      </div>
    </div>
  );
}

export function Grito({ linhas, como: Tag = "p" }: { linhas: readonly [string, string]; como?: "p" | "h1" }) {
  return (
    <Tag className="lp-grito tc-grito">
      <Linha>{linhas[0]} </Linha>
      <Linha>{linhas[1]}</Linha>
    </Tag>
  );
}

/** Entrar: o dia de hoje, na mesma régua do mês que a landing conta. */
export function CenaHoje({ hojeIso }: { hojeIso: string }) {
  const hoje = diaDoMesIso(hojeIso);
  const { ano, mes } = parseAnoMes(hojeIso);
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();

  return (
    <>
      <div className="tc-foto">
        <img src="/landing/fim.webp" alt="" width={2200} height={1238} />
      </div>
      <Objeto nome="postit" nota={hoje <= 20 ? "DAS dia 20!!" : "O DAS já foi?"} />
      <p className="tc-hoje">
        <span className="lp-oculto">Dia </span>
        <span className="tc-dia">{hoje}</span>{" "}
        <span className="lp-grito tc-grito">
          <Linha>de {nomeMesMinusculo(hojeIso)}. </Linha>
          <Linha>Quem já pagou?</Linha>
        </span>
      </p>
      <div
        className="tc-regua"
        style={{ gridTemplateColumns: `repeat(${diasNoMes}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        {Array.from({ length: diasNoMes }, (_, i) => (
          <span key={i} data-hoje={i + 1 === hoje || undefined}>
            {i + 1}
          </span>
        ))}
      </div>
    </>
  );
}

/**
 * Criar conta e primeiros passos: o lembrete que o cliente recebe, escrito com o que a pessoa digita.
 * Remetente, assunto e texto são os do envio real (montarRemetente e texto_padrao_regua).
 */
export function CenaLembrete({ nome, chavePix, mesIso }: { nome: string; chavePix?: string; mesIso: string }) {
  const vencimento = `${mesIso.slice(0, 7)}-10`;
  return (
    <>
      <Grito linhas={["O lembrete sai", "com o seu nome."]} />
      <p className="tc-apoio">É isto que o seu cliente recebe. Preencha o formulário e veja a mensagem mudar.</p>
      <Objeto nome="caderno" />
      <div className="lp-email tc-email">
        <div>
          <span>
            De: <mark>{nome.trim().slice(0, 60) || "Seu escritório"}</mark> via Neximob
          </span>
          <strong>Lembrete: honorário de {nomeMesMinusculo(mesIso)}</strong>
        </div>
        <p>
          Olá, Cida! Passando para lembrar que o honorário de {nomeMesMinusculo(mesIso)}, no valor de R$ 350,00, vence em{" "}
          {formatarDiaMes(vencimento)}. Para pagar por Pix, use a chave{" "}
          <mark>{chavePix?.trim() || "pix@seuescritorio.com.br"}</mark>. Obrigado!
        </p>
      </div>
      <Objeto nome="caneta" />
    </>
  );
}

/** Esqueci a senha e nova senha: o mesmo recado, que aparece riscado quando o assunto se resolve. */
export function CenaRecado({
  linhas,
  apoio,
  riscado = false,
}: {
  linhas: readonly [string, string];
  apoio: string;
  riscado?: boolean;
}) {
  const recado = "qual era a senha mesmo?";
  return (
    <>
      <Grito linhas={linhas} />
      <p className="tc-apoio tc-apoio-base">{apoio}</p>
      <Objeto nome="postit" nota={riscado ? <s>{recado}</s> : recado} />
    </>
  );
}

/** Confirmar e-mail: a mensagem chegando no celular, com o assunto real (supabase/config.toml). */
export function CenaCelular() {
  return (
    <>
      <Grito linhas={["Falta um toque", "no seu e-mail."]} />
      <p className="tc-apoio tc-apoio-base">
        Procure pelo assunto “Confirme o seu e-mail no Neximob” e olhe também a caixa de spam. O link vale por 1 hora.
      </p>
      <Objeto nome="celular" nota="Confirme o seu e-mail no Neximob" />
    </>
  );
}

/** Segundo passo: o primeiro cliente sai do caderno. */
export function CenaCaderno({ linhas, apoio }: { linhas: readonly [string, string]; apoio: string }) {
  return (
    <div className="tc-caderno-aberto">
      <Grito linhas={linhas} />
      <p className="tc-apoio">{apoio}</p>
      <Objeto nome="caderno" />
    </div>
  );
}
