import type { Metadata } from "next";
import { PaginaLegal } from "@/features/landing/pagina-legal";

export const metadata: Metadata = {
  title: "Termos de Uso",
};

export default function TermosPage() {
  return (
    <PaginaLegal
      titulo="Termos de Uso do Neximob"
      abertura="O Neximob é uma ferramenta de organização mensal voltada a contadores autônomos e pequenos escritórios para acompanhar honorários, lembretes de cobrança e entregas de obrigações fiscais."
      secoes={[
        {
          titulo: "1. Uso da plataforma e responsabilidade profissional",
          texto:
            "O Neximob não substitui a conferência contábil, fiscal ou jurídica realizada pelo profissional responsável nem emite boletos bancários ou documentos fiscais oficiais. Datas de entrega exibidas no painel funcionam como apoio operacional ao controle do escritório.",
        },
        {
          titulo: "2. Cadastro de clientes e comunicações",
          texto:
            "O contador é responsável pela exatidão dos contatos cadastrados de seus clientes e pela autorização para envio de lembretes de cobrança por e-mail ou WhatsApp. O sistema não coleta nem armazena CPF ou CNPJ dos clientes.",
        },
        {
          titulo: "3. Disponibilidade e encerramento de conta",
          texto: (
            <>
              Você pode exportar uma cópia completa dos seus dados ou excluir sua conta permanentemente a qualquer
              momento em <strong>Meus dados e LGPD</strong>.
            </>
          ),
        },
      ]}
    />
  );
}
