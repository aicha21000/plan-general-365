"use client";

import { useMemo } from "react";
import { usePlan } from "@/components/PlanProvider";
import { DAILY_QUOTES } from "@/data/plan-data";

export function DailyQuoteCard() {
  const { hydrated } = usePlan();

  const quote = useMemo(() => {
    if (!hydrated) return DAILY_QUOTES[0];
    return DAILY_QUOTES[new Date().getDate() % DAILY_QUOTES.length];
  }, [hydrated]);

  return (
    <section className="card span-4" aria-label="Rappel du jour">
      <div className="eyebrow">Rappel du jour</div>
      <p className="quote">{quote}</p>
      <div className="reward" style={{ marginTop: "14px" }}>
        <strong>Récompense du jour</strong>
        <br />
        <span className="tiny">
          Après tes missions : prends 20 minutes pour une activité qui te fait
          plaisir, sans culpabiliser.
        </span>
      </div>
    </section>
  );
}
