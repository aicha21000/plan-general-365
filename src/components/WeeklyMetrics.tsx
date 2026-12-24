"use client";

import { ChangeEvent, useRef, useState } from "react";
import { usePlan } from "@/components/PlanProvider";
import { EMPTY_METRICS, WeeklyMetricsEntry } from "@/lib/plan-store";

const METRIC_FIELDS: Array<{
  key: keyof Omit<WeeklyMetricsEntry, "mNotes">;
  label: string;
}> = [
  { key: "mContacts", label: "Prospects contactés" },
  { key: "mReplies", label: "Réponses reçues" },
  { key: "mCalls", label: "Conversations sérieuses" },
  { key: "mQuotes", label: "Devis envoyés" },
  { key: "mClients", label: "Nouveaux clients" },
  { key: "mRevenue", label: "CA encaissé (€)" },
];

export function WeeklyMetrics() {
  const { state, hydrated, weekKey, saveMetrics, exportData, importData } =
    usePlan();
  const [draft, setDraft] = useState<Partial<WeeklyMetricsEntry>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const savedForWeek = hydrated ? state.metrics[weekKey] : undefined;
  const form: WeeklyMetricsEntry = {
    ...EMPTY_METRICS,
    ...savedForWeek,
    ...draft,
  };

  const handleFieldChange = (
    key: keyof WeeklyMetricsEntry,
    value: string
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    saveMetrics(form);
    setDraft({});
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (importData(text)) {
      setDraft({});
    }
    e.target.value = "";
  };

  return (
    <section className="card span-8" aria-label="Bilan hebdomadaire">
      <div className="bilan-header">
        <div>
          <h3>☀️ Bilan hebdomadaire</h3>
          <p className="sub">
            Renseigne tes résultats chaque dimanche. Ils restent enregistrés
            sur cet appareil.
          </p>
        </div>
        {hydrated && <span className="tag">Semaine {weekKey}</span>}
      </div>

      <div className="metrics">
        {METRIC_FIELDS.map(({ key, label }) => (
          <div className="field" key={key}>
            <label htmlFor={key}>{label}</label>
            <input
              id={key}
              type="number"
              min="0"
              placeholder="0"
              value={form[key]}
              onChange={(e) => handleFieldChange(key, e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="field">
        <label htmlFor="mNotes">Ce qui a fonctionné / à améliorer</label>
        <textarea
          id="mNotes"
          placeholder="Note ici tes apprentissages et ta priorité de la semaine prochaine…"
          value={form.mNotes}
          onChange={(e) => handleFieldChange("mNotes", e.target.value)}
        />
      </div>

      <div className="actions">
        <button type="button" className="btn" onClick={handleSave}>
          Enregistrer le bilan (+20 XP)
        </button>
        <button type="button" className="btn secondary" onClick={exportData}>
          Exporter mes données
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => fileInputRef.current?.click()}
        >
          Importer une sauvegarde
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Importer un fichier de sauvegarde JSON"
          onChange={handleImport}
        />
      </div>

      <p className="tiny" style={{ marginTop: "10px" }}>
        Cible initiale indicative : 50 prospects personnalisés et 5 vidéos
        d&apos;entraînement ou de portfolio par semaine. Si les réponses sont
        faibles après 100 contacts, revois la cible, le message ou les exemples.
      </p>
    </section>
  );
}
