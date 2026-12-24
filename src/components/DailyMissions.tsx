"use client";

import { usePlan } from "@/components/PlanProvider";
import { DAILY_TASKS } from "@/data/plan-data";

export function DailyMissions() {
  const { state, hydrated, todayKey, toggleTask, resetToday } = usePlan();
  const doneToday = hydrated ? state.done[todayKey] ?? [] : [];

  return (
    <section className="card span-8" id="daily" aria-label="Missions du jour">
      <h3>☕ Missions du jour</h3>
      <p className="sub">
        Coche les actions que tu as réellement terminées. Une mission cochée
        rapporte 10 XP une seule fois par date.
      </p>

      <div className="tasklist">
        {DAILY_TASKS.map((task) => {
          const isDone = doneToday.includes(task.id);
          return (
            <label
              key={task.id}
              className={`task ${isDone ? "done" : ""}`}
            >
              <input
                type="checkbox"
                checked={isDone}
                onChange={(e) => toggleTask(task.id, e.target.checked)}
              />
              <span>
                <b>{task.title}</b>
                <small>{task.description}</small>
              </span>
              <span className="tag" style={{ marginLeft: "auto" }}>
                +10 XP
              </span>
            </label>
          );
        })}
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn secondary"
          onClick={resetToday}
        >
          Réinitialiser les missions du jour
        </button>
      </div>

      <p className="tiny" style={{ marginTop: "10px" }}>
        Routine de base : environ 3 heures, six jours par semaine. Adapte les
        durées à ton emploi, tes études et tes obligations.
      </p>
    </section>
  );
}
