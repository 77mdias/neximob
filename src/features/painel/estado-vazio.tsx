import type { ReactNode } from "react";
import { OBJETOS } from "@/features/landing/conteudo";

interface EstadoVazioProps {
  titulo: string;
  texto: string;
  /** Objeto da mesa da landing. */
  objeto: (typeof OBJETOS)[number]["nome"];
  children?: ReactNode;
}

/** Aba ainda sem nada: o convite à esquerda e um objeto da mesa saindo pela borda. */
export function EstadoVazio({ titulo, texto, objeto, children }: EstadoVazioProps) {
  const { largura, altura } = OBJETOS.find((item) => item.nome === objeto)!;
  return (
    <div className="relative overflow-hidden rounded-[8px] bg-[var(--nx-surface)] px-5 pt-7 pb-44 md:px-10 md:py-14">
      <div className="relative z-1 md:max-w-[56%]">
        <h2 className="font-display text-[clamp(2rem,4.2vw,3.75rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance text-[var(--nx-text)]">
          {titulo}
        </h2>
        <p className="mt-4 max-w-[30em] text-[16px] leading-relaxed text-[var(--nx-text-body)] md:text-[18px]">
          {texto}
        </p>
        {children}
      </div>
      <img
        src={`/landing/${objeto}.webp`}
        alt=""
        width={largura}
        height={altura}
        loading="lazy"
        className="pointer-events-none absolute right-[-4%] bottom-[-72px] h-[220px] w-auto max-w-none rotate-[-9deg] object-contain drop-shadow-xl md:bottom-[-10%] md:h-full md:w-[42%]"
      />
    </div>
  );
}
