import type { Metadata } from "next";
import { CenaCelular } from "@/features/conta/cenas-conta";
import { PainelConfirmarEmail } from "@/features/conta/formularios-auth";
import { TelaConta } from "@/features/conta/tela-conta";

export const metadata: Metadata = {
  title: "Confirmar e-mail",
};

interface ConfirmarEmailPageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function ConfirmarEmailPage({ searchParams }: ConfirmarEmailPageProps) {
  const params = await searchParams;
  return (
    <TelaConta tom="amarelo" cena={<CenaCelular />}>
      <PainelConfirmarEmail email={params.email ?? ""} />
    </TelaConta>
  );
}
