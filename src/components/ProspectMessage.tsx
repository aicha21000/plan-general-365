"use client";

import { useState } from "react";
import { usePlan } from "@/components/PlanProvider";
import { DEFAULT_PROSPECT_MESSAGE } from "@/data/plan-data";

export function ProspectMessage() {
  const { showToast } = usePlan();
  const [message, setMessage] = useState(DEFAULT_PROSPECT_MESSAGE);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        const el = document.createElement("textarea");
        el.value = message;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      showToast("Message copié");
    } catch {
      showToast("Impossible de copier automatiquement");
    }
  };

  return (
    <section className="card span-6" aria-label="Message de prospection">
      <h3>✉️ Message de prospection</h3>
      <p className="sub">
        Personnalise-le pour chaque entreprise. N&apos;envoie pas de messages
        copiés en masse.
      </p>
      <textarea
        id="messageText"
        aria-label="Modèle de message de prospection"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={8}
      />
      <div className="actions">
        <button type="button" className="btn secondary" onClick={handleCopy}>
          Copier le message
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => setMessage(DEFAULT_PROSPECT_MESSAGE)}
        >
          Réinitialiser le modèle
        </button>
      </div>
    </section>
  );
}
