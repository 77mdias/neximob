import assert from "node:assert/strict";
import { montarBoasVindas } from "./boas_vindas.ts";
import {
  emailAlerta,
  emailBoasVindas,
  emailConfirmacao,
  emailLembrete,
  emailNovaSenha,
  emailSenhaAlterada,
  textoParaHtml,
} from "./modelos.ts";

Deno.test("os modelos do Supabase Auth estão iguais ao código (rode `pnpm emails:gerar`)", async () => {
  const pasta = new URL("../../templates/", import.meta.url);
  for (
    const [arquivo, html] of [
      ["confirmacao.html", emailConfirmacao()],
      ["recuperacao.html", emailNovaSenha()],
      ["senha-alterada.html", emailSenhaAlterada()],
    ]
  ) {
    assert.equal(await Deno.readTextFile(new URL(arquivo, pasta)), html, arquivo);
  }
});

Deno.test("os links do login levam o token e o tipo certos", () => {
  assert.match(emailConfirmacao(), /href="\{\{ \.SiteURL \}\}\/auth\/callback\?next=\/primeiros-passos&amp;type=email&amp;token_hash=\{\{ \.TokenHash \}\}"/);
  assert.match(emailNovaSenha(), /href="\{\{ \.SiteURL \}\}\/auth\/callback\?next=\/nova-senha&amp;type=recovery&amp;token_hash=\{\{ \.TokenHash \}\}"/);
});

Deno.test("e-mails do login não levam texto digitado no cadastro", () => {
  for (const html of [emailConfirmacao(), emailNovaSenha(), emailSenhaAlterada()]) {
    assert.doesNotMatch(html, /\.Data/);
  }
});

Deno.test("converte parágrafos e quebras de linha em HTML", () => {
  const html = textoParaHtml("Olá, Maria!\nLinha 2\n\nTambém está em aberto: <outubro>.");
  assert.match(html, />Olá, Maria!<br \/>Linha 2<\/p>/);
  assert.match(html, />Também está em aberto: &lt;outubro&gt;\.<\/p>/);
});

Deno.test("textos de fora são escapados em todos os lugares", () => {
  const x = `<img src=x onerror="a">`;
  const paginas = [
    emailLembrete({ contador: x, assunto: x, texto: x, aceitaResposta: true }),
    emailBoasVindas(x).html,
    emailAlerta([x], x).html,
  ];
  for (const html of paginas) assert.ok(!html.includes("<img src=x"));
});

Deno.test("lembrete mostra o contador e só convida a responder quando há para quem", () => {
  const base = { contador: "Maria Contabilidade", assunto: "Lembrete", texto: "Olá!" };
  const comResposta = emailLembrete({ ...base, aceitaResposta: true });
  assert.match(comResposta, /a pedido de Maria Contabilidade\. Para falar com Maria Contabilidade, responda/);
  assert.doesNotMatch(comResposta, /logo-email/);
  assert.doesNotMatch(emailLembrete({ ...base, aceitaResposta: false }), /responda/);
  assert.match(emailLembrete({ ...base, contador: null, aceitaResposta: false }), /a pedido do seu contador/);
});

const AGORA = Date.parse("2026-12-27T12:00:00Z");
const USUARIO = {
  id: "u1",
  email: "ana@example.com",
  email_confirmed_at: "2026-12-27T11:59:00Z",
  user_metadata: { nome: " Ana \n Souza " },
};

Deno.test("boas-vindas saem para quem acabou de confirmar, com chave que impede repetição", () => {
  const email = montarBoasVindas(USUARIO, AGORA);
  assert.equal(email?.para, "ana@example.com");
  assert.equal(email?.chaveIdempotencia, "boas-vindas-u1");
  assert.match(email!.texto, /^Olá, Ana Souza!/);
  assert.match(montarBoasVindas({ ...USUARIO, user_metadata: {} }, AGORA)!.texto, /^Olá!/);
});

Deno.test("boas-vindas não saem sem confirmação nem depois de 1 hora", () => {
  assert.equal(montarBoasVindas({ ...USUARIO, email_confirmed_at: undefined }, AGORA), null);
  assert.equal(montarBoasVindas({ ...USUARIO, email_confirmed_at: "2026-12-27T11:00:00Z" }, AGORA), null);
  assert.equal(montarBoasVindas({ ...USUARIO, email: undefined }, AGORA), null);
});
