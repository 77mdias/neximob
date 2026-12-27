import type { Metadata } from "next";
import { CenaCelular } from "@/features/conta/cenas-conta";
import { PainelConfirmarEmail } from "@/features/conta/formularios-auth";
import { TelaConta } from "@/features/conta/tela-conta";
import { getTurnstileSiteKey } from "@/server/env";

export const metadata: Metadata = {
  title: "Confirmar e-mail",
};

interface ConfirmarEmailPageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function ConfirmarEmailPage({ searchParams }: ConfirmarEmailPageProps) {
  const params = await searchParams;
  return (
    <TelaConta
      tom="amarelo"
      cena={
        <CenaCelular
          linhas={["Falta um toque", "no seu e-mail."]}
          apoio="Procure pelo assunto “Confirme o seu e-mail no Neximob” e olhe também a caixa de spam. O link vale por 1 hora."
        />
      }
    >
      <PainelConfirmarEmail email={params.email ?? ""} siteKey={getTurnstileSiteKey()} />
    </TelaConta>
  );
}
