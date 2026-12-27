import type { Metadata } from "next";
import { CenaRecado } from "@/features/conta/cenas-conta";
import { FormEsqueciSenha } from "@/features/conta/formularios-auth";
import { TelaConta } from "@/features/conta/tela-conta";
import { getTurnstileSiteKey } from "@/server/env";

export const metadata: Metadata = {
  title: "Esqueci minha senha",
};

// A chave do Turnstile vem do ambiente do Worker, na hora do pedido.
export const dynamic = "force-dynamic";

export default function EsqueciSenhaPage() {
  return (
    <TelaConta
      tom="oliva"
      cena={
        <CenaRecado
          linhas={["A senha sumiu.", "Os clientes, não."]}
          apoio="Cobranças, prazos e lembretes continuam guardados enquanto você escolhe outra senha."
        />
      }
    >
      <FormEsqueciSenha siteKey={getTurnstileSiteKey()} />
    </TelaConta>
  );
}
