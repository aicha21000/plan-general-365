"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AgendaEvent,
  DEFAULT_STATE,
  getTodayKey,
  getWeekKey,
  getYesterdayKey,
  parseStoredState,
  PlanState,
  STORAGE_KEY,
  WeeklyMetricsEntry,
} from "@/lib/plan-store";
import {
  getFirebaseAuth,
  getFirebaseDb,
  isFirebaseConfigured,
} from "@/lib/firebase";

export interface CloudUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export type SyncStatus = "local" | "syncing" | "synced" | "error";

interface PlanContextValue {
  state: PlanState;
  hydrated: boolean;
  todayKey: string;
  weekKey: string;
  user: CloudUser | null;
  syncStatus: SyncStatus;
  firebaseAvailable: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutCloud: () => Promise<void>;
  toggleTask: (taskId: number, checked: boolean) => void;
  resetToday: () => void;
  saveMetrics: (entry: WeeklyMetricsEntry) => void;
  exportData: () => void;
  importData: (jsonText: string) => boolean;
  addAgendaEvent: (
    dateKey: string,
    event: Omit<AgendaEvent, "id" | "done">
  ) => void;
  toggleAgendaEvent: (dateKey: string, eventId: string) => void;
  updateAgendaEvent: (dateKey: string, event: AgendaEvent) => void;
  moveAgendaEvent: (
    fromDateKey: string,
    toDateKey: string,
    eventId: string
  ) => void;
  deleteAgendaEvent: (dateKey: string, eventId: string) => void;
  showToast: (message: string) => void;
}

const PlanContext = createContext<PlanContextValue | null>(null);

const emptySubscribe = () => () => {};

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlanState>(DEFAULT_STATE);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [user, setUser] = useState<CloudUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef<PlanState>(DEFAULT_STATE);

  const firebaseAvailable = isFirebaseConfigured();
  const todayKey = useMemo(() => getTodayKey(), []);
  const weekKey = useMemo(() => getWeekKey(), []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const loaded = parseStoredState(window.localStorage.getItem(STORAGE_KEY));
      setState(loaded);
      stateRef.current = loaded;
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const pushToCloud = useCallback(
    async (uid: string, nextState: PlanState) => {
      try {
        setSyncStatus("syncing");
        const db = await getFirebaseDb();
        if (!db) return;
        const { ref, set } = await import("firebase/database");
        await set(ref(db, `planGeneral365/users/${uid}`), {
          ...nextState,
          updatedAt: Date.now(),
        });
        setSyncStatus("synced");
      } catch {
        setSyncStatus("error");
      }
    },
    []
  );

  useEffect(() => {
    if (!hydrated || !firebaseAvailable) return;

    let unsubscribeAuth: (() => void) | undefined;
    let unsubscribeDb: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const auth = await getFirebaseAuth();
        if (!auth || cancelled) return;
        const { onAuthStateChanged } = await import("firebase/auth");

        unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
          if (unsubscribeDb) {
            unsubscribeDb();
            unsubscribeDb = undefined;
          }

          if (!fbUser) {
            setUser(null);
            setSyncStatus("local");
            return;
          }

          const cloudUser: CloudUser = {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName,
          };
          setUser(cloudUser);
          setSyncStatus("syncing");

          try {
            const db = await getFirebaseDb();
            if (!db) return;
            const { onValue, ref, set } = await import("firebase/database");
            const userRef = ref(db, `planGeneral365/users/${fbUser.uid}`);

            unsubscribeDb = onValue(
              userRef,
              (snapshot) => {
                const val = snapshot.val();
                if (val && typeof val === "object") {
                  const cloudState = parseStoredState(JSON.stringify(val));
                  setState(cloudState);
                  stateRef.current = cloudState;
                  try {
                    window.localStorage.setItem(
                      STORAGE_KEY,
                      JSON.stringify(cloudState)
                    );
                  } catch {
                    // ignore
                  }
                  setSyncStatus("synced");
                } else {
                  const local = stateRef.current;
                  set(userRef, { ...local, updatedAt: Date.now() })
                    .then(() => setSyncStatus("synced"))
                    .catch(() => setSyncStatus("error"));
                }
              },
              () => {
                setSyncStatus("error");
              }
            );
          } catch {
            setSyncStatus("error");
          }
        });
      } catch {
        setSyncStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      unsubscribeDb?.();
      unsubscribeAuth?.();
    };
  }, [hydrated, firebaseAvailable]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const auth = await getFirebaseAuth();
      if (!auth) {
        showToast("Firebase non configuré");
        return;
      }
      const { GoogleAuthProvider, signInWithPopup } = await import(
        "firebase/auth"
      );
      await signInWithPopup(auth, new GoogleAuthProvider());
      showToast("Connecté au cloud Firebase");
    } catch {
      showToast("Connexion annulée ou impossible");
    }
  }, [showToast]);

  const signOutCloud = useCallback(async () => {
    try {
      const auth = await getFirebaseAuth();
      if (!auth) return;
      const { signOut } = await import("firebase/auth");
      await signOut(auth);
      setSyncStatus("local");
      showToast("Déconnecté — mode local actif");
    } catch {
      showToast("Erreur lors de la déconnexion");
    }
  }, [showToast]);

  const persist = useCallback(
    (updater: (prev: PlanState) => PlanState) => {
      setState((prev) => {
        const next = updater(prev);
        stateRef.current = next;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors cleanly
        }
        if (user) {
          void pushToCloud(user.uid, next);
        }
        return next;
      });
    },
    [user, pushToCloud]
  );

  const toggleTask = useCallback(
    (taskId: number, checked: boolean) => {
      const tKey = getTodayKey();
      const yKey = getYesterdayKey();

      persist((prev) => {
        const currentDone = prev.done[tKey] ?? [];
        const exists = currentDone.includes(taskId);

        if (checked && !exists) {
          const nextDone = [...currentDone, taskId];
          let nextStreak = prev.streak || 0;
          let nextLastActive = prev.lastActive;

          if (prev.lastActive !== tKey) {
            nextStreak = prev.lastActive === yKey ? nextStreak + 1 : 1;
            nextLastActive = tKey;
          }

          return {
            ...prev,
            xp: prev.xp + 10,
            streak: nextStreak,
            lastActive: nextLastActive,
            done: { ...prev.done, [tKey]: nextDone },
          };
        }

        if (!checked && exists) {
          return {
            ...prev,
            xp: Math.max(0, prev.xp - 10),
            done: {
              ...prev.done,
              [tKey]: currentDone.filter((id) => id !== taskId),
            },
          };
        }

        return prev;
      });

      if (checked) {
        showToast("+10 XP — bien joué !");
      }
    },
    [persist, showToast]
  );

  const resetToday = useCallback(() => {
    if (
      !window.confirm(
        "Réinitialiser les missions du jour ? Les XP associés seront retirés."
      )
    ) {
      return;
    }

    const tKey = getTodayKey();
    persist((prev) => {
      const count = (prev.done[tKey] ?? []).length;
      return {
        ...prev,
        xp: Math.max(0, prev.xp - count * 10),
        done: { ...prev.done, [tKey]: [] },
      };
    });
    showToast("Missions du jour réinitialisées");
  }, [persist, showToast]);

  const saveMetrics = useCallback(
    (entry: WeeklyMetricsEntry) => {
      const wKey = getWeekKey();
      let earnedXp = false;

      persist((prev) => {
        const alreadyAwarded = Boolean(prev.metricXP[wKey]);
        earnedXp = !alreadyAwarded;

        return {
          ...prev,
          xp: alreadyAwarded ? prev.xp : prev.xp + 20,
          metrics: { ...prev.metrics, [wKey]: entry },
          metricXP: { ...prev.metricXP, [wKey]: true },
        };
      });

      showToast(
        earnedXp ? "Bilan enregistré : +20 XP" : "Bilan hebdomadaire mis à jour"
      );
    },
    [persist, showToast]
  );

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sauvegarde-plan-general-${getTodayKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Sauvegarde exportée");
  }, [state, showToast]);

  const importData = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed = JSON.parse(jsonText);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          showToast("Fichier JSON invalide");
          return false;
        }
        const normalized = parseStoredState(jsonText);
        setState(normalized);
        stateRef.current = normalized;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        if (user) {
          void pushToCloud(user.uid, normalized);
        }
        showToast("Sauvegarde importée avec succès");
        return true;
      } catch {
        showToast("Impossible de lire ce fichier JSON");
        return false;
      }
    },
    [user, pushToCloud, showToast]
  );

  const addAgendaEvent = useCallback(
    (dateKey: string, event: Omit<AgendaEvent, "id" | "done">) => {
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      persist((prev) => {
        const list = prev.agenda[dateKey] ?? [];
        const nextList = [...list, { ...event, id, done: false }].sort((a, b) =>
          (a.time || "99:99").localeCompare(b.time || "99:99")
        );
        return {
          ...prev,
          agenda: { ...prev.agenda, [dateKey]: nextList },
        };
      });
      showToast("Événement ajouté à l’agenda");
    },
    [persist, showToast]
  );

  const toggleAgendaEvent = useCallback(
    (dateKey: string, eventId: string) => {
      persist((prev) => {
        const list = prev.agenda[dateKey] ?? [];
        const nextList = list.map((item) =>
          item.id === eventId ? { ...item, done: !item.done } : item
        );
        return {
          ...prev,
          agenda: { ...prev.agenda, [dateKey]: nextList },
        };
      });
    },
    [persist]
  );

  const updateAgendaEvent = useCallback(
    (dateKey: string, updated: AgendaEvent) => {
      persist((prev) => {
        const list = prev.agenda[dateKey] ?? [];
        const nextList = list
          .map((item) => (item.id === updated.id ? updated : item))
          .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
        return {
          ...prev,
          agenda: { ...prev.agenda, [dateKey]: nextList },
        };
      });
      showToast("Événement mis à jour");
    },
    [persist, showToast]
  );

  const moveAgendaEvent = useCallback(
    (fromDateKey: string, toDateKey: string, eventId: string) => {
      if (fromDateKey === toDateKey) return;
      persist((prev) => {
        const sourceList = prev.agenda[fromDateKey] ?? [];
        const targetItem = sourceList.find((item) => item.id === eventId);
        if (!targetItem) return prev;

        const nextSource = sourceList.filter((item) => item.id !== eventId);
        const nextTarget = [...(prev.agenda[toDateKey] ?? []), targetItem].sort(
          (a, b) => (a.time || "99:99").localeCompare(b.time || "99:99")
        );

        const nextAgenda = { ...prev.agenda };
        if (nextSource.length > 0) {
          nextAgenda[fromDateKey] = nextSource;
        } else {
          delete nextAgenda[fromDateKey];
        }
        nextAgenda[toDateKey] = nextTarget;

        return { ...prev, agenda: nextAgenda };
      });
      showToast(`Déplacé au ${toDateKey}`);
    },
    [persist, showToast]
  );

  const deleteAgendaEvent = useCallback(
    (dateKey: string, eventId: string) => {
      persist((prev) => {
        const list = prev.agenda[dateKey] ?? [];
        const nextList = list.filter((item) => item.id !== eventId);
        const nextAgenda = { ...prev.agenda };
        if (nextList.length > 0) {
          nextAgenda[dateKey] = nextList;
        } else {
          delete nextAgenda[dateKey];
        }
        return { ...prev, agenda: nextAgenda };
      });
      showToast("Événement supprimé");
    },
    [persist, showToast]
  );

  const value = useMemo<PlanContextValue>(
    () => ({
      state,
      hydrated,
      todayKey,
      weekKey,
      user,
      syncStatus,
      firebaseAvailable,
      signInWithGoogle,
      signOutCloud,
      toggleTask,
      resetToday,
      saveMetrics,
      exportData,
      importData,
      addAgendaEvent,
      toggleAgendaEvent,
      updateAgendaEvent,
      moveAgendaEvent,
      deleteAgendaEvent,
      showToast,
    }),
    [
      state,
      hydrated,
      todayKey,
      weekKey,
      user,
      syncStatus,
      firebaseAvailable,
      signInWithGoogle,
      signOutCloud,
      toggleTask,
      resetToday,
      saveMetrics,
      exportData,
      importData,
      addAgendaEvent,
      toggleAgendaEvent,
      updateAgendaEvent,
      moveAgendaEvent,
      deleteAgendaEvent,
      showToast,
    ]
  );

  return (
    <PlanContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`toast ${toastMessage ? "show" : ""}`}
      >
        {toastMessage ?? ""}
      </div>
    </PlanContext.Provider>
  );
}

export function usePlan(): PlanContextValue {
  const ctx = useContext(PlanContext);
  if (!ctx) {
    throw new Error("usePlan must be used within a PlanProvider");
  }
  return ctx;
}
