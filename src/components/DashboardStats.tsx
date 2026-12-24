"use client";

import { useMemo } from "react";
import { usePlan } from "@/components/PlanProvider";
import { getDaysLeft, getLevelProgress } from "@/lib/plan-store";

export function DashboardStats() {
  const {
    state,
    hydrated,
    user,
    syncStatus,
    firebaseAvailable,
    signInWithGoogle,
    signOutCloud,
  } = usePlan();

  const totalDone = useMemo(
    () =>
      Object.values(state.done).reduce(
        (sum, items) => sum + (Array.isArray(items) ? items.length : 0),
        0
      ),
    [state.done]
  );

  const daysLeft = useMemo(() => (hydrated ? getDaysLeft() : 365), [hydrated]);
  const { current, nextMin, percent } = useMemo(
    () => getLevelProgress(state.xp),
    [state.xp]
  );

  const syncLabel =
    syncStatus === "synced"
      ? `☁️ Synchronisé${user?.email ? ` (${user.email})` : ""}`
      : syncStatus === "syncing"
        ? "☁️ Synchronisation…"
        : syncStatus === "error"
          ? "⚠️ Erreur sync Firebase"
          : "💾 Mémoire locale";

  return (
    <section className="card span-8" aria-label="Tableau de bord">
      <div className="bilan-header">
        <div>
          <h3>Ton tableau de bord</h3>
          <p className="sub">
            Tes progrès sont enregistrés localement et synchronisables sur
            Firebase.
          </p>
        </div>
        {hydrated && firebaseAvailable && (
          <div className="sync-bar">
            <span className="tag">{syncLabel}</span>
            {user ? (
              <button
                type="button"
                className="btn ghost sync-btn"
                onClick={signOutCloud}
              >
                Déconnexion
              </button>
            ) : (
              <button
                type="button"
                className="btn secondary sync-btn"
                onClick={signInWithGoogle}
              >
                Sync Google
              </button>
            )}
          </div>
        )}
      </div>

      <div className="stats">
        <div className="stat">
          <strong>{hydrated ? state.streak : 0}</strong>
          <span>jours actifs d&apos;affilée</span>
        </div>
        <div className="stat">
          <strong>{hydrated ? state.xp : 0}</strong>
          <span>points XP</span>
        </div>
        <div className="stat">
          <strong>{hydrated ? totalDone : 0}</strong>
          <span>missions cochées</span>
        </div>
        <div className="stat">
          <strong>{daysLeft}</strong>
          <span>jours restants</span>
        </div>
      </div>

      <div className="levelrow">
        <span className="level">
          Niveau {current.level} · {current.name}
        </span>
        <span className="xp">
          {hydrated ? state.xp : 0} / {nextMin} XP
        </span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={hydrated ? Math.round(percent) : 0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progression vers le niveau suivant"
      >
        <i style={{ width: `${hydrated ? percent : 0}%` }} />
      </div>

      <p className="tiny" style={{ marginTop: "9px" }}>
        Gagne 10 XP par mission quotidienne, 20 XP pour le bilan hebdomadaire.
        La série augmente quand tu valides au moins une mission chaque jour.
      </p>
    </section>
  );
}
