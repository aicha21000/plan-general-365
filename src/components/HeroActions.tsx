"use client";

export function HeroActions() {
  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="hero-actions">
      <button
        type="button"
        className="btn"
        onClick={() => scrollToId("daily")}
      >
        ▶ Lancer ma journée
      </button>
      <button
        type="button"
        className="btn secondary"
        onClick={() => scrollToId("agenda")}
      >
        📅 Mon agenda
      </button>
      <button
        type="button"
        className="btn secondary"
        onClick={() => scrollToId("roadmap")}
      >
        Voir ma feuille de route
      </button>
      <button
        type="button"
        className="btn ghost"
        onClick={() => window.print()}
      >
        Imprimer / PDF
      </button>
    </div>
  );
}
