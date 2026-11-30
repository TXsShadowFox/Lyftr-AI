import { ArrowUpRight, Database, RotateCcw, Zap } from "lucide-react";

const EXAMPLES = [
  "Explain how automatic key failover works in one paragraph.",
  "What is the capital of France?",
  "Write a SQLite schema for conversation memory.",
] as const;

export function EmptyState({ sessionId, isSending, onExample }: {
  sessionId: string; isSending: boolean; onExample: (prompt: string) => void;
}) {
  return (
    <section className="relative flex min-h-full flex-col items-center justify-center px-2 py-12 text-center sm:py-16">
      <div className="pointer-events-none absolute left-1/2 top-[36%] h-72 w-72 -translate-x-1/2 rounded-full bg-[#a81e32]/10 blur-[90px]" />
      <div className="relative flex w-full max-w-[690px] flex-col items-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1.5 text-[11px] font-medium text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />The reliable AI workspace
        </span>
        <h1 className="text-[clamp(2.6rem,7vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.065em] text-ink">
          Every question deserves<br />
          <span className="bg-gradient-to-r from-ink via-[#f4b5b9] to-accent bg-clip-text text-transparent">a reliable answer.</span>
        </h1>
        <p className="mt-5 max-w-[540px] text-sm leading-7 text-body sm:text-base">
          Ask freely. LYFTR AI keeps your conversation in context, reuses familiar answers,
          and switches keys automatically when a provider is unavailable.
        </p>
        <div className="relative my-11 flex h-36 w-40 items-center justify-center sm:my-14 sm:h-44">
          <div className="absolute inset-0 rounded-full bg-[#db3045]/15 blur-[38px]" />
          <div className="absolute top-10 h-24 w-24 rotate-45 rounded-[18px] border border-accent/10 bg-[#2a1015]/40 sm:h-28 sm:w-28" />
          <div className="absolute top-7 h-24 w-24 rotate-45 rounded-[18px] border border-accent/25 bg-[#271014]/70 sm:h-28 sm:w-28" />
          <div className="absolute top-3 flex h-24 w-24 rotate-45 items-center justify-center rounded-[18px] border border-accent/55 bg-gradient-to-br from-[#36171c] to-[#100b0c] shadow-[0_0_45px_rgba(216,39,59,.2)] sm:h-28 sm:w-28">
            <span className="-rotate-45 text-4xl font-black italic tracking-[-0.12em] text-ink sm:text-5xl">L<span className="text-accent">.</span></span>
          </div>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:gap-3">
          {[
            { icon: RotateCcw, title: "Auto failover", detail: "Always ready" },
            { icon: Zap, title: "Smart cache", detail: "Fast repeats" },
            { icon: Database, title: "Chat memory", detail: "Context kept" },
          ].map(({ icon: Icon, title, detail }) => (
            <div key={title} className="rage-glass rounded-2xl px-2 py-3.5 sm:px-4 sm:py-4">
              <Icon size={17} className="mx-auto mb-2.5 text-accent" strokeWidth={1.7} />
              <div className="text-xs font-medium text-ink sm:text-sm">{title}</div>
              <div className="mt-1 hidden text-xs text-faint sm:block">{detail}</div>
            </div>
          ))}
        </div>
        <div className="mt-8 w-full text-left">
          <div className="mb-3 text-xs font-medium text-muted">Try asking</div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button key={example} type="button" onClick={() => onExample(example)} disabled={isSending}
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-2 text-left text-xs text-body transition hover:border-accent/40 hover:bg-surface-weak hover:text-ink disabled:opacity-40">
                {example}<ArrowUpRight size={12} className="shrink-0 text-faint transition group-hover:text-accent" />
              </button>
            ))}
          </div>
        </div>
        <span className="mt-7 font-mono text-[10px] text-faint">SESSION {sessionId}</span>
      </div>
    </section>
  );
}
