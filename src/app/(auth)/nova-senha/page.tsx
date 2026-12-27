import type { Metadata } from "next";
import { CenaRecado } from "@/features/conta/cenas-conta";
import { FormNovaSenha } from "@/features/conta/formularios-auth";
import { TelaConta } from "@/features/conta/tela-conta";

export const metadata: Metadata = {
  title: "Definir nova senha",
};

export default function NovaSenhaPage() {
  return (
    <TelaConta
      tom="verde"
      cena={
        <CenaRecado
          linhas={["Senha nova.", "Mesmo escritório."]}
          apoio="Depois de salvar, o painel abre no mês atual, com tudo onde você deixou."
          riscado
        />
      }
    >
      <FormNovaSenha />
    </TelaConta>
  );
}
