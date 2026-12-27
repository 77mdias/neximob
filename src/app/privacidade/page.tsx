import type { Metadata } from "next";
import { PaginaLegal } from "@/features/landing/pagina-legal";

export const metadata: Metadata = {
  title: "Política de Privacidade",
};

export default function PrivacidadePage() {
  return (
    <PaginaLegal
      titulo="Política de Privacidade"
      nota="LGPD"
      abertura="Esta Política descreve como o Neximob coleta, utiliza e protege os dados tratados no controle mensal do seu escritório, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)."
      secoes={[
        {
          titulo: "1. Dados estritamente necessários",
          texto:
            "Coletamos apenas seu nome ou razão do escritório, e-mail de acesso, chave Pix opcional e os dados operacionais estritamente necessários dos seus clientes (nome, regime, honorário, vencimento, e-mail e telefone para lembretes). Não solicitamos CPF nem CNPJ dos seus clientes.",
        },
        {
          titulo: "2. Isolamento de acesso e segurança",
          texto:
            "Cada contador acessa exclusivamente os registros da própria conta, com isolamento por políticas de segurança no banco de dados (RLS) e sessão autenticada em cookies seguros.",
        },
        {
          titulo: "3. Portabilidade e exclusão",
          texto: (
            <>
              Em <strong>Meus dados e LGPD</strong>, dentro da sua conta, você pode baixar seus dados em formato JSON ou
              solicitar a exclusão definitiva de toda a base associada ao seu usuário.
            </>
          ),
        },
      ]}
    />
  );
}
