// Aparência e textos de todos os e-mails do Neximob, num lugar só.
//
// Os três do login (confirmação, nova senha e senha alterada) viram arquivos em supabase/templates, porque o
// Supabase Auth só lê HTML pronto. Mudou algo aqui: rode `pnpm emails:gerar`.
//
// O HTML é de e-mail: tabelas, estilo na própria tag e largura fixa, para o Outlook e o Gmail.

import { escaparHtml } from "./email.ts";

export const SITE = "https://neximob.wdias.tech";

const FONTE = "font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;";

interface Partes {
  site: string;
  /** Trecho que a caixa de entrada mostra ao lado do assunto. */
  previa: string;
  /** Nome no lugar da logo, quando o e-mail sai em nome do contador. */
  emNomeDe?: string;
  titulo: string;
  /** HTML pronto: texto de fora precisa passar por escaparHtml antes. */
  corpo: string;
  rodape: string;
}

const paragrafo = (html: string) => `<p style="margin: 0 0 16px; overflow-wrap: anywhere;">${html}</p>`;

const nota = (html: string) =>
  `<p style="margin: 24px 0 0; padding-top: 20px; border-top: 1px solid #e2e0d2; font-size: 14px; line-height: 1.55; color: #4a4e4b;">${html}</p>`;

const subtitulo = (texto: string) =>
  `<h2 style="margin: 32px 0 10px; font-size: 19px; line-height: 1.3; font-weight: 800; letter-spacing: -0.01em; color: #1d2326;">${texto}</h2>`;

const lista = (itens: readonly string[]) =>
  `<ul style="margin: 0 0 16px; padding: 0 0 0 20px;">${
    itens.map((item) => `<li style="margin: 0 0 10px; overflow-wrap: anywhere;">${item}</li>`).join("")
  }</ul>`;

const assinatura = (despedida: string) =>
  `<p style="margin: 32px 0 0;">${despedida}<br /><strong>Equipe Neximob</strong></p>`;

const botao = (rotulo: string, url: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0;">
                  <tr>
                    <td bgcolor="#611427" style="border-radius: 6px; mso-padding-alt: 16px 30px;">
                      <a href="${url}" style="display: inline-block; padding: 16px 30px; ${FONTE} font-size: 16px; line-height: 1.2; font-weight: bold; color: #ffffff; text-decoration: none; border-radius: 6px;">${rotulo}</a>
                    </td>
                  </tr>
                </table>`;

const enderecoVisivel = (url: string) =>
  `O botão não abriu? Copie este endereço no navegador:<br /><a href="${url}" style="color: #611427; word-break: break-all;">${url}</a>`;

function moldura({ site, previa, emNomeDe, titulo, corpo, rodape }: Partes): string {
  const topo = emNomeDe
    ? `<p style="margin: 0; font-size: 17px; line-height: 1.3; font-weight: bold; color: #611427; overflow-wrap: anywhere;">${emNomeDe}</p>`
    : `<img src="${site}/brand/logo-email.png" width="160" height="33" alt="Neximob" style="display: block; width: 160px; height: auto; border: 0; font-size: 20px; font-weight: bold; color: #1d2326;" />`;

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light only" />
    <title>${titulo}</title>
    <style>
      @media (max-width: 480px) {
        .margem { padding-left: 24px !important; padding-right: 24px !important; }
        .titulo { font-size: 28px !important; }
      }
    </style>
  </head>
  <body style="margin: 0; padding: 0; background: #f2f1e8;">
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${previa}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2f1e8">
      <tr>
        <td align="center" style="padding: 32px 12px;">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 560px;">
            <tr>
              <td class="margem" bgcolor="#dddcc5" align="left" style="${FONTE} padding: 32px 40px 36px; border-radius: 12px 12px 0 0;">
                ${topo}
                <h1 class="titulo" style="margin: 36px 0 0; font-size: 34px; line-height: 1.1; font-weight: 800; letter-spacing: -0.02em; color: #1d2326;">${titulo}</h1>
              </td>
            </tr>
            <tr>
              <td class="margem" bgcolor="#ffffff" align="left" style="${FONTE} padding: 32px 40px 36px; border-radius: 0 0 12px 12px; font-size: 16px; line-height: 1.6; color: #1d2326;">
                ${corpo}
              </td>
            </tr>
            <tr>
              <td class="margem" align="left" style="${FONTE} padding: 24px 40px 0; font-size: 13px; line-height: 1.55; color: #5a5d56; overflow-wrap: anywhere;">
                ${rodape}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
}

const rodapeDaConta = (site: string) =>
  `Mensagem automática sobre a sua conta no Neximob, o sistema de honorários e prazos para contadores.<br /><a href="${site}" style="color: #611427;">Abrir o Neximob</a>`;

// Login: `{{ ... }}` é preenchido pelo Supabase Auth. Nunca usar aqui o nome que a pessoa digitou no cadastro:
// dá para cadastrar o e-mail de outra pessoa e mandar qualquer texto para ela com a nossa marca.
const SITE_DO_AUTH = "{{ .SiteURL }}";

export function emailConfirmacao(): string {
  const url = `${SITE_DO_AUTH}/auth/callback?next=/primeiros-passos&amp;type=email&amp;token_hash={{ .TokenHash }}`;
  return moldura({
    site: SITE_DO_AUTH,
    previa: "Que bom ter você aqui. Falta só confirmar o seu e-mail para começar.",
    titulo: "Obrigado por se cadastrar",
    corpo: [
      paragrafo("Olá!"),
      paragrafo("Que bom ter você no Neximob. Obrigado por criar a sua conta e por nos deixar fazer parte da rotina do seu escritório."),
      paragrafo("Sabemos como o mês de um contador é corrido. O Neximob existe para aliviar uma parte dele: saber quem já pagou o honorário, cobrar quem esqueceu sem se desgastar e não deixar nenhum prazo fiscal passar."),
      paragrafo("Antes de começar, precisamos confirmar que este e-mail é mesmo seu. É com ele que você entra na conta e recupera a senha, então este passo protege você e os dados dos seus clientes."),
      botao("Confirmar e-mail", url),
      subtitulo("O que vem depois"),
      paragrafo("Vamos acompanhar você nos primeiros passos: colocar o nome do escritório, a sua chave Pix e o primeiro cliente. São poucos campos, e o mês dele já aparece montado na tela."),
      subtitulo("Sobre este link"),
      paragrafo("Ele vale por 1 hora e só funciona uma vez. Se o prazo passar, toque em <strong>Reenviar o e-mail</strong> na tela em que você terminou o cadastro."),
      paragrafo("Não foi você quem criou esta conta? Pode ignorar esta mensagem. Sem a confirmação, a conta não é ativada."),
      assinatura("Até já,"),
      nota(enderecoVisivel(url)),
    ].join("\n                "),
    rodape: rodapeDaConta(SITE_DO_AUTH),
  });
}

export function emailNovaSenha(): string {
  const url = `${SITE_DO_AUTH}/auth/callback?next=/nova-senha&amp;type=recovery&amp;token_hash={{ .TokenHash }}`;
  return moldura({
    site: SITE_DO_AUTH,
    previa: "Recebemos um pedido para trocar a sua senha. Confira se foi você antes de continuar.",
    titulo: "Pedido de nova senha",
    corpo: [
      paragrafo("Olá!"),
      paragrafo("Recebemos um pedido para criar uma nova senha para a conta <strong>{{ .Email }}</strong> no Neximob."),
      paragrafo("Se foi você, não se preocupe: esquecer a senha acontece com todo mundo. Use o botão abaixo para escolher outra. Os seus clientes, as cobranças e os prazos continuam exatamente como estavam."),
      botao("Criar nova senha", url),
      subtitulo("Não foi você quem pediu?"),
      paragrafo("Então não toque no botão e não precisa fazer mais nada. A sua senha atual continua valendo, e o pedido sozinho não dá acesso à sua conta. Pode ser só alguém que digitou o e-mail errado."),
      paragrafo("Se estes pedidos se repetirem, confira também a segurança do seu e-mail, porque é por ele que a senha é trocada."),
      subtitulo("Para a sua segurança"),
      lista([
        "O link vale por 1 hora e só funciona uma vez.",
        "Não encaminhe este e-mail. Quem tiver o link consegue trocar a sua senha.",
        "Escolha uma senha que você não usa em nenhum outro lugar, com pelo menos 8 caracteres.",
        "Nunca pedimos a sua senha por e-mail, telefone ou WhatsApp.",
      ]),
      paragrafo("Assim que a senha for trocada, enviamos outro e-mail avisando. Se ele chegar sem você ter feito a troca, siga as instruções dele na hora."),
      assinatura("Com cuidado,"),
      nota(enderecoVisivel(url)),
    ].join("\n                "),
    rodape: rodapeDaConta(SITE_DO_AUTH),
  });
}

export function emailSenhaAlterada(): string {
  return moldura({
    site: SITE_DO_AUTH,
    previa: "Foi você? Então está tudo certo. Se não foi, veja o que fazer agora.",
    titulo: "A sua senha foi alterada",
    corpo: [
      paragrafo("Olá!"),
      paragrafo("A senha da conta <strong>{{ .Email }}</strong> no Neximob acabou de ser alterada. Enviamos este aviso em toda troca de senha, para que nenhuma mudança no seu acesso passe despercebida."),
      subtitulo("Foi você?"),
      paragrafo("Está tudo certo, e não precisa fazer mais nada. Na próxima vez que entrar, use a senha nova. Os seus clientes, as cobranças e os prazos continuam como estavam."),
      subtitulo("Não foi você?"),
      paragrafo("Aja agora, porque outra pessoa pode ter entrado na sua conta:"),
      lista([
        "Troque primeiro a senha do seu e-mail, já que é por ele que a senha do Neximob é recuperada.",
        "Depois, use o botão abaixo para criar outra senha no Neximob. A que foi colocada sem a sua autorização deixa de valer.",
        "Ao entrar, confira a sua chave Pix, os clientes e os valores dos honorários.",
      ]),
      botao("Criar outra senha", `${SITE_DO_AUTH}/esqueci-senha`),
      paragrafo("Nunca pedimos a sua senha por e-mail, telefone ou WhatsApp. Se alguém pedir em nosso nome, não informe."),
      assinatura("Com cuidado,"),
    ].join("\n                "),
    rodape: rodapeDaConta(SITE_DO_AUTH),
  });
}

export interface EmailPronto {
  assunto: string;
  texto: string;
  html: string;
}

const PRIMEIROS_PASSOS = [
  ["Cadastre os seus clientes", "Nome, honorário e dia de vencimento bastam. Se a sua carteira for grande, comece por dois ou três e sinta como o mês funciona."],
  ["Deixe os lembretes com a sua cara", "Os textos já vêm prontos, mas são seus: ajuste o tom, escolha quais ficam ligados e confira a chave Pix que vai na mensagem."],
  ["Acompanhe o mês numa tela só", "Quem pagou, quem está em atraso e quais prazos fiscais estão chegando. Quando um pagamento cair, marque como pago."],
] as const;

const TEXTO_BOAS_VINDAS = {
  abertura: [
    "O seu e-mail está confirmado e a sua conta está pronta. Obrigado por confiar ao Neximob uma parte tão importante do seu trabalho.",
    "A partir de agora, os honorários e os prazos dos seus clientes têm um lugar só. Menos planilha, menos caderno e menos aquela sensação de que faltou cobrar alguém.",
  ],
  convite: "Por onde começar",
  dinheiro: "O dinheiro nunca passa pelo Neximob",
  explicacao: "A mensagem leva a sua chave Pix, e o cliente paga direto na sua conta. Você continua no controle de tudo.",
  fecho: "Vá no seu ritmo. Esperamos que o próximo fechamento de mês já seja mais leve.",
} as const;

export function emailBoasVindas(nome: string): EmailPronto {
  const saudacao = nome ? `Olá, ${nome}!` : "Olá!";
  const { abertura, convite, dinheiro, explicacao, fecho } = TEXTO_BOAS_VINDAS;
  const passos = PRIMEIROS_PASSOS.map(
    ([titulo, texto], i) => `<tr>
                    <td width="44" valign="top" style="${FONTE} padding: 0 0 20px; font-size: 26px; line-height: 1.1; font-weight: 800; color: #611427;">${i + 1}</td>
                    <td valign="top" style="${FONTE} padding: 0 0 20px; font-size: 16px; line-height: 1.55; color: #1d2326;"><strong>${titulo}</strong><br /><span style="color: #4a4e4b;">${texto}</span></td>
                  </tr>`,
  ).join("\n                  ");

  return {
    assunto: "Boas-vindas ao Neximob",
    texto: [
      saudacao,
      ...abertura,
      `${convite}:`,
      PRIMEIROS_PASSOS.map(([titulo, texto], i) => `${i + 1}. ${titulo}. ${texto}`).join("\n"),
      `Abrir o painel: ${SITE}`,
      `${dinheiro}. ${explicacao}`,
      fecho,
      "Um abraço,\nEquipe Neximob",
    ].join("\n\n"),
    html: moldura({
      site: SITE,
      previa: "A sua conta está pronta. Obrigado pela confiança, e veja por onde começar.",
      titulo: "Boas-vindas ao Neximob",
      corpo: [
        paragrafo(escaparHtml(saudacao)),
        ...abertura.map((p) => paragrafo(p)),
        subtitulo(convite),
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 16px 0 0;">
                  ${passos}
                </table>`,
        botao("Abrir o painel", SITE),
        subtitulo(dinheiro),
        paragrafo(explicacao),
        paragrafo(fecho),
        assinatura("Um abraço,"),
      ].join("\n                "),
      rodape: rodapeDaConta(SITE),
    }),
  };
}

/** Parágrafos e quebras de linha de um texto livre, já escapados. */
export function textoParaHtml(texto: string): string {
  return texto
    .trim()
    .split(/\n{2,}/)
    .map((p) => paragrafo(escaparHtml(p).replaceAll("\n", "<br />")))
    .join("\n                ");
}

/** Cobrança para o cliente do contador: quem aparece é o contador, e o Neximob fica só no rodapé. */
export function emailLembrete(
  { contador, assunto, texto, aceitaResposta }: {
    contador: string | null;
    assunto: string;
    texto: string;
    aceitaResposta: boolean;
  },
): string {
  const nome = escaparHtml(contador?.trim() ?? "");
  const resposta = aceitaResposta ? ` Para falar com ${nome || "o seu contador"}, responda a este e-mail.` : "";
  return moldura({
    site: SITE,
    previa: escaparHtml(texto.trim().replace(/\s+/g, " ").slice(0, 120)),
    emNomeDe: nome || undefined,
    titulo: escaparHtml(assunto),
    corpo: textoParaHtml(texto),
    rodape: `Enviado pelo Neximob a pedido ${nome ? `de ${nome}` : "do seu contador"}.${resposta}`,
  });
}

/** Aviso interno, para a equipe da plataforma. */
export function emailAlerta(problemas: string[], data: string): EmailPronto {
  const abertura = "A verificação das 9h30 encontrou:";
  return {
    assunto: `Neximob: problema na rotina de lembretes (${data})`,
    texto: `${abertura}\n\n${problemas.map((p) => `- ${p}`).join("\n")}`,
    html: moldura({
      site: SITE,
      previa: escaparHtml(problemas[0] ?? ""),
      titulo: "Problema na rotina de lembretes",
      corpo: [
        paragrafo(abertura),
        lista(problemas.map(escaparHtml)),
      ].join("\n                "),
      rodape: `Alerta interno do Neximob, de ${escaparHtml(data)}.`,
    }),
  };
}
