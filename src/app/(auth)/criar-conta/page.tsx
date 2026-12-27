import type { Metadata } from "next";
import { FormCriarConta } from "@/features/conta/formularios-auth";
import { adicionarMeses, mesAtualBrasilia } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Criar conta",
};

// O lembrete de exemplo é o do mês que vem: não pode ficar guardado de um mês para o outro.
export const dynamic = "force-dynamic";

export default function CriarContaPage() {
  return <FormCriarConta mesIso={adicionarMeses(mesAtualBrasilia(), 1)} />;
}
