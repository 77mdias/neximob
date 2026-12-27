import type { Metadata } from "next";
import { CenaHoje } from "@/features/conta/cenas-conta";
import { FormEntrar } from "@/features/conta/formularios-auth";
import { TelaConta } from "@/features/conta/tela-conta";
import { hojeEmBrasilia } from "@/lib/dates";
import { getTurnstileSiteKey } from "@/server/env";

export const metadata: Metadata = {
  title: "Entrar",
};

// A cena mostra o dia de hoje: não pode ficar guardada de um dia para o outro.
export const dynamic = "force-dynamic";

interface EntrarPageProps {
  searchParams: Promise<{
    conta?: string;
    erro?: string;
  }>;
}

export default async function EntrarPage({ searchParams }: EntrarPageProps) {
  const params = await searchParams;
  return (
    <TelaConta tom="vinho" cena={<CenaHoje hojeIso={hojeEmBrasilia()} />}>
      <FormEntrar
        contaExcluida={params.conta === "excluida"}
        linkInvalido={params.erro === "link_invalido"}
        siteKey={getTurnstileSiteKey()}
      />
    </TelaConta>
  );
}
