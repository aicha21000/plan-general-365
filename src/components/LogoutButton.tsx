"use client";

import { useState } from "react";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <button
      type="button"
      className="btn ghost sync-btn"
      onClick={handleLogout}
      disabled={loading}
      title="Verrouiller l'accès au site"
    >
      {loading ? "…" : "🔒 Verrouiller"}
    </button>
  );
}
