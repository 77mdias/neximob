import Link from "next/link";
import type { ReactNode } from "react";
import { CLIENTES, DUVIDAS, GUIAS, INDICADORES, OBJETOS, PASSOS, type Status } from "./conteudo";

function Selo({ status, children }: { status: Status; children: ReactNode }) {
  return (
    <span className="lp-selo" data-status={status}>
      {children}
    </span>
  );
}

/** Linha de manchete com máscara: o texto entra e sai por dentro dela. */
function Linha({ children }: { children: ReactNode }) {
  return (
    <span className="lp-mascara">
      <span className="lp-linha">{children}</span>
    </span>
  );
}

export function Abertura() {
  return (
    <section className="lp-abertura">
      <h1 className="lp-grito">
        <Linha>
          <span className="lp-meia">Dia 10 </span>
          <span className="lp-meia">chegou. </span>
        </Linha>
        <Linha>
          <span className="lp-meia">Quem já </span>
          <span className="lp-meia">pagou?</span>
        </Linha>
      </h1>

      <div className="lp-abertura-texto">
        <p>
          O Neximob lembra os seus clientes do honorário, mostra quem ainda deve e guarda os prazos do mês. Para o
          contador que trabalha sozinho ou em escritório pequeno.
        </p>
        <div className="lp-acoes">
          <Link href="/criar-conta" className="lp-botao">
            Criar conta
          </Link>
          <a href="#como" className="lp-texto-link">
            Ver o mês funcionando
          </a>
        </div>
      </div>

      <div className="lp-objetos" aria-hidden="true">
        {OBJETOS.map((objeto) => (
          <div key={objeto.nome} className={`lp-objeto lp-objeto-${objeto.nome}`} data-alvo={objeto.alvo}>
            <div className="lp-objeto-queda">
              <img
                src={`/landing/${objeto.nome}.webp`}
                alt=""
                width={objeto.largura}
                height={objeto.altura}
                fetchPriority="high"
              />
              {objeto.nota ? <span>{objeto.nota}</span> : null}
            </div>
          </div>
        ))}
      </div>

      <div className="lp-chegada">
        <div className="lp-chegada-texto">
          <h2>Saiu do caderno. Entrou na tela.</h2>
          <p>Quem pagou, quem falta, quanto entrou e qual guia vence primeiro. Sem abrir planilha.</p>
        </div>

        <div className="lp-painel" role="img" aria-label="Exemplo do painel do Neximob com dados fictícios">
          <p className="lp-painel-mes">
            <strong>Dezembro de 2026</strong>
            <span>faltam R$ 980,00 de 3 clientes</span>
          </p>
          <div className="lp-indicadores">
            {INDICADORES.map((item) => (
              <div key={item.id} data-pouso={item.id}>
                <span>{item.rotulo}</span>
                <strong>{item.valor}</strong>
                <span>{item.detalhe}</span>
              </div>
            ))}
          </div>
          <div className="lp-clientes">
            {CLIENTES.map((cliente, i) => (
              <div key={cliente.nome} data-pouso={`cliente-${i}`}>
                <strong>{cliente.nome}</strong>
                <span className="lp-cliente-tipo">{cliente.tipo}</span>
                <span className="lp-numero">{cliente.valor}</span>
                <Selo status={cliente.status}>{cliente.rotulo}</Selo>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Embutida({ foto }: { foto: string }) {
  return (
    <span className="lp-embutida" aria-hidden="true">
      <img src={`/landing/${foto}.webp`} alt="" loading="lazy" />
    </span>
  );
}

export function Manifesto() {
  return (
    <section className="lp-manifesto">
      <p>
        Você abriu o escritório <Embutida foto="hero" /> para cuidar da contabilidade dos clientes{" "}
        <Embutida foto="foto-padaria" />. Não para passar a noite <Embutida foto="fim" /> perguntando quem já fez o Pix.
      </p>
    </section>
  );
}

export function MesPorDia() {
  return (
    <>
      <div id="como" />
      <section className="lp-mes" aria-labelledby="titulo-mes">
        <h2 id="titulo-mes" className="lp-mes-titulo">
          Um cliente, um mês, quatro dias que importam
        </h2>
        <ol>
          {PASSOS.map((passo) => (
            <li
              key={passo.dia}
              className="lp-passo"
              data-dia={passo.dia}
              data-fundo={passo.fundo}
              data-tinta={passo.tinta}
              style={{ color: passo.tinta, "--fundo": passo.fundo } as React.CSSProperties}
            >
              <div className="lp-passo-foto">
                <img src={`/landing/${passo.foto}.webp`} alt="" loading="lazy" />
              </div>
              <p className="lp-passo-dia">
                <span className="lp-oculto">Dia </span>
                <b>{passo.dia}</b>
              </p>
              <div className="lp-passo-texto">
                <h3>{passo.titulo}</h3>
                <p>{passo.texto}</p>
              </div>
              <div className="lp-email">
                <div>
                  <strong>{passo.cabecalho}</strong>
                  <Selo status={passo.status}>{passo.rotulo}</Selo>
                </div>
                <p>{passo.mensagem}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="lp-regua" aria-hidden="true">
          <div className="lp-regua-dias">
            {Array.from({ length: 31 }, (_, i) => (
              <span key={i} data-marco={PASSOS.some((p) => p.dia === i + 1) || undefined}>
                {i + 1}
              </span>
            ))}
          </div>
          <div className="lp-regua-cursor">
            <i />
          </div>
        </div>
        <p className="lp-mes-rodape">Cliente fictício. Lembretes padrão do Neximob.</p>
      </section>
    </>
  );
}

export function Recursos() {
  return (
    <>
      <div id="recursos" />
      <section className="lp-recursos" aria-labelledby="titulo-recursos">
        <div className="lp-trilho">
          <div className="lp-ficha lp-ficha-titulo">
            <h2 id="titulo-recursos">O que sai da sua cabeça.</h2>
            <p>Seis coisas que hoje dependem de você lembrar e que passam a ficar escritas no Neximob.</p>
          </div>

          <article className="lp-ficha lp-ficha-vinho lp-ficha-larga">
            <div className="lp-demo lp-demo-total">
              <strong>
                <span data-contar="71">71</span>%
              </strong>
              <div className="lp-barra">
                <i />
              </div>
              <p className="lp-numero">R$ 2.420,00 recebidos, R$ 980,00 a receber</p>
            </div>
            <h3>Quanto já entrou no mês</h3>
            <p>O total recebido, o que falta e quem está atrasado ficam no topo da tela, sempre atualizados.</p>
          </article>

          <article className="lp-ficha lp-ficha-areia">
            <div className="lp-demo lp-demo-filtros">
              <span>Todos 12</span>
              <span data-ativo>Em atraso 1</span>
              <span>Vence hoje 1</span>
              <span>A vencer 1</span>
              <span>Pagos 9</span>
            </div>
            <h3>Quem cobrar hoje</h3>
            <p>Um toque no filtro e a lista mostra só quem está em atraso ou vence hoje.</p>
          </article>

          <article className="lp-ficha lp-ficha-branca lp-ficha-larga">
            <div className="lp-demo lp-demo-modelo">
              <p>
                Olá, <mark>{"{nome}"}</mark>! Lembrete: o honorário de <mark>{"{mes}"}</mark>, no valor de{" "}
                <mark>{"{valor}"}</mark>, vence em <mark>{"{venc}"}</mark>. Chave Pix: <mark>{"{pix}"}</mark>.
              </p>
            </div>
            <h3>O que escrever sem soar chato</h3>
            <p>
              Os lembretes já vêm prontos e educados. Mude o texto uma vez, e o nome, o valor e a data entram sozinhos em
              cada cliente.
            </p>
          </article>

          <article className="lp-ficha lp-ficha-oliva">
            <div className="lp-demo lp-demo-conta lp-numero">
              <p>
                <span>Honorário</span> R$ 350,00
              </p>
              <p>
                <span>Abertura de filial</span> + R$ 150,00
              </p>
              <p>
                <strong>Dezembro</strong> <strong>R$ 500,00</strong>
              </p>
            </div>
            <h3>O serviço extra que você fez</h3>
            <p>Some o valor na cobrança do mês, com o motivo. No mês seguinte, o honorário volta ao normal.</p>
          </article>

          <article className="lp-ficha lp-ficha-areia lp-ficha-larga">
            <div className="lp-demo lp-demo-conta lp-numero">
              <p>
                <span>Outubro</span> R$ 300,00
              </p>
              <p>
                <span>Novembro</span> R$ 300,00
              </p>
              <p>
                <strong>Total em aberto</strong> <strong>R$ 600,00</strong>
              </p>
            </div>
            <h3>O que ficou para trás</h3>
            <p>Mês não pago continua aparecendo e entra na próxima mensagem, somado, até o cliente acertar.</p>
          </article>

          <article className="lp-ficha lp-ficha-verde">
            <div className="lp-demo lp-demo-conversa">
              <p>Olá, Marina! Passando para lembrar que o honorário de dezembro, no valor de R$ 280,00, vence em 20/12. Para pagar por Pix, use a chave pix@seuescritorio.com.br. Obrigado!</p>
              <p>Pago! Obrigada por avisar.</p>
            </div>
            <h3>A mensagem do WhatsApp</h3>
            <p>Toque em Cobrar, confira o texto pronto e abra o WhatsApp já na conversa do cliente.</p>
          </article>
        </div>
      </section>
    </>
  );
}

export function Guias() {
  return (
    <section className="lp-guias" id="prazos" aria-labelledby="titulo-guias">
      <div className="lp-guias-topo">
        <h2 id="titulo-guias">Cinco siglas que não podem passar.</h2>
        <p>
          Diga se o cliente é MEI, Simples ou pessoa física. O Neximob monta o checklist dele, e você risca o que já
          entregou.
        </p>
      </div>
      <ul>
        {GUIAS.map((guia) => (
          <li key={guia.sigla} className="lp-guia">
            <strong>{guia.sigla}</strong>
            <span>
              {guia.quem}, {guia.prazo}
            </span>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d="M6 25l13 13L43 11" pathLength={1} />
            </svg>
          </li>
        ))}
      </ul>
      <img className="lp-guias-objeto" src="/landing/calculadora.webp" alt="" width={476} height={641} loading="lazy" />
    </section>
  );
}

export function Duvidas() {
  return (
    <section className="lp-duvidas" id="duvidas" aria-labelledby="titulo-duvidas">
      <h2 id="titulo-duvidas">Antes de criar a conta</h2>
      <div>
        {DUVIDAS.map((item) => (
          <details key={item.pergunta}>
            <summary>{item.pergunta}</summary>
            <p>{item.resposta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Fecho() {
  return (
    <section className="lp-fecho" aria-labelledby="titulo-fecho">
      <div className="lp-fecho-foto">
        <img src="/landing/fim.webp" alt="" width={2200} height={1238} loading="lazy" />
      </div>
      <h2 id="titulo-fecho" className="lp-grito">
        <Linha>Feche o mês. </Linha>
        <Linha>Feche o caderno.</Linha>
      </h2>
      <div className="lp-fecho-acao">
        <p>Crie a conta, cadastre o primeiro cliente e o mês dele já aparece montado.</p>
        <Link href="/criar-conta" className="lp-botao">
          Criar conta
        </Link>
      </div>
    </section>
  );
}

export function Rodape() {
  return (
    <footer className="lp-rodape">
      <img src="/brand/logo-horizontal-dark.svg" alt="Neximob" width={216} height={44} loading="lazy" />
      <nav aria-label="Rodapé">
        <Link href="/entrar">Entrar</Link>
        <Link href="/termos">Termos de Uso</Link>
        <Link href="/privacidade">Política de Privacidade</Link>
      </nav>
    </footer>
  );
}
