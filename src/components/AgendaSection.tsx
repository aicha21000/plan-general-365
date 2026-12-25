"use client";

import { FormEvent, useMemo, useState } from "react";
import { usePlan } from "@/components/PlanProvider";
import { AgendaCategory, AgendaEvent, getTodayKey } from "@/lib/plan-store";

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const CATEGORIES: Array<{
  id: AgendaCategory;
  label: string;
  color: string;
  bg: string;
}> = [
  { id: "travail", label: "Travail", color: "#34d399", bg: "rgba(16, 185, 129, 0.16)" },
  { id: "prospection", label: "Prospection", color: "#fbbf24", bg: "rgba(245, 158, 11, 0.16)" },
  { id: "creation", label: "Création", color: "#38bdf8", bg: "rgba(56, 189, 248, 0.16)" },
  { id: "perso", label: "Perso", color: "#f472b6", bg: "rgba(244, 114, 182, 0.16)" },
  { id: "urgent", label: "Urgent", color: "#f87171", bg: "rgba(239, 68, 68, 0.18)" },
];

const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<AgendaCategory, (typeof CATEGORIES)[number]>;

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function addDaysToKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return getTodayKey(dt);
}

function formatReadableDay(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function AgendaSection() {
  const {
    state,
    hydrated,
    todayKey,
    addAgendaEvent,
    toggleAgendaEvent,
    updateAgendaEvent,
    moveAgendaEvent,
    deleteAgendaEvent,
  } = usePlan();

  const initialDate = useMemo(() => {
    const [y, m] = todayKey.split("-").map(Number);
    return { year: y, month: m - 1 };
  }, [todayKey]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [selectedDay, setSelectedDay] = useState(todayKey);

  // Quick-add form state
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState<AgendaCategory>("travail");
  const [notes, setNotes] = useState("");
  const [showNotesInput, setShowNotesInput] = useState(false);

  // Filters
  const [filterCat, setFilterCat] = useState<AgendaCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<AgendaEvent | null>(null);

  const monthTitle = useMemo(() => {
    const dt = new Date(viewYear, viewMonth, 1);
    return dt.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; key: string | null }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, key: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, key: toDateKey(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const agendaMap = useMemo(
    () => (hydrated ? state.agenda : {}),
    [hydrated, state.agenda]
  );

  const selectedEvents = useMemo(() => {
    const list = agendaMap[selectedDay] ?? [];
    return list.filter((ev) => {
      if (filterCat !== "all" && ev.category !== filterCat) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = ev.title.toLowerCase().includes(q);
        const inNotes = (ev.notes ?? "").toLowerCase().includes(q);
        if (!inTitle && !inNotes) return false;
      }
      return true;
    });
  }, [agendaMap, selectedDay, filterCat, searchQuery]);

  const upcomingEvents = useMemo(() => {
    const results: Array<{ dateKey: string; event: AgendaEvent }> = [];
    const sortedDates = Object.keys(agendaMap)
      .filter((k) => k >= todayKey)
      .sort();

    for (const dKey of sortedDates) {
      for (const ev of agendaMap[dKey] ?? []) {
        if (!ev.done) {
          results.push({ dateKey: dKey, event: ev });
        }
        if (results.length >= 5) return results;
      }
    }
    return results;
  }, [agendaMap, todayKey]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const [y, m] = todayKey.split("-").map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    setSelectedDay(todayKey);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    addAgendaEvent(selectedDay, {
      title: cleanTitle,
      time: time || undefined,
      category,
      notes: notes.trim() || undefined,
    });
    setTitle("");
    setTime("");
    setNotes("");
    setShowNotesInput(false);
  };

  const startEdit = (ev: AgendaEvent) => {
    setEditingId(ev.id);
    setEditDraft({ ...ev });
  };

  const saveEdit = () => {
    if (!editDraft || !editDraft.title.trim()) return;
    updateAgendaEvent(selectedDay, {
      ...editDraft,
      title: editDraft.title.trim(),
      notes: editDraft.notes?.trim() || undefined,
      time: editDraft.time || undefined,
    });
    setEditingId(null);
    setEditDraft(null);
  };

  return (
    <section
      className="card span-12"
      id="agenda"
      aria-label="Agenda interactif"
    >
      <div className="bilan-header">
        <div>
          <h3>📅 Mon agenda interactif</h3>
          <p className="sub">
            Planifie librement tes rendez-vous, tournages, relances et notes
            personnelles — tout est sauvegardé automatiquement.
          </p>
        </div>
        <div className="agenda-controls">
          <input
            type="text"
            className="agenda-search"
            placeholder="Rechercher…"
            aria-label="Rechercher dans l'agenda"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="button" className="btn ghost sync-btn" onClick={goToday}>
            Aujourd&apos;hui
          </button>
        </div>
      </div>

      <div className="agenda-layout">
        {/* Left: Interactive Monthly Calendar */}
        <div className="agenda-calendar">
          <div className="agenda-month-bar">
            <button
              type="button"
              className="btn ghost sync-btn"
              onClick={goPrevMonth}
              aria-label="Mois précédent"
            >
              ‹
            </button>
            <strong className="agenda-month-title">{monthTitle}</strong>
            <button
              type="button"
              className="btn ghost sync-btn"
              onClick={goNextMonth}
              aria-label="Mois suivant"
            >
              ›
            </button>
          </div>

          <div className="agenda-weekdays">
            {WEEKDAYS.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          <div className="agenda-days-grid">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.key) {
                return <div key={`empty-${idx}`} className="agenda-cell empty" />;
              }
              const dayEvents = agendaMap[cell.key] ?? [];
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedDay;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDay(cell.key!)}
                  className={`agenda-cell ${isToday ? "is-today" : ""} ${
                    isSelected ? "is-selected" : ""
                  }`}
                  aria-label={`${cell.day} ${monthTitle}, ${dayEvents.length} événement(s)`}
                >
                  <span className="agenda-day-num">{cell.day}</span>
                  {dayEvents.length > 0 && (
                    <span className="agenda-dots" aria-hidden="true">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <i
                          key={ev.id}
                          style={{
                            backgroundColor:
                              CATEGORY_MAP[ev.category]?.color ?? "#789b78",
                            opacity: ev.done ? 0.35 : 1,
                          }}
                        />
                      ))}
                      {dayEvents.length > 3 && (
                        <small>+{dayEvents.length - 3}</small>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {upcomingEvents.length > 0 && (
            <div className="agenda-upcoming">
              <div className="eyebrow" style={{ marginBottom: "8px" }}>
                Prochains rendez-vous
              </div>
              <div className="agenda-upcoming-list">
                {upcomingEvents.map(({ dateKey, event }) => {
                  const cat = CATEGORY_MAP[event.category] ?? CATEGORIES[0];
                  return (
                    <button
                      key={`${dateKey}-${event.id}`}
                      type="button"
                      className="agenda-upcoming-item"
                      onClick={() => {
                        const [y, m] = dateKey.split("-").map(Number);
                        setViewYear(y);
                        setViewMonth(m - 1);
                        setSelectedDay(dateKey);
                      }}
                    >
                      <span
                        className="agenda-pill"
                        style={{ background: cat.bg, color: cat.color }}
                      >
                        {dateKey === todayKey ? "Aujourd'hui" : dateKey.slice(5)}
                        {event.time ? ` · ${event.time}` : ""}
                      </span>
                      <span className="agenda-upcoming-title">
                        {event.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Selected Day Interactive Panel */}
        <div className="agenda-day-panel">
          <div className="agenda-day-header">
            <h4 className="agenda-day-title">
              {formatReadableDay(selectedDay)}
            </h4>
            <span className="tag">
              {selectedEvents.length} élément
              {selectedEvents.length > 1 ? "s" : ""}
            </span>
          </div>

          {/* Quick-add form */}
          <form className="agenda-form" onSubmit={handleAdd}>
            <div className="agenda-form-row">
              <input
                type="text"
                placeholder="Ajouter un rendez-vous, une tâche, une note…"
                aria-label="Titre de l'événement"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <input
                type="time"
                aria-label="Heure"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="agenda-time-input"
              />
            </div>

            <div className="agenda-cat-row">
              <div className="agenda-cats">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`agenda-cat-btn ${
                      category === cat.id ? "active" : ""
                    }`}
                    style={
                      category === cat.id
                        ? {
                            backgroundColor: cat.bg,
                            color: cat.color,
                            borderColor: cat.color,
                          }
                        : undefined
                    }
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="agenda-form-actions">
                <button
                  type="button"
                  className="btn ghost sync-btn"
                  onClick={() => setShowNotesInput((v) => !v)}
                >
                  {showNotesInput ? "Masquer note" : "+ Note"}
                </button>
                <button type="submit" className="btn sync-btn">
                  + Ajouter
                </button>
              </div>
            </div>

            {showNotesInput && (
              <textarea
                placeholder="Détails, lieu, lien ou mémo…"
                aria-label="Notes de l'événement"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            )}
          </form>

          {/* Category filter chips */}
          <div className="agenda-filter-bar">
            <button
              type="button"
              className={`agenda-cat-btn ${filterCat === "all" ? "active" : ""}`}
              onClick={() => setFilterCat("all")}
            >
              Tout
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`agenda-cat-btn ${
                  filterCat === cat.id ? "active" : ""
                }`}
                onClick={() => setFilterCat(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Events list */}
          <div className="agenda-events-list">
            {selectedEvents.length === 0 ? (
              <div className="agenda-empty">
                Rien de prévu pour ce jour. Ajoute un élément ci-dessus !
              </div>
            ) : (
              selectedEvents.map((ev) => {
                const cat = CATEGORY_MAP[ev.category] ?? CATEGORIES[0];
                const isEditing = editingId === ev.id && editDraft;

                if (isEditing && editDraft) {
                  return (
                    <div key={ev.id} className="agenda-event editing">
                      <div className="agenda-form-row">
                        <input
                          type="text"
                          value={editDraft.title}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, title: e.target.value })
                          }
                          aria-label="Modifier le titre"
                        />
                        <input
                          type="time"
                          value={editDraft.time ?? ""}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, time: e.target.value })
                          }
                          className="agenda-time-input"
                          aria-label="Modifier l'heure"
                        />
                      </div>
                      <div className="agenda-cats">
                        {CATEGORIES.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              setEditDraft({ ...editDraft, category: c.id })
                            }
                            className={`agenda-cat-btn ${
                              editDraft.category === c.id ? "active" : ""
                            }`}
                            style={
                              editDraft.category === c.id
                                ? {
                                    backgroundColor: c.bg,
                                    color: c.color,
                                    borderColor: c.color,
                                  }
                                : undefined
                            }
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={editDraft.notes ?? ""}
                        placeholder="Notes…"
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, notes: e.target.value })
                        }
                        rows={2}
                      />
                      <div className="actions" style={{ marginTop: "6px" }}>
                        <button
                          type="button"
                          className="btn sync-btn"
                          onClick={saveEdit}
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          className="btn ghost sync-btn"
                          onClick={() => {
                            setEditingId(null);
                            setEditDraft(null);
                          }}
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={ev.id}
                    className={`agenda-event ${ev.done ? "done" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={ev.done}
                      onChange={() => toggleAgendaEvent(selectedDay, ev.id)}
                      aria-label={`Marquer "${ev.title}" comme terminé`}
                    />
                    <div className="agenda-event-body">
                      <div className="agenda-event-top">
                        <span
                          className="agenda-pill"
                          style={{ background: cat.bg, color: cat.color }}
                        >
                          {cat.label}
                        </span>
                        {ev.time && (
                          <span className="agenda-event-time">{ev.time}</span>
                        )}
                      </div>
                      <b className="agenda-event-title">{ev.title}</b>
                      {ev.notes && (
                        <small className="agenda-event-notes">{ev.notes}</small>
                      )}
                    </div>
                    <div className="agenda-event-actions">
                      <button
                        type="button"
                        className="agenda-icon-btn"
                        title="Modifier"
                        aria-label="Modifier"
                        onClick={() => startEdit(ev)}
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        className="agenda-icon-btn"
                        title="Reporter à demain"
                        aria-label="Reporter à demain"
                        onClick={() =>
                          moveAgendaEvent(
                            selectedDay,
                            addDaysToKey(selectedDay, 1),
                            ev.id
                          )
                        }
                      >
                        ↪️
                      </button>
                      <button
                        type="button"
                        className="agenda-icon-btn"
                        title="Supprimer"
                        aria-label="Supprimer"
                        onClick={() => deleteAgendaEvent(selectedDay, ev.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
