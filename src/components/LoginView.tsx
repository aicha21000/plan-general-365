"use client";

import { FormEvent, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function LoginView() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Identifiant ou mot de passe incorrect.");
        setLoading(false);
        return;
      }

      window.location.href = "/";
    } catch {
      setError("Erreur réseau. Réessaie dans un instant.");
      setLoading(false);
    }
  };

  return (
    <main className="login-wrap">
      <div className="card login-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <div className="brand">
            <div className="logo" aria-hidden="true">
              🌿
            </div>
            <div>
              <div className="eyebrow">Espace privé · Accès restreint</div>
              <h1>PLAN GÉNÉRAL</h1>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <h2 className="login-title">
          Bienvenue sur ton espace personnel
        </h2>
        <p className="sub" style={{ marginBottom: "16px" }}>
          Ce site est fermé au public. Connecte-toi avec ton identifiant et
          ton mot de passe pour accéder à ton tableau de bord et ton agenda.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Utilisateur</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ton identifiant"
            />
          </div>

          <div className="field">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn"
            style={{ width: "100%", marginTop: "12px" }}
            disabled={loading}
          >
            {loading ? "Connexion…" : "🔒 Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
}
