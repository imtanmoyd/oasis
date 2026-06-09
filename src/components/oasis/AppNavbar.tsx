import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { getAuth, getHabitsToday, getPomodoro, getStreak, getUser, getXP, levelFor, logout, nextLevelXP } from "@/lib/oasis-storage";
import { toast } from "./Toaster";

export function AppNavbar() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [user, setUserState] = useState(() => getUser());
  const [xp, setXp] = useState(() => getXP());
  const [streak, setStreakState] = useState(() => getStreak());
  const [habits, setHabits] = useState(() => getHabitsToday());
  const [pomo, setPomo] = useState(() => getPomodoro());
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setUserState(getUser()); setXp(getXP()); setStreakState(getStreak());
      setHabits(getHabitsToday()); setPomo(getPomodoro());
    };
    refresh();
    const i = setInterval(refresh, 1500);
    const onStorage = () => refresh();
    const onXpEvent = () => { refresh(); setPulse(true); setTimeout(() => setPulse(false), 900); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("oasis:xp", onXpEvent);
    return () => { clearInterval(i); window.removeEventListener("storage", onStorage); window.removeEventListener("oasis:xp", onXpEvent); };
  }, []);

  const lvl = levelFor(xp.total);
  const initial = user?.avatar_initial ?? "?";

  function handleLogout() {
    logout();
    toast("Logged out. Your streak is safe. Don't ghost us.", "success");
    navigate({ to: "/" });
  }

  const navItems = [
    { to: "/dashboard" as const, label: "Dashboard", mobile: "🏠 Home" },
    { to: "/leaderboard" as const, label: "Leaderboard", mobile: "🏆 Fame" },
    { to: "/focus" as const, label: "Focus", mobile: "⏱️ Grind" },
  ];

  return (
    <>
      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-[#0d1117]/75 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link to="/dashboard"><Logo size={28} /></Link>
          <div className="hidden md:flex items-center gap-2 text-sm">
            {navItems.map((n) => (
              <Link key={n.to} to={n.to}
                className={`px-3 py-2 rounded-xl transition ${pathname === n.to ? "bg-emerald-500/15 text-emerald-200" : "text-white/70 hover:text-white hover:bg-white/5"}`}>
                {n.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2 sm:gap-3 relative">
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-xs font-medium ${pulse ? "animate-pulse-glow" : ""}`}>
              <span className="text-emerald-300">⚡ {lvl.name}</span>
              <span className="text-white/50">·</span>
              <span className="text-white/70">{xp.total} XP</span>
            </div>
            <button onClick={() => setOpen((o) => !o)}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center font-bold text-[#0d1117] hover:scale-105 transition">
              {initial}
            </button>
            {open && (
              <div className="absolute right-0 top-12 w-64 glass rounded-2xl p-3 z-50 animate-fade-in">
                <div className="px-2 pb-2 border-b border-white/5">
                  <div className="text-sm font-semibold">{user?.username ?? "guest"}</div>
                  <div className="text-xs text-emerald-300">{lvl.name}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 py-3 text-xs">
                  <Stat label="XP" value={xp.total} />
                  <Stat label="Streak" value={`🔥 ${streak.current}`} />
                  <Stat label="Today" value={`${habits.completed.length}/5`} />
                  <Stat label="Sessions" value={`🍅 ${pomo.sessionsToday}`} />
                </div>
                <button onClick={() => { setOpen(false); toast("Profile editor coming. Probably.", "warning"); }}
                  className="w-full text-left px-2 py-2 rounded-xl hover:bg-white/5 text-sm">Profile</button>
                <button onClick={() => { setOpen(false); toast("Settings coming. We need settings first.", "warning"); }}
                  className="w-full text-left px-2 py-2 rounded-xl hover:bg-white/5 text-sm">Settings</button>
                <button onClick={handleLogout} className="w-full text-left px-2 py-2 rounded-xl hover:bg-rose-500/10 text-rose-300 text-sm">Logout</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-xl bg-[#0d1117]/90 border-t border-white/5">
        <div className="grid grid-cols-3">
          {navItems.map((n) => (
            <Link key={n.to} to={n.to}
              className={`py-3 text-center text-xs font-medium transition ${pathname === n.to ? "text-emerald-300" : "text-white/60"}`}>
              {n.mobile}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="glass rounded-xl px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-white/50">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}

export function useAuthGuard() {
  const navigate = useNavigate();
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!getAuth().isLoggedIn) navigate({ to: "/auth" });
  }, [navigate]);
}

export function emitXP() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("oasis:xp"));
}

export function _nextLevelHelper(xp: number) { return nextLevelXP(xp); }
