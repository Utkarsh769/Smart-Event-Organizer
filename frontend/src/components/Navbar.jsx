import { CalendarDays, LayoutDashboard, Sparkles } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Overview" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/create", label: "Create Event" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 pt-4 sm:pt-6">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-xl">
        <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link to="/" className="flex items-center gap-3 text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-400 text-slate-950 shadow-lg shadow-fuchsia-500/30">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.3em] text-fuchsia-300/80">
                Event Studio
              </p>
              <p className="text-lg font-semibold text-white">Smart Event Organizer</p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-white text-slate-950 shadow-lg shadow-white/20"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200">
            <Sparkles className="h-4 w-4" />
            Planning mode
            <LayoutDashboard className="h-4 w-4 opacity-70" />
          </div>
        </div>
      </div>
    </header>
  );
}