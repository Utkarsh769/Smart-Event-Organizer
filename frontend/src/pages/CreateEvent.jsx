import { useMemo, useState } from "react";
import { ArrowRight, CalendarRange, CircleAlert, IndianRupee, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createEvent } from "../lib/api";

export default function CreateEvent() {
  const navigate = useNavigate();
  const [event, setEvent] = useState({
    title: "",
    description: "",
    date: "",
    budget: "",
    guests: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const guestPreview = useMemo(
    () =>
      event.guests
        .split(",")
        .map((guest) => guest.trim())
        .filter(Boolean),
    [event.guests]
  );

  const handleChange = (e) => {
    setEvent({ ...event, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!event.title || !event.description || !event.date || !event.budget) {
      setStatus({
        type: "error",
        message: "Please fill in the title, description, date, and budget before submitting.",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setStatus({ type: "", message: "" });

      await createEvent({
        ...event,
        budget: Number(event.budget),
        guests: guestPreview,
      });

      setStatus({ type: "success", message: "Event created successfully. Redirecting to dashboard..." });
      navigate("/dashboard");
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Something went wrong while creating the event.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-fuchsia-500/20 via-slate-900 to-cyan-400/10 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-fuchsia-200/80">Create and launch</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Build your next event in one clean form.</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Add the essentials, shape the budget, and list expected guests. Once saved, the dashboard
          becomes your live planning view.
        </p>

        <div className="mt-8 space-y-4">
          {[
            {
              title: "Core details first",
              text: "Name the event, capture a short brief, and assign a target date.",
              icon: CalendarRange,
            },
            {
              title: "Budget confidence",
              text: "Set a realistic budget from the start so later decisions stay grounded.",
              icon: IndianRupee,
            },
            {
              title: "Guest planning",
              text: "Add guests as a quick comma-separated list for an early attendance snapshot.",
              icon: Users,
            },
          ].map(({ title, text, icon: Icon }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-fuchsia-200">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-white">{title}</p>
                  <p className="text-sm text-slate-300">{text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/40 sm:p-8"
      >
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Event brief</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Create Event</h2>
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
            Required fields only
          </div>
        </div>

        <div className="grid gap-5">
          <label className="space-y-2 text-left">
            <span className="text-sm font-medium text-slate-200">Event title</span>
            <input
              name="title"
              value={event.title}
              placeholder="Annual Team Summit"
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
            />
          </label>

          <label className="space-y-2 text-left">
            <span className="text-sm font-medium text-slate-200">Description</span>
            <textarea
              name="description"
              rows="4"
              value={event.description}
              placeholder="Share the goal, format, or atmosphere you want this event to deliver."
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="space-y-2 text-left">
              <span className="text-sm font-medium text-slate-200">Event date</span>
              <input
                type="date"
                name="date"
                value={event.date}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-fuchsia-400/60"
              />
            </label>

            <label className="space-y-2 text-left">
              <span className="text-sm font-medium text-slate-200">Budget</span>
              <input
                type="number"
                min="0"
                name="budget"
                value={event.budget}
                placeholder="50000"
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
              />
            </label>
          </div>

          <label className="space-y-2 text-left">
            <span className="text-sm font-medium text-slate-200">Guests</span>
            <textarea
              name="guests"
              rows="3"
              value={event.guests}
              placeholder="Aarav, Priya, Neha, Marketing Team"
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-fuchsia-400/60"
            />
          </label>
        </div>

        {status.message ? (
          <div
            className={`mt-6 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
              status.type === "error"
                ? "border-rose-400/30 bg-rose-400/10 text-rose-100"
                : "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
            }`}
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{status.message}</span>
          </div>
        ) : null}

        {guestPreview.length ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
            <p className="text-sm font-medium text-white">Guest preview</p>
            <p className="mt-2 text-sm text-slate-300">
              {guestPreview.length} guest{guestPreview.length > 1 ? "s" : ""} ready to track
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {guestPreview.map((guest) => (
                <span key={guest} className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                  {guest}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Creating event..." : "Create event"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}