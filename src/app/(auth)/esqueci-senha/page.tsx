import type { Metadata } from "next";
import { FormEsqueciSenha } from "@/features/conta/formularios-auth";
import { getTurnstileSiteKey } from "@/server/env";

export const metadata: Metadata = {
  title: "Esqueci minha senha",
};

// A chave do Turnstile vem do ambiente do Worker, na hora do pedido.
export const dynamic = "force-dynamic";

export default function EsqueciSenhaPage() {
  return <FormEsqueciSenha siteKey={getTurnstileSiteKey()} />;
}
