import type { Metadata } from "next";
import { FormCriarConta } from "@/features/conta/formularios-auth";
import { adicionarMeses, mesAtualBrasilia } from "@/lib/dates";
import { getTurnstileSiteKey } from "@/server/env";

export const metadata: Metadata = {
  title: "Criar conta",
};

// O lembrete de exemplo é o do mês que vem, e a chave do Turnstile vem do ambiente do Worker: tudo na hora do pedido.
export const dynamic = "force-dynamic";

export default function CriarContaPage() {
  return <FormCriarConta mesIso={adicionarMeses(mesAtualBrasilia(), 1)} siteKey={getTurnstileSiteKey()} />;
}
