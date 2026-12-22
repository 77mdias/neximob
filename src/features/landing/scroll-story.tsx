"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * No toque a barra de endereço muda a altura da janela durante a rolagem e desmontaria as cenas:
 * lá vale a altura do aparelho. Celular deitado fica de fora nos dois casos.
 */
const ANIMA =
  "(prefers-reduced-motion: no-preference) and (((hover: hover) and (min-height: 600px)) or " +
  "((hover: none) and (min-device-height: 740px) and ((orientation: portrait) or (min-device-width: 740px))))";

/** Centro do elemento em relação à seção, sem contar transformações (vale para o estado final do painel). */
function centro(el: HTMLElement, secao: HTMLElement) {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  for (let no: HTMLElement | null = el; no && no !== secao; no = no.offsetParent as HTMLElement | null) {
    x += no.offsetLeft;
    y += no.offsetTop;
  }
  return { x, y };
}

/** Quem navega por teclado não pode parar num botão que a rolagem ainda esconde. */
function mostrarAoFocar(secao: HTMLElement, cena: gsap.core.Timeline, ponta: "start" | "end", signal: AbortSignal) {
  secao.addEventListener(
    "focusin",
    (evento) => {
      const gatilho = cena.scrollTrigger;
      if (gatilho && (evento.target as HTMLElement).matches(":focus-visible")) window.scrollTo(0, gatilho[ponta]);
    },
    { signal },
  );
}

/** 1. Os papéis voam da mesa para o painel, cada um até a linha dele. */
function cenaAbertura(secao: HTMLElement) {
  const q = gsap.utils.selector(secao);
  const linhas = q(".lp-grito .lp-linha");
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: secao,
      start: "top top",
      end: "+=260%",
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  tl.to(linhas[0]!, { xPercent: -110, duration: 2.4, ease: "power1.in" }, 0.2)
    .to(linhas[1]!, { xPercent: 110, duration: 2.4, ease: "power1.in" }, 0.2)
    .to(q(".lp-abertura-texto"), { opacity: 0, y: -60, duration: 1.2 }, 0.2)
    .set(q(".lp-abertura-texto"), { pointerEvents: "none" }, 1.4)
    .fromTo(q(".lp-chegada"), { yPercent: 100 }, { yPercent: 0, duration: 2.6, ease: "power2.out" }, 0.8)
    .from(q(".lp-chegada-texto > *"), { y: 90, opacity: 0, stagger: 0.25, duration: 1 }, 2.4);

  (q(".lp-objeto") as HTMLElement[]).forEach((objeto, i) => {
    const alvo = q(`[data-pouso="${objeto.dataset.alvo}"]`)[0] as HTMLElement;
    const inicio = 1.2 + i * 0.45;
    tl.to(
      objeto,
      {
        x: () => centro(alvo, secao).x - centro(objeto, secao).x,
        y: () => centro(alvo, secao).y - centro(objeto, secao).y,
        rotation: 0,
        scale: 0.2,
        duration: 2.6,
        ease: "power2.inOut",
      },
      inicio,
    )
      .to(objeto, { opacity: 0, duration: 0.3 }, inicio + 2.3)
      .from(alvo.children, { opacity: 0, x: -24, stagger: 0.08, duration: 0.5 }, inicio + 2.3);
  });
  tl.to({}, { duration: 1.6 });
  return tl;
}

/** 2. A frase acende palavra por palavra e as fotos abrem no meio do texto. */
function cenaManifesto(secao: HTMLElement) {
  const q = gsap.utils.selector(secao);
  const divisao = SplitText.create(q("p"), { type: "words", aria: "none", ignore: ".lp-embutida" });
  const passos = [...divisao.words, ...q(".lp-embutida")].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
  const tl = gsap.timeline({
    defaults: { ease: "none", duration: 1 },
    scrollTrigger: { trigger: secao, start: "top 55%", end: "bottom 85%", scrub: 0.6 },
  });
  passos.forEach((passo, i) => {
    if (passo.classList.contains("lp-embutida")) {
      tl.fromTo(passo, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 2.2 }, i * 0.6);
      tl.fromTo(passo.querySelector("img"), { scale: 1.7 }, { scale: 1, duration: 2.6 }, i * 0.6);
    } else {
      tl.fromTo(passo, { opacity: 0.16, y: "0.18em" }, { opacity: 1, y: 0 }, i * 0.6);
    }
  });
  return divisao;
}

/** 3. O mês passa: foto em persiana, número que rola, e-mail que chega, fundo que muda com o status. */
function cenaMes(secao: HTMLElement) {
  const q = gsap.utils.selector(secao);
  const passos = q(".lp-passo") as HTMLElement[];
  const posicao = (passo: HTMLElement) => ((Number(passo.dataset.dia) - 1) / 30) * 100;
  const primeiro = passos[0]!;

  gsap.set(secao, { backgroundColor: primeiro.dataset.fundo });
  const legenda = q(".lp-regua, .lp-mes-rodape");
  gsap.set(legenda, { color: primeiro.dataset.tinta });
  gsap.set(q(".lp-regua-cursor"), { xPercent: posicao(primeiro) });

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut", duration: 1 },
    scrollTrigger: {
      trigger: secao,
      start: "top top",
      end: "+=420%",
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
    },
  });

  passos.forEach((passo, i) => {
    const anterior = passos[i - 1];
    if (!anterior) return;
    const p = gsap.utils.selector(passo);
    const a = gsap.utils.selector(anterior);
    const t = i * 2.1 - 1.1;

    tl.to(a(".lp-passo-texto"), { opacity: 0, y: -70, duration: 0.6 }, t)
      .to(a(".lp-email"), { opacity: 0, y: -160, rotation: -5, duration: 0.7 }, t)
      .to(a(".lp-passo-dia b"), { yPercent: -110 }, t)
      .to(secao, { backgroundColor: passo.dataset.fundo }, t)
      .to(legenda, { color: passo.dataset.tinta }, t)
      .to(q(".lp-regua-cursor"), { xPercent: posicao(passo) }, t)
      .fromTo(p(".lp-passo-foto"), { "--persiana": 0 }, { "--persiana": 1 }, t)
      .fromTo(p(".lp-passo-foto img"), { scale: 1.25 }, { scale: 1, duration: 1.4 }, t)
      .fromTo(p(".lp-passo-dia b"), { yPercent: 110 }, { yPercent: 0 }, t)
      .fromTo(p(".lp-passo-texto"), { opacity: 0, y: 90 }, { opacity: 1, y: 0, duration: 0.8 }, t + 0.45)
      .fromTo(
        p(".lp-email"),
        { opacity: 0, y: 220, rotation: 7 },
        { opacity: 1, y: 0, rotation: 0, duration: 0.9 },
        t + 0.45,
      );
  });
  tl.to({}, { duration: 1 });
}

/** 4. No computador as fichas correm de lado; no celular entram uma a uma. */
function cenaRecursos(secao: HTMLElement, largo: boolean) {
  const q = gsap.utils.selector(secao);
  const trilho = q(".lp-trilho")[0] as HTMLElement;
  const andar = largo
    ? gsap.to(trilho, {
        x: () => -(trilho.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: secao,
          start: "top top",
          end: () => `+=${trilho.scrollWidth - window.innerWidth}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
    : undefined;

  const gatilho = (ficha: Element, inicio: string, fim: string): ScrollTrigger.Vars =>
    andar
      ? { trigger: ficha, containerAnimation: andar, start: `left ${inicio}`, end: `left ${fim}`, scrub: true }
      : { trigger: ficha, start: `top ${inicio}`, end: `top ${fim}`, scrub: 0.6 };

  const numeros = q("[data-contar]") as HTMLElement[];
  (q(".lp-ficha:not(.lp-ficha-titulo)") as HTMLElement[]).forEach((ficha) => {
    const f = gsap.utils.selector(ficha);
    // A última ficha tem 44vw e para com a borda em 56%: a entrada precisa acabar antes disso.
    gsap.from(f(".lp-demo > *"), {
      y: 110,
      opacity: 0,
      rotation: 4,
      stagger: 0.12,
      ease: "power2.out",
      scrollTrigger: gatilho(ficha, "96%", "60%"),
    });
    gsap.from(f("h3, .lp-ficha > p"), {
      x: 120,
      opacity: 0,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: gatilho(ficha, "92%", "58%"),
    });
    const numero = f("[data-contar]")[0] as HTMLElement | undefined;
    if (numero) {
      const conta = { valor: 0 };
      numero.textContent = "0";
      gsap.to(conta, {
        valor: Number(numero.dataset.contar),
        ease: "none",
        onUpdate: () => {
          numero.textContent = String(Math.round(conta.valor));
        },
        scrollTrigger: gatilho(ficha, "70%", "15%"),
      });
      gsap.from(f(".lp-barra i"), { scaleX: 0, ease: "none", scrollTrigger: gatilho(ficha, "70%", "15%") });
    }
  });
  // O revert do GSAP não devolve texto: sem isto a contagem pararia no meio.
  return () => numeros.forEach((numero) => (numero.textContent = numero.dataset.contar!));
}

/** 5. Cada sigla é preenchida e riscada quando passa pelo meio da tela. */
function cenaGuias(secao: HTMLElement) {
  const q = gsap.utils.selector(secao);
  q(".lp-guia").forEach((linha) => {
    const l = gsap.utils.selector(linha);
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: linha, start: "top 88%", end: "top 42%", scrub: 0.6 },
      })
      .fromTo(l("strong"), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 1 })
      .from(l("span"), { opacity: 0, x: 60, duration: 0.5 }, 0.2)
      .fromTo(l("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45 }, 0.75);
  });
  gsap.fromTo(
    q(".lp-guias-objeto"),
    { y: 260, rotation: -26 },
    {
      y: -320,
      rotation: 12,
      ease: "none",
      scrollTrigger: { trigger: secao, start: "top bottom", end: "bottom top", scrub: 1 },
    },
  );
}

/** 6. A foto abre até a tela cheia e a manchete entra pelos dois lados, no caminho inverso da abertura. */
function cenaFecho(secao: HTMLElement) {
  const q = gsap.utils.selector(secao);
  const linhas = q(".lp-linha");
  return gsap
    .timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: secao, start: "top top", end: "+=150%", pin: true, scrub: 0.8, anticipatePin: 1 },
    })
    .fromTo(
      q(".lp-fecho-foto"),
      { clipPath: "inset(22% 12% 40% 46%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 2, ease: "power2.inOut" },
      0,
    )
    .fromTo(q(".lp-fecho-foto img"), { scale: 1.35 }, { scale: 1, duration: 2.4 }, 0)
    .fromTo(linhas[0]!, { xPercent: -110 }, { xPercent: 0, duration: 1.4 }, 0.5)
    .fromTo(linhas[1]!, { xPercent: 110 }, { xPercent: 0, duration: 1.4 }, 0.9)
    .fromTo(q(".lp-fecho-acao"), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8 }, 2)
    .to({}, { duration: 0.6 });
}

/**
 * Anima a landing, que chega pronta do servidor no estado final.
 * Sem JavaScript, com movimento reduzido ou em tela baixa, nada é preso nem escondido.
 */
export function ScrollStory({ children }: { children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);

    const mm = gsap.matchMedia();
    mm.add(
      {
        anima: ANIMA,
        largo: "(min-width: 900px)",
        qualquer: "all",
      },
      (contexto) => {
        const { anima, largo } = contexto.conditions as { anima: boolean; largo: boolean };
        if (!anima) return;
        const secao = (nome: string) => el.querySelector<HTMLElement>(`.lp-${nome}`)!;

        // Liga o CSS das cenas antes de medir qualquer coisa.
        el.dataset.anima = "";

        const lenis = new Lenis({ autoRaf: false, anchors: true, allowNestedScroll: true, lerp: 0.1 });
        const quadro = (tempo: number) => lenis.raf(tempo * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(quadro);
        gsap.ticker.lagSmoothing(0);

        // A ordem é a da página: cada cena presa empurra as medidas das que vêm depois.
        const foco = new AbortController();
        mostrarAoFocar(secao("abertura"), cenaAbertura(secao("abertura")), "start", foco.signal);
        const divisao = cenaManifesto(secao("manifesto"));
        cenaMes(secao("mes"));
        const restaurarNumeros = cenaRecursos(secao("recursos"), largo);
        cenaGuias(secao("guias"));
        mostrarAoFocar(secao("fecho"), cenaFecho(secao("fecho")), "end", foco.signal);

        return () => {
          foco.abort();
          divisao.revert();
          restaurarNumeros();
          gsap.ticker.remove(quadro);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
          delete el.dataset.anima;
        };
      },
    );

    // A fonte de impacto muda a altura dos textos: mede de novo quando ela chega.
    let ativo = true;
    void document.fonts.ready.then(() => {
      if (!ativo) return;
      ScrollTrigger.refresh();
      // O navegador salta para o #link antes de as cenas presas existirem; recarregar mantém a posição salva.
      const [entrada] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      if (location.hash && entrada?.type === "navigate") document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });

    return () => {
      ativo = false;
      mm.revert();
    };
  }, []);

  return (
    <div ref={raiz} className="lp">
      {children}
    </div>
  );
}
