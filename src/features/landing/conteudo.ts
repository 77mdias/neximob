// Textos e dados de exemplo da landing. Só entra aqui o que o app já faz (ver docs/PRD.md, seção 4: "não prometer o que não faz").

export type Status = "aberto" | "hoje" | "atrasado" | "pago";

/** Objetos da abertura. `alvo` é a parte do painel onde cada um pousa. */
export const OBJETOS = [
  { nome: "caderno", largura: 760, altura: 554, alvo: "cliente-0", nota: null },
  { nome: "recibo", largura: 411, altura: 546, alvo: "cliente-1", nota: "Oficina pagou em dinheiro?" },
  { nome: "caneta", largura: 83, altura: 633, alvo: "cliente-2", nota: null },
  { nome: "calculadora", largura: 476, altura: 641, alvo: "recebido", nota: null },
  { nome: "postit", largura: 406, altura: 405, alvo: "guias", nota: "DAS dia 20!!" },
  { nome: "celular", largura: 327, altura: 640, alvo: "cliente-3", nota: "Te pago semana que vem, pode ser?" },
] as const;

export const INDICADORES = [
  { id: "recebido", rotulo: "Recebido", valor: "R$ 2.420,00", detalhe: "71% do mês" },
  { id: "receber", rotulo: "A receber", valor: "R$ 980,00", detalhe: "3 em aberto" },
  { id: "atraso", rotulo: "Em atraso", valor: "1 cliente", detalhe: "R$ 280,00" },
  { id: "guias", rotulo: "Guias a fazer", valor: "4 de 15", detalhe: "próximo prazo: 20/12" },
] as const;

export const CLIENTES: ReadonlyArray<{ nome: string; tipo: string; valor: string; status: Status; rotulo: string }> = [
  { nome: "Mercado Santa Rita", tipo: "Simples", valor: "R$ 450,00", status: "pago", rotulo: "Pago" },
  { nome: "Oficina Barreto", tipo: "Simples", valor: "R$ 420,00", status: "hoje", rotulo: "Vence hoje" },
  { nome: "Marina Tavares", tipo: "PF", valor: "R$ 280,00", status: "aberto", rotulo: "Vence dia 20" },
  { nome: "Estúdio Lume", tipo: "MEI", valor: "R$ 280,00", status: "atrasado", rotulo: "Atrasado há 3 dias" },
];

/** Régua padrão do app (3 dias antes, no dia, 3 dias depois) com os textos de public.texto_padrao_regua. O app troca {nome} só pelo primeiro nome (RN-05). */
export const PASSOS: ReadonlyArray<{
  dia: number;
  foto: string;
  fundo: string;
  tinta: string;
  titulo: string;
  texto: string;
  status: Status;
  rotulo: string;
  cabecalho: string;
  mensagem: string;
}> = [
  {
    dia: 7,
    foto: "foto-padaria",
    fundo: "#dddcc5",
    tinta: "#1d2326",
    titulo: "O lembrete sai antes de você lembrar.",
    texto: "Três dias antes do vencimento, o cliente recebe um e-mail com o valor, a data e a sua chave Pix.",
    status: "aberto",
    rotulo: "Vence dia 10",
    cabecalho: "Lembrete: honorário de dezembro",
    mensagem:
      "Olá, Cida! Passando para lembrar que o honorário de dezembro, no valor de R$ 350,00, vence em 10/12. Para pagar por Pix, use a chave pix@seuescritorio.com.br. Obrigado!",
  },
  {
    dia: 10,
    foto: "foto-celular",
    fundo: "#f3cd8b",
    tinta: "#1d2326",
    titulo: "No dia, chega mais um aviso.",
    texto: "Quer reforçar pelo WhatsApp? Toque em Cobrar, confira a mensagem pronta e abra a conversa.",
    status: "hoje",
    rotulo: "Vence hoje",
    cabecalho: "Lembrete: honorário de dezembro",
    mensagem:
      "Olá, Cida! Lembrete: o honorário de dezembro, no valor de R$ 350,00, vence em 10/12. Chave Pix: pix@seuescritorio.com.br. Se já pagou, pode desconsiderar esta mensagem.",
  },
  {
    dia: 13,
    foto: "bagunca",
    fundo: "#611427",
    tinta: "#ffffff",
    titulo: "Atrasou? O sistema cobra. Você não se desgasta.",
    texto: "O cliente sobe para Em atraso no topo da tela e recebe um pedido de comprovante, no tom que você escolheu.",
    status: "atrasado",
    rotulo: "Atrasado há 3 dias",
    cabecalho: "Honorário de dezembro em aberto",
    mensagem:
      "Olá, Cida! Ainda não identifiquei o pagamento do honorário de dezembro, no valor de R$ 350,00, que venceu em 10/12. Se já pagou, pode me enviar o comprovante? Chave Pix: pix@seuescritorio.com.br.",
  },
  {
    dia: 14,
    foto: "hero",
    fundo: "#0f5a3e",
    tinta: "#ffffff",
    titulo: "O Pix caiu. Marque como pago e acabou.",
    texto: "Os lembretes param, o valor entra no Recebido e o mês da Cida está fechado.",
    status: "pago",
    rotulo: "Pago",
    cabecalho: "Recebido em 14/12 por Pix",
    mensagem: "Nenhum lembrete a enviar para Cida Pães Artesanais neste mês.",
  },
];

/** Prazos do calendário padrão do app (supabase/migrations: calendario_padrao_2026). */
export const GUIAS = [
  { sigla: "DAS-MEI", quem: "MEI", prazo: "todo mês, até o dia 20" },
  { sigla: "DAS", quem: "Simples Nacional", prazo: "todo mês, até o dia 20" },
  { sigla: "DEFIS", quem: "Simples Nacional", prazo: "uma vez por ano, até 31 de março" },
  { sigla: "DASN-SIMEI", quem: "MEI", prazo: "uma vez por ano, até 31 de maio" },
  { sigla: "IRPF", quem: "Pessoa física", prazo: "uma vez por ano, até 31 de maio" },
] as const;

export const DUVIDAS = [
  {
    pergunta: "O dinheiro passa pelo Neximob?",
    resposta: "Não. A mensagem leva a sua chave Pix e o cliente paga direto na sua conta.",
  },
  {
    pergunta: "O sistema descobre sozinho quem pagou?",
    resposta:
      "Ainda não. Quando o Pix cair, você toca em Marcar pago e escolhe a forma de pagamento. A partir daí os lembretes daquele mês param.",
  },
  {
    pergunta: "E se eu não quiser mandar algum lembrete?",
    resposta:
      "Cada passo da régua liga e desliga separado, e o texto dos e-mails é seu para editar. Também existe um quarto passo, sete dias depois, que vem desligado.",
  },
  {
    pergunta: "Os lembretes vão por WhatsApp?",
    resposta:
      "O envio automático é por e-mail. No WhatsApp, o Neximob escreve a mensagem e abre a conversa certa, e você aperta enviar.",
  },
  {
    pergunta: "O Neximob calcula imposto ou emite nota?",
    resposta:
      "Não. Ele cuida da cobrança dos seus honorários e do checklist de prazos. A apuração continua no sistema que você já usa.",
  },
  {
    pergunta: "Dá para usar no celular?",
    resposta: "Dá. No celular a lista vira cartões, com os mesmos botões de Cobrar e Marcar pago.",
  },
] as const;
