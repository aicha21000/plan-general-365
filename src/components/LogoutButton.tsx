"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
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
