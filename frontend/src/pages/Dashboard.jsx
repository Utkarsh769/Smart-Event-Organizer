import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  ClipboardCopy,
  Filter,
  IndianRupee,
  PencilLine,
  RefreshCcw,
  Search,
  Share2,
  Trash2,
  Users,
} from "lucide-react";
import { deleteEvent, fetchEvents, updateEvent } from "../lib/api";

function toDateInputValue(date) {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getPromotionTemplates(event) {
  const dateLabel = event.date ? formatDate(event.date) : "soon";
  const guestCount = event.guests?.length || 0;
  const budgetLabel = Number.isFinite(event.budget) ? formatCurrency(event.budget) : "";

  const whatsapp = `You're invited: *${event.title}*\n\n🗓️ ${dateLabel}\n💸 Budget: ${budgetLabel}\n👥 Guests: ${guestCount}\n\n${event.description}`;
  const instagram = `${event.title} ✨\n\n📅 ${dateLabel}\n${event.description}\n\n#eventplanning #celebration #smartorganizer`;
  const reminder = `Reminder: ${event.title} on ${dateLabel}. See you there!`;

  return [
    { id: "whatsapp", label: "WhatsApp Invite", text: whatsapp },
    { id: "instagram", label: "Instagram Caption", text: instagram },
    { id: "reminder", label: "Short Reminder", text: reminder },
  ];
}

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function ModalShell({ title, description, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur"
      />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900 shadow-2xl shadow-slate-950/60">
        <div className="border-b border-white/10 px-6 py-5">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">{description}</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [query, setQuery] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [sortKey, setSortKey] = useState("dateAsc");

  const [editingEvent, setEditingEvent] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    date: "",
    budget: "",
    guests: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const [deletingEvent, setDeletingEvent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(""), 2200);
  };

  const handleRefresh = async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load events right now.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadInitialEvents() {
      try {
        const data = await fetchEvents();
        if (isMounted) {
          setEvents(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Unable to load events right now.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadInitialEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const totalBudget = events.reduce((sum, event) => sum + (event.budget || 0), 0);
    const totalGuests = events.reduce((sum, event) => sum + (event.guests?.length || 0), 0);

    return [
      { label: "Total events", value: events.length, icon: CalendarClock },
      { label: "Combined budget", value: formatCurrency(totalBudget), icon: IndianRupee },
      { label: "Tracked guests", value: totalGuests, icon: Users },
    ];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const min = minBudget === "" ? null : Number(minBudget);
    const max = maxBudget === "" ? null : Number(maxBudget);
    const now = new Date();

    const matches = (event) => {
      if (normalizedQuery) {
        const haystack = `${event.title || ""} ${event.description || ""}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      if (min !== null && (!Number.isFinite(event.budget) || event.budget < min)) return false;
      if (max !== null && (!Number.isFinite(event.budget) || event.budget > max)) return false;

      if (upcomingOnly) {
        const eventDate = new Date(event.date);
        if (Number.isNaN(eventDate.getTime()) || eventDate < now) return false;
      }

      return true;
    };

    const compare = (a, b) => {
      switch (sortKey) {
        case "dateDesc":
          return new Date(b.date) - new Date(a.date);
        case "budgetAsc":
          return (a.budget || 0) - (b.budget || 0);
        case "budgetDesc":
          return (b.budget || 0) - (a.budget || 0);
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "dateAsc":
        default:
          return new Date(a.date) - new Date(b.date);
      }
    };

    return events.filter(matches).slice().sort(compare);
  }, [events, maxBudget, minBudget, query, sortKey, upcomingOnly]);

  const openEdit = (event) => {
    setEditingEvent(event);
    setEditForm({
      title: event.title || "",
      description: event.description || "",
      date: toDateInputValue(event.date),
      budget: event.budget ?? "",
      guests: (event.guests || []).join(", "),
    });
  };

  const handleSaveEdit = async () => {
    if (!editingEvent?._id) return;
    if (!editForm.title || !editForm.description || !editForm.date || editForm.budget === "") {
      showToast("Please fill in title, description, date, and budget.");
      return;
    }

    try {
      setIsSaving(true);
      const updated = await updateEvent(editingEvent._id, {
        title: editForm.title,
        description: editForm.description,
        date: editForm.date,
        budget: Number(editForm.budget),
        guests: editForm.guests
          .split(",")
          .map((guest) => guest.trim())
          .filter(Boolean),
      });

      setEvents((prev) => prev.map((evt) => (evt._id === updated._id ? updated : evt)));
      setEditingEvent(null);
      showToast("Event updated.");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to update event.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEvent?._id) return;
    try {
      setIsDeleting(true);
      await deleteEvent(deletingEvent._id);
      setEvents((prev) => prev.filter((evt) => evt._id !== deletingEvent._id));
      setDeletingEvent(null);
      showToast("Event deleted.");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to delete event.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-gradient-to-r from-slate-900 via-slate-900 to-fuchsia-950/40 p-8 shadow-2xl shadow-slate-950/30 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Overview</p>
          <h1 className="mt-3 text-4xl font-semibold text-white">Your event dashboard</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Review every active event, compare budgets, and keep your planning progress visible at a glance.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <RefreshCcw className="h-4 w-4" />
          Refresh events
        </button>
      </div>

      <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/20 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events by title or description..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
              <IndianRupee className="h-4 w-4 text-slate-400" />
              <input
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                placeholder="Min budget"
                type="number"
                min="0"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
              <IndianRupee className="h-4 w-4 text-slate-400" />
              <input
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                placeholder="Max budget"
                type="number"
                min="0"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-200">Upcoming only</span>
              </div>
              <button
                type="button"
                onClick={() => setUpcomingOnly((prev) => !prev)}
                className={`h-6 w-11 rounded-full border transition ${
                  upcomingOnly ? "border-emerald-400/40 bg-emerald-400/30" : "border-white/10 bg-white/5"
                }`}
              >
                <span
                  className={`block h-5 w-5 translate-x-0.5 rounded-full bg-white transition ${
                    upcomingOnly ? "translate-x-5 bg-emerald-100" : "bg-white"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Sort</p>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none"
          >
            <option value="dateAsc">Date (soonest first)</option>
            <option value="dateDesc">Date (latest first)</option>
            <option value="budgetAsc">Budget (low to high)</option>
            <option value="budgetDesc">Budget (high to low)</option>
            <option value="newest">Newest created</option>
          </select>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
            Showing <span className="font-semibold text-white">{filteredEvents.length}</span> of{" "}
            <span className="font-semibold text-white">{events.length}</span> events
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {summary.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-[1.5rem] border border-white/10 bg-slate-900/80 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-fuchsia-300">
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-10 text-center text-slate-300">
          Loading your events...
        </div>
      ) : null}

      {!isLoading && error ? (
        <div className="rounded-[2rem] border border-rose-400/30 bg-rose-400/10 p-6 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      {!isLoading && !error && events.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-white/15 bg-slate-900/60 p-10 text-center">
          <p className="text-xl font-semibold text-white">No events yet</p>
          <p className="mt-3 text-sm text-slate-300">
            Create your first event to start building a smarter planning dashboard.
          </p>
        </div>
      ) : null}

      {!isLoading && !error && events.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredEvents.map((event) => (
            <article
              key={event._id}
              className="rounded-[1.75rem] border border-white/10 bg-slate-900/85 p-6 text-left shadow-lg shadow-slate-950/20"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-fuchsia-300/70">
                    Scheduled event
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">{event.title}</h2>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100">
                    {formatDate(event.date)}
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(event)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/10"
                  >
                    <PencilLine className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingEvent(event)}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs font-medium text-rose-100 transition hover:bg-rose-400/15"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-300">{event.description}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Budget</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {formatCurrency(event.budget)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Guests</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {event.guests?.length || 0}
                  </p>
                </div>
              </div>

              {event.guests?.length ? (
                <div className="mt-5">
                  <p className="text-sm font-medium text-slate-200">Guest list</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {event.guests.map((guest) => (
                      <span
                        key={`${event._id}-${guest}`}
                        className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200"
                      >
                        {guest}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-white">Promote</p>
                  <div className="text-xs text-slate-400">Copy or share templates</div>
                </div>

                <div className="mt-4 grid gap-3">
                  {getPromotionTemplates(event).map((template) => (
                    <div key={template.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-100">{template.label}</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await copyToClipboard(template.text);
                              showToast("Copied to clipboard.");
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/10"
                          >
                            <ClipboardCopy className="h-4 w-4" />
                            Copy
                          </button>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(template.text)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-100 transition hover:bg-emerald-400/15"
                          >
                            <Share2 className="h-4 w-4" />
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              if (navigator.share) {
                                try {
                                  await navigator.share({ text: template.text });
                                } catch {
                                  // ignore cancel
                                }
                              } else {
                                await copyToClipboard(template.text);
                                showToast("Copied to clipboard (share not supported).");
                              }
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-xs font-medium text-cyan-100 transition hover:bg-cyan-400/15"
                          >
                            <Share2 className="h-4 w-4" />
                            Share
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-slate-300">
                        {template.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/10 bg-slate-900/90 px-4 py-2 text-sm text-white shadow-xl shadow-slate-950/40">
          {toast}
        </div>
      ) : null}

      {editingEvent ? (
        <ModalShell
          title="Edit event"
          description="Update details"
          onClose={() => (isSaving ? null : setEditingEvent(null))}
        >
          <div className="grid gap-4">
            <label className="space-y-2 text-left">
              <span className="text-sm font-medium text-slate-200">Event title</span>
              <input
                value={editForm.title}
                onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
              />
            </label>
            <label className="space-y-2 text-left">
              <span className="text-sm font-medium text-slate-200">Description</span>
              <textarea
                rows="4"
                value={editForm.description}
                onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-left">
                <span className="text-sm font-medium text-slate-200">Event date</span>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, date: e.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-fuchsia-400/60"
                />
              </label>
              <label className="space-y-2 text-left">
                <span className="text-sm font-medium text-slate-200">Budget</span>
                <input
                  type="number"
                  min="0"
                  value={editForm.budget}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, budget: e.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
                />
              </label>
            </div>
            <label className="space-y-2 text-left">
              <span className="text-sm font-medium text-slate-200">Guests (comma-separated)</span>
              <textarea
                rows="3"
                value={editForm.guests}
                onChange={(e) => setEditForm((prev) => ({ ...prev, guests: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
              />
            </label>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setEditingEvent(null)}
                className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveEdit}
                className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </ModalShell>
      ) : null}

      {deletingEvent ? (
        <ModalShell
          title="Delete event?"
          description="This action cannot be undone"
          onClose={() => (isDeleting ? null : setDeletingEvent(null))}
        >
          <p className="text-sm leading-6 text-slate-300">
            You’re about to delete <span className="font-semibold text-white">{deletingEvent.title}</span>. This will
            remove it from your dashboard.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setDeletingEvent(null)}
              className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="inline-flex items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-400/15 px-5 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isDeleting ? "Deleting..." : "Delete event"}
            </button>
          </div>
        </ModalShell>
      ) : null}
    </section>
  );
}