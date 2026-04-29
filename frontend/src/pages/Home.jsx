import { ArrowRight, CalendarCheck2, IndianRupee, Users } from "lucide-react";
import { Link } from "react-router-dom";

const highlights = [
  {
    title: "Built for smooth planning",
    description: "Capture event details, budgets, timelines, and guest notes from one clean flow.",
    icon: CalendarCheck2,
  },
  {
    title: "Budget visibility",
    description: "Keep spending visible so you can compare plans and avoid last-minute surprises.",
    icon: IndianRupee,
  },
  {
    title: "Guest-ready organization",
    description: "Track invitees and build events that feel coordinated from kickoff to celebration.",
    icon: Users,
  },
];

export default function Home() {
  return (
    <section className="space-y-8 sm:space-y-10">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(217,70,239,0.28),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(34,211,238,0.22),_transparent_34%),linear-gradient(135deg,_rgba(15,23,42,0.95),_rgba(2,6,23,0.92))] p-8 shadow-2xl shadow-fuchsia-950/20 sm:p-10">
          <div className="mb-6 inline-flex items-center rounded-full border border-fuchsia-400/30 bg-fuchsia-400/10 px-4 py-2 text-sm text-fuchsia-100">
            Smart planning, polished presentation
          </div>
          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
              Plan events that look intentional before the first guest even arrives.
            </h1>
            <p className="max-w-xl text-base text-slate-300 sm:text-lg">
              Organize your event ideas, shape a realistic budget, and move from concept to dashboard
              in minutes with a cleaner workflow.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/create"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5"
            >
              Start a new event
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View dashboard
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Events organized", value: "50+" },
              { label: "Budget clarity", value: "100%" },
              { label: "Planning speed", value: "3x faster" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-semibold text-white">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-[2rem] border border-cyan-400/20 bg-cyan-400/10 p-6 text-left shadow-lg shadow-cyan-950/20">
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-200/80">Event flow</p>
            <div className="mt-5 space-y-4">
              {["Capture event brief", "Review budget and guests", "Track everything in dashboard"].map(
                (step, index) => (
                  <div key={step} className="flex items-start gap-4 rounded-2xl bg-slate-950/40 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                      0{index + 1}
                    </div>
                    <p className="pt-1 text-sm text-slate-100">{step}</p>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-900 p-6 text-left">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Why it feels better</p>
            <p className="mt-4 text-lg font-medium text-white">
              A cleaner interface keeps the focus on decisions, not on fighting the form.
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              The updated UI is designed around quick scanning, clear actions, and better feedback while
              creating or reviewing events.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {highlights.map(({ title, description, icon: Icon }) => (
          <article
            key={title}
            className="rounded-[1.75rem] border border-white/10 bg-slate-900/80 p-6 text-left shadow-lg shadow-slate-950/30"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-fuchsia-300">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-white">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}