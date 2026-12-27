import type { Metadata } from "next";
import { FormCriarConta } from "@/features/conta/formularios-auth";
import { getTurnstileSiteKey } from "@/server/env";

export const metadata: Metadata = {
  title: "Criar conta",
};

// A chave do Turnstile vem do ambiente do Worker, na hora do pedido.
export const dynamic = "force-dynamic";

export default function CriarContaPage() {
  return <FormCriarConta siteKey={getTurnstileSiteKey()} />;
}
