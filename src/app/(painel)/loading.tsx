export default function PainelLoading() {
  return (
    <div className="min-h-screen bg-[var(--nx-bg)]" aria-busy="true" aria-label="Carregando painel">
      <div className="bg-[var(--nx-surface-brand)]">
        <div className="mx-auto flex h-[56px] max-w-[1360px] items-center justify-between px-4 md:h-[72px] md:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="h-7 w-28 animate-pulse rounded bg-[var(--nx-bg)]/50" />
            <div className="h-8 w-36 animate-pulse rounded-[6px] bg-[var(--nx-bg)]/50" />
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden h-11 w-36 animate-pulse rounded-[6px] bg-[var(--nx-bg)]/50 md:block" />
            <div className="h-9 w-12 animate-pulse rounded-[6px] bg-[var(--nx-bg)]/50" />
          </div>
        </div>

        <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-4 pb-5 md:space-y-7 md:px-8 md:pt-7 md:pb-9 lg:px-12">
          <div className="h-[clamp(2.2rem,5.5vw,4.8rem)] w-[70%] animate-pulse rounded bg-[var(--nx-bg)]/50" />
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-[1.75fr_1fr_1fr_1fr]">
            <div className="h-[104px] animate-pulse rounded-[8px] bg-[var(--nx-bg)]/50 md:h-[148px]" />
            <div className="h-[104px] animate-pulse rounded-[8px] bg-[var(--nx-bg)]/50 md:h-[148px]" />
            <div className="h-[104px] animate-pulse rounded-[8px] bg-[var(--nx-bg)]/50 md:h-[148px]" />
            <div className="h-[104px] animate-pulse rounded-[8px] bg-[var(--nx-bg)]/50 md:h-[148px]" />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1360px] space-y-6 px-4 pt-5 pb-[92px] md:px-8 md:pt-8 md:pb-14 lg:px-12">
        <div className="h-10 w-80 animate-pulse rounded bg-[var(--nx-surface-muted)]" />

        <div className="space-y-2 rounded-[8px] border border-[var(--nx-border)] p-4">
          <div className="h-10 w-full animate-pulse rounded bg-[var(--nx-surface-subtle)]" />
          <div className="h-12 w-full animate-pulse rounded bg-[var(--nx-surface-subtle)]" />
          <div className="h-12 w-full animate-pulse rounded bg-[var(--nx-surface-subtle)]" />
          <div className="h-12 w-full animate-pulse rounded bg-[var(--nx-surface-subtle)]" />
        </div>
      </main>
    </div>
  );
}
