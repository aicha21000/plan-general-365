"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

function getClientDateLabel(): string {
  return new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function TodayLabel() {
  const label = useSyncExternalStore(
    emptySubscribe,
    getClientDateLabel,
    () => ""
  );

  return (
    <div className="date" aria-live="polite">
      {label}
    </div>
  );
}
