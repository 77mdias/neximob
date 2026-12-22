"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const SECOES = [
  { id: "como", nome: "Como funciona" },
  { id: "recursos", nome: "Recursos" },
  { id: "prazos", nome: "Prazos" },
  { id: "duvidas", nome: "Dúvidas" },
] as const;

/** Diz se a cor que está atrás do centro da barra é escura. */
function fundoEscuro(barra: HTMLElement) {
  const { top, height } = barra.getBoundingClientRect();
  for (const el of document.elementsFromPoint(window.innerWidth / 2, top + height / 2)) {
    if (barra.contains(el)) continue;
    const [r = 0, g = 0, b = 0, alfa = 1] = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (alfa > 0.5) return 0.299 * r + 0.587 * g + 0.114 * b < 128;
  }
  return false;
}

/**
 * Barra flutuante: solta no alto da página, se recolhe ao rolar, inverte a cor conforme a cena
 * e preenche o sublinhado da seção que está sendo lida.
 */
export function Topo() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const barra = ref.current;
    if (!barra) return;
    const links = [...barra.querySelectorAll<HTMLAnchorElement>("a[data-secao]")];

    const atualizar = () => {
      barra.dataset.estado = window.scrollY < 24 ? "topo" : fundoEscuro(barra) ? "clara" : "escura";

      const meio = window.innerHeight / 2;
      for (const link of links) {
        const alvo = document.getElementById(link.dataset.secao!);
        // Nas cenas presas o id fica num marcador, e o vizinho dele já inclui o espaço do pin.
        const bloco = alvo?.matches("section") ? alvo : alvo?.nextElementSibling;
        if (!bloco) continue;
        const { top, height } = bloco.getBoundingClientRect();
        const lido = (meio - top) / height;
        const atual = lido >= 0 && lido < 1;
        link.style.setProperty("--lido", atual ? lido.toFixed(3) : "0");
        if (atual) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    };

    // As cenas continuam se movendo um pouco depois da rolagem: acompanha até assentarem.
    let quadro = 0;
    let ate = 0;
    const passo = () => {
      atualizar();
      quadro = performance.now() < ate ? requestAnimationFrame(passo) : 0;
    };
    const acordar = () => {
      ate = performance.now() + 1200;
      if (!quadro) quadro = requestAnimationFrame(passo);
    };

    acordar();
    window.addEventListener("scroll", acordar, { passive: true });
    window.addEventListener("resize", acordar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", acordar);
      window.removeEventListener("resize", acordar);
    };
  }, []);

  return (
    <header ref={ref} className="lp-topo" data-estado="topo">
      <Link href="/inicio" aria-label="Neximob, início" className="lp-topo-marca">
        <img src="/brand/logo-horizontal.svg" alt="" width={216} height={44} />
        <img src="/brand/logo-horizontal-dark.svg" alt="" width={216} height={44} />
      </Link>
      <nav aria-label="Principal">
        {SECOES.map((secao) => (
          <a key={secao.id} href={`#${secao.id}`} data-secao={secao.id} className="lp-topo-secao">
            {secao.nome}
          </a>
        ))}
        <Link href="/entrar" className="lp-topo-entrar">
          Entrar
        </Link>
        <Link href="/criar-conta" className="lp-botao lp-botao-menor">
          Criar conta
        </Link>
      </nav>
    </header>
  );
}
