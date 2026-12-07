"use client";

import { useEffect, useState } from "react";
import styles from "./ReceiptDemo.module.css";

const total = "€ 29,04";
const vat = "€ 5,04";
const entries = [
  ["Bedrag", total],
  ["Btw (21%)", vat],
  ["Categorie", "Kantoorbenodigdheden"],
] as const;

export function ReceiptDemo() {
  const [phase, setPhase] = useState<"ready" | "scanning" | "done">("ready");

  useEffect(() => {
    if (phase !== "scanning") return;
    const timer = window.setTimeout(() => setPhase("done"), 850);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const busy = phase === "scanning";
  const done = phase === "done";

  function runDemo() {
    if (busy) return;
    setPhase(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "done" : "scanning");
  }

  return (
    <section
      id="bon-demo"
      tabIndex={-1}
      aria-labelledby="bon-demo-title"
      className="surface min-w-0 w-full max-w-[25rem] justify-self-center rounded-2xl p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="bon-demo-title" className="eyebrow text-slate-300">Van bon naar boeking</h2>
        <span className="num text-xs text-accent">Voorbeeld</span>
      </div>
      <div className={styles.stage} data-phase={phase} aria-hidden="true">
        <div className={styles.ticket}>
          <div className={styles.ticketHead}>
            <span>PAPIER &amp; CO.</span>
            <span>24,00</span>
          </div>
          <div className={styles.fold}>
            <div className={styles.ticketRow}><span>Btw 21%</span><span>5,04</span></div>
            <div className={styles.ticketRow}><strong>Totaal</strong><strong>{total}</strong></div>
          </div>
          <div className={styles.scan} />
        </div>
      </div>
      <dl className="my-4 space-y-2 border-y border-white/10 py-3 text-sm" aria-busy={busy}>
        {entries.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-x-3">
            <dt className="text-slate-400">{label}</dt>
            <dd className={`min-w-0 text-right text-slate-100 ${label !== "Categorie" ? "num" : ""}`}>
              {done ? value : <span aria-label="Nog niet ingevuld">—</span>}
            </dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={runDemo}
        aria-disabled={busy}
        className="min-h-11 w-full rounded-full bg-accent px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-[#5fe0ad] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent aria-disabled:cursor-wait"
      >
        {busy ? "Bon wordt gelezen…" : done ? "Speel opnieuw af" : "Probeer met een voorbeeldbon"}
      </button>
      <p className="sr-only" role="status">
        {done ? `Voorbeeldboeking klaar. Bedrag ${total}, btw ${vat}, categorie Kantoorbenodigdheden.` : ""}
      </p>
    </section>
  );
}
