import { AlertTriangle, KeyRound } from "lucide-react";
import type { ResumoDoMesRow } from "@/lib/database.types";
import { formatarDiaMes, formatarMesTitulo } from "@/lib/dates";
import { formatBRL } from "@/lib/format";

interface ResumoMesStripProps {
  mesIso: string;
  mesCorrenteIso: string;
  resumo: ResumoDoMesRow;
  cobrancasEmAberto: number;
  valorEmAtraso: number;
  guiasTotais: number;
  proximoPrazoGuia: string | null;
  possuiChavePix: boolean;
  qtdClientesAtivos: number;
  onVoltarMesAtual: () => void;
  onIrParaAtrasados: () => void;
  onIrParaObrigacoes: () => void;
  onAbrirMeusDados: () => void;
}

export function ResumoMesStrip({
  mesIso,
  mesCorrenteIso,
  resumo,
  cobrancasEmAberto,
  valorEmAtraso,
  guiasTotais,
  proximoPrazoGuia,
  possuiChavePix,
  qtdClientesAtivos,
  onVoltarMesAtual,
  onIrParaAtrasados,
  onIrParaObrigacoes,
  onAbrirMeusDados,
}: ResumoMesStripProps) {
  const tituloMes = formatarMesTitulo(mesIso);
  const percentual = Math.max(
    0,
    Math.min(100, Math.round(Number(resumo.percentual_recebido ?? 0))),
  );
  const aReceberNum = Number(resumo.a_receber ?? 0);
  const recebidoNum = Number(resumo.recebido ?? 0);
  const emAbertoAnt = Number(resumo.em_aberto_meses_anteriores ?? 0);
  const clientesAtraso = Number(resumo.clientes_em_atraso ?? 0);
  const guiasAFazer = Number(resumo.guias_a_fazer ?? 0);

  const complementoTitulo =
    qtdClientesAtivos === 0 && recebidoNum === 0 && aReceberNum === 0
      ? "nenhum cliente cadastrado ainda"
      : aReceberNum > 0
        ? `faltam ${formatBRL(aReceberNum)} de ${cobrancasEmAberto} ${
            cobrancasEmAberto === 1 ? "cliente" : "clientes"
          }`
        : "tudo em dia neste mês";

  return (
    <section aria-label="Resumo do mês" className="bg-[var(--nx-surface-brand)]">
      <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-4 pb-5 md:space-y-7 md:px-8 md:pt-7 md:pb-9 lg:px-12">
        {/* Título do mês em dois tempos, no campo de Areia da abertura da landing */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <h1 className="m-0 font-display text-[clamp(2.4rem,6vw,5.25rem)] leading-[0.92] font-extrabold tracking-[-0.045em] text-[var(--nx-text)]">
              {tituloMes}
            </h1>
            <span className="text-[15px] tabular-nums text-[var(--nx-text-body)] md:text-[19px]">
              {complementoTitulo}
            </span>
          </div>

          {mesIso !== mesCorrenteIso ? (
            <button
              type="button"
              onClick={onVoltarMesAtual}
              className="inline-flex h-[28px] cursor-pointer items-center rounded-full bg-[var(--nx-bg)] px-2.5 text-[12px] font-medium text-[var(--nx-accent)] md:hidden"
            >
              Voltar ao mês atual
            </button>
          ) : null}
        </div>

        {/* 4 KPIs em 2x2 no celular e numa linha no computador; o Recebido manda, como na landing */}
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-[1.75fr_1fr_1fr_1fr]">
          {/* Card 1: Recebido */}
          <div className="flex flex-col justify-between gap-3 rounded-[8px] bg-[var(--nx-brand-vinho)] p-3.5 text-white md:p-5">
            <div className="flex items-center justify-between gap-1.5 text-[13px] font-medium md:text-[15px]">
              <span>Recebido</span>
              <span className="tabular-nums">{percentual}% do mês</span>
            </div>
            <div className="font-display text-[21px] leading-none font-bold tracking-[-0.03em] tabular-nums md:text-[30px] lg:text-[clamp(2.1rem,3.7vw,3.5rem)]">
              {formatBRL(recebidoNum)}
            </div>
            <div
              className="h-[8px] w-full bg-white/20 md:h-[12px]"
              role="progressbar"
              aria-valuenow={percentual}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${percentual}% recebido em ${tituloMes.toLowerCase()}`}
            >
              <div
                className="h-full bg-[var(--nx-brand-areia)] transition-[width] duration-[220ms]"
                style={{ width: `${percentual}%` }}
              />
            </div>
          </div>

          {/* Card 2: A receber */}
          <div className="flex flex-col justify-between gap-3 rounded-[8px] bg-[var(--nx-bg)] p-3.5 md:p-5">
            <div className="text-[13px] font-medium text-[var(--nx-text-body)] md:text-[15px]">
              A receber
            </div>
            <div className="font-display text-[21px] leading-none font-bold tracking-[-0.03em] tabular-nums text-[var(--nx-text)] md:text-[28px] lg:text-[clamp(1.35rem,2.1vw,2rem)]">
              {formatBRL(aReceberNum)}
            </div>
            {emAbertoAnt > 0 ? (
              <div className="inline-flex items-center gap-1 text-[12px] font-medium tabular-nums text-[var(--nx-status-overdue-fg)]">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>+ {formatBRL(emAbertoAnt)} anteriores</span>
              </div>
            ) : (
              <div className="text-[12.5px] tabular-nums text-[var(--nx-text-muted)] md:text-[13.5px]">
                {cobrancasEmAberto === 0
                  ? "0 em aberto"
                  : `${cobrancasEmAberto} em aberto`}
              </div>
            )}
          </div>

          {/* Card 3: Em atraso (clicável -> filtra Em atraso) */}
          <button
            type="button"
            onClick={onIrParaAtrasados}
            aria-label="Filtrar clientes em atraso"
            className="flex cursor-pointer flex-col justify-between gap-3 rounded-[8px] bg-[var(--nx-bg)] p-3.5 text-left transition-colors duration-150 hover:bg-[var(--nx-surface-subtle)] md:p-5"
          >
            <div className="flex w-full items-center justify-between gap-1.5 text-[13px] font-medium text-[var(--nx-text-body)] md:text-[15px]">
              <span>Em atraso</span>
              <span className="font-semibold text-[var(--nx-accent)]">
                <span className="hidden min-[480px]:inline lg:hidden xl:inline">Filtrar </span>→
              </span>
            </div>
            <div
              className={`font-display text-[21px] leading-none font-bold tracking-[-0.03em] tabular-nums md:text-[28px] lg:text-[clamp(1.35rem,2.1vw,2rem)] ${
                clientesAtraso > 0
                  ? "text-[var(--nx-status-overdue-fg)]"
                  : "text-[var(--nx-text)]"
              }`}
            >
              {clientesAtraso === 1 ? "1 cliente" : `${clientesAtraso} clientes`}
            </div>
            <div className="text-[12.5px] tabular-nums text-[var(--nx-text-muted)] md:text-[13.5px]">
              {clientesAtraso > 0
                ? `${formatBRL(valorEmAtraso)} vencidos`
                : "Nenhum em atraso"}
            </div>
          </button>

          {/* Card 4: Guias a fazer (clicável -> abre aba Obrigações) */}
          <button
            type="button"
            onClick={onIrParaObrigacoes}
            aria-label="Abrir aba Obrigações"
            className="flex cursor-pointer flex-col justify-between gap-3 rounded-[8px] bg-[var(--nx-bg)] p-3.5 text-left transition-colors duration-150 hover:bg-[var(--nx-surface-subtle)] md:p-5"
          >
            <div className="flex w-full items-center justify-between gap-1.5 text-[13px] font-medium text-[var(--nx-text-body)] md:text-[15px]">
              <span>Guias a fazer</span>
              <span className="font-semibold text-[var(--nx-accent)]">
                <span className="hidden min-[480px]:inline lg:hidden xl:inline">Ver </span>→
              </span>
            </div>
            <div className="font-display text-[21px] leading-none font-bold tracking-[-0.03em] tabular-nums text-[var(--nx-text)] md:text-[28px] lg:text-[clamp(1.35rem,2.1vw,2rem)]">
              {guiasTotais > 0 ? `${guiasAFazer} de ${guiasTotais}` : `${guiasAFazer}`}
            </div>
            <div className="text-[12.5px] tabular-nums text-[var(--nx-text-muted)] md:text-[13.5px]">
              {proximoPrazoGuia
                ? `próximo prazo: ${formatarDiaMes(proximoPrazoGuia)}`
                : "Ver obrigações"}
            </div>
          </button>
        </div>

        {!possuiChavePix && qtdClientesAtivos > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--nx-status-today-border)] bg-[var(--nx-status-today-bg)] px-4 py-2.5 text-[13px] text-[var(--nx-text)]">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 shrink-0 text-[var(--nx-status-today-fg)]" aria-hidden="true" />
              <span>
                Cadastre sua <strong>chave Pix</strong> para que ela entre automaticamente nos lembretes e
                cobranças.
              </span>
            </div>
            <button
              type="button"
              onClick={onAbrirMeusDados}
              className="cursor-pointer font-semibold text-[var(--nx-accent)] underline underline-offset-2"
            >
              Cadastrar chave Pix
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
