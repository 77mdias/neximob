// Gera os modelos do Supabase Auth a partir de supabase/functions/_shared/modelos.ts.
//   pnpm emails:gerar                  grava supabase/templates/*.html
//   pnpm emails:gerar --previas PASTA  grava também todos os e-mails com dados de exemplo, para abrir no navegador
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  emailAlerta,
  emailBoasVindas,
  emailConfirmacao,
  emailLembrete,
  emailNovaSenha,
  emailSenhaAlterada,
  SITE,
} from "../supabase/functions/_shared/modelos.ts";

const login = {
  "confirmacao.html": emailConfirmacao(),
  "recuperacao.html": emailNovaSenha(),
  "senha-alterada.html": emailSenhaAlterada(),
};
const templates = new URL("../supabase/templates/", import.meta.url);
for (const [arquivo, html] of Object.entries(login)) writeFileSync(new URL(arquivo, templates), html);

const i = process.argv.indexOf("--previas");
if (i > 0) {
  const pasta = process.argv[i + 1];
  if (!pasta) throw new Error("Diga a pasta: pnpm emails:gerar --previas PASTA");
  mkdirSync(pasta, { recursive: true });
  const preencher = (html) =>
    html
      .replaceAll("{{ .SiteURL }}", SITE)
      .replaceAll("{{ .TokenHash }}", "exemplo")
      .replaceAll("{{ .Email }}", "ana@example.com");
  const previas = {
    ...Object.fromEntries(Object.entries(login).map(([arquivo, html]) => [arquivo, preencher(html)])),
    "boas-vindas.html": emailBoasVindas("Ana Souza").html,
    "lembrete.html": emailLembrete({
      contador: "Souza Contabilidade",
      assunto: "Lembrete: honorário de dezembro",
      texto:
        "Olá, Cida! Tudo bem?\n\nPassando para lembrar, com antecedência, que o honorário de dezembro, no valor de R$ 350,00, vence em 10/12.\n\nPara pagar por Pix, use a chave pix@example.com. Depois, se puder, me envie o comprovante, e eu já deixo o seu mês em dia por aqui.\n\nSe tiver qualquer dúvida sobre o valor ou a data, é só me chamar. Agradeço a confiança no meu trabalho!\n\nTambém está em aberto: novembro (R$ 350,00). Total em aberto: R$ 700,00.",
      aceitaResposta: true,
    }),
    "alerta-interno.html": emailAlerta(["O planejamento de hoje não rodou."], "27/12/2026").html,
  };
  // A logo vai embutida: a prévia mostra a imagem deste código, e não a que está publicada.
  const logo = readFileSync(new URL("../public/brand/logo-email.png", import.meta.url)).toString("base64");
  for (const [arquivo, html] of Object.entries(previas)) {
    writeFileSync(join(pasta, arquivo), html.replace(`${SITE}/brand/logo-email.png`, `data:image/png;base64,${logo}`));
  }
}
