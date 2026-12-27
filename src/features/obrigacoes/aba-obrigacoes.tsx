"use client";

import { EstadoVazio } from "@/features/painel/estado-vazio";
import type { ObrigacaoDoMesRow } from "@/lib/database.types";
import { formatarMesTitulo } from "@/lib/dates";
import { CardObrigacaoChecklist } from "./card-obrigacao-checklist";
import { ListaProximosPrazos } from "./lista-proximos-prazos";

interface AbaObrigacoesProps {
  mesIso: string;
  obrigacoes: ObrigacaoDoMesRow[];
  proximosPrazos: ObrigacaoDoMesRow[];
  qtdClientesAtivos: number;
  onAtualizarPainel: () => void;
}

export function AbaObrigacoes({
  mesIso,
  obrigacoes,
  proximosPrazos,
  qtdClientesAtivos,
  onAtualizarPainel,
}: AbaObrigacoesProps) {
  if (qtdClientesAtivos === 0) {
    return (
      <EstadoVazio
        titulo="As guias aparecem com seus clientes."
        texto="Cadastre clientes MEI, Simples ou Pessoa Física para acompanhar automaticamente DAS, PGDAS, DCTFWeb, DEFIS e Carnê-Leão."
        objeto="calculadora"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-[20px] leading-[1.1] font-bold tracking-[-0.02em] text-[var(--nx-text)] md:text-[24px]">
            Guias e declarações de {formatarMesTitulo(mesIso).toLowerCase()}
          </h2>
          <span className="text-[12px] text-[var(--nx-text-muted)]">
            Clique em uma guia para marcar cliente por cliente
          </span>
        </div>

        {obrigacoes.length === 0 ? (
          <div className="rounded-[8px] border border-[var(--nx-border)] bg-[var(--nx-surface-subtle)] p-6 text-center text-[14px] text-[var(--nx-text-body)]">
            Nenhuma guia ou declaração prevista para o perfil dos clientes ativos neste mês.
          </div>
        ) : (
          <div className="space-y-3">
            {obrigacoes.map((obrigacao) => (
              <CardObrigacaoChecklist
                key={`${obrigacao.obrigacao_id}-${obrigacao.periodo}`}
                obrigacao={obrigacao}
                mesIso={mesIso}
                onAtualizarPainel={onAtualizarPainel}
              />
            ))}
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-[84px] lg:self-start">
        <ListaProximosPrazos prazos={proximosPrazos} />
      </div>
    </div>
  );
}
