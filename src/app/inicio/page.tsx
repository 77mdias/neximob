import type { Metadata } from "next";
import {
  Abertura,
  Duvidas,
  Fecho,
  Guias,
  Manifesto,
  MesPorDia,
  Recursos,
  Rodape,
} from "@/features/landing/cenas";
import { ScrollStory } from "@/features/landing/scroll-story";
import { Topo } from "@/features/landing/topo";
import "@/features/landing/landing.css";

export const metadata: Metadata = {
  // A raiz mostra esta mesma página a quem não tem sessão.
  alternates: { canonical: "/" },
  title: { absolute: "Neximob · Cobrança de honorários e prazos para contadores" },
  description:
    "O Neximob lembra os seus clientes do honorário, mostra quem ainda deve e guarda os prazos do mês. Para o contador que trabalha sozinho ou em escritório pequeno.",
};

export default function LandingPage() {
  return (
    <ScrollStory>
      <link
        rel="preload"
        href="/fonts/bricolage-grotesque-latin-wght-normal.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <Topo />
      <main id="conteudo-principal">
        <Abertura />
        <Manifesto />
        <MesPorDia />
        <Recursos />
        <Guias />
        <Duvidas />
        <Fecho />
      </main>
      <Rodape />
    </ScrollStory>
  );
}
