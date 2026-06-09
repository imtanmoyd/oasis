import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppNavbar, useAuthGuard } from "@/components/oasis/AppNavbar";
import { getHabitsToday, getHeatmap, getStreak, getUser, getXP, last7Dates, levelFor, nextLevelXP } from "@/lib/oasis-storage";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — Oasis" },
      { name: "description", content: "The wall of shame and fame. See where you stand among Oasis users." },
    ],
  }),
  component: Leaderboard,
});

type Row = {
  username: string; level: string; streak: number; xp: number; isUser?: boolean; change: -1 | 0 | 1;
};

const FAKE: Row[] = [
  { username: "HealthGod_99", level: "Oasis Legend (Seek Help)", streak: 87, xp: 2840, change: 0 },
  { username: "ZenQueen", level: "Wellness Warrior", streak: 54, xp: 1920, change: 1 },
  { username: "StepBro2024", level: "Wellness Warrior", streak: 41, xp: 1650, change: -1 },
  { username: "MeditationMike", level: "Suspiciously Consistent", streak: 33, xp: 1240, change: 1 },
  { username: "HydrationNation", level: "Suspiciously Consistent", streak: 28, xp: 980, change: 0 },
  { username: "EarlyBirdVibes", level: "Accidental Athlete", streak: 19, xp: 720, change: 1 },
  { username: "SleepSchedule", level: "Accidental Athlete", streak: 14, xp: 540, change: -1 },
  { username: "SnackBreaker", level: "Accidental Athlete", streak: 9, xp: 380, change: 0 },
  { username: "JustStarted_fr", level: "Couch Philosopher", streak: 4, xp: 180, change: 1 },
  { username: "WaterWho", level: "Couch Philosopher", streak: 1, xp: 60, change: -1 },
];

function Leaderboard() {
  useAuthGuard();
  const [scope, setScope] = useState<"global" | "friends">("global");
  const [user, setUser] = useState(() => getUser());
  const [xp, setXp] = useState(() => getXP());
  const [streak, setStreak] = useState(() => getStreak());
  const [habits, setHabits] = useState(() => getHabitsToday());

  useEffect(() => {
    setUser(getUser()); setXp(getXP()); setStreak(getStreak()); setHabits(getHabitsToday());
  }, []);

  const rows = useMemo<Row[]>(() => {
    const me: Row = {
      username: user?.username ?? "you",
      level: levelFor(xp.total).name,
      streak: streak.current,
      xp: xp.total,
      isUser: true,
      change: 0,
    };
    const arr = [...FAKE, me].sort((a, b) => b.xp - a.xp).slice(0, 10);
    if (!arr.find((r) => r.isUser)) arr[arr.length - 1] = me;
    return arr.sort((a, b) => b.xp - a.xp);
  }, [user, xp.total, streak.current]);

  const myRank = rows.findIndex((r) => r.isUser) + 1;
  const habitsThisWeek = useMemo(() => {
    const hm = getHeatmap();
    return last7Dates().reduce((s, d) => s + (hm[d] ?? 0), 0);
  }, [habits.completed.length]);

  const myXP = xp.total;
  const aboveMe = rows[myRank - 2];
  const xpToNext = aboveMe ? Math.max(1, aboveMe.xp - myXP + 1) : nextLevelXP(myXP) - myXP;

  let rankMsg = "Mid-table. Comfortable. Suspiciously comfortable.";
  if (myRank <= 3) rankMsg = "Podium. Actual podium. Tell someone.";
  else if (myRank >= 8) rankMsg = "Lower half. For now. Emphasis on for now.";

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <AppNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-fade-in">
        <header className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">The Wall of <span className="text-gradient-emerald">Shame & Fame</span></h1>
          <p className="text-white/65 mt-2">See where you stand. Try not to feel things.</p>
        </header>

        <div className="flex gap-2 mb-4">
          <button onClick={() => setScope("global")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${scope === "global" ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40" : "btn-ghost"}`}>
            🌍 Global (Strangers)
          </button>
          <button onClick={() => setScope("friends")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${scope === "friends" ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40" : "btn-ghost"}`}>
            👥 Friends (People Who Know You)
          </button>
        </div>
        {scope === "friends" && (
          <p className="text-xs text-amber-300/90 mb-4">Friends sync coming soon. For now, compete with strangers.</p>
        )}

        {myRank === 1 && (
          <div className="glass-glow rounded-2xl p-4 mb-4 text-center text-emerald-200 font-semibold">
            You're #1. Please go outside.
          </div>
        )}

        <div className="glass rounded-3xl overflow-hidden">
          <div className="hidden sm:grid grid-cols-[60px_60px_1fr_180px_100px_100px_60px] gap-2 px-4 py-3 text-xs uppercase tracking-wider text-white/50 border-b border-white/5">
            <div>Rank</div><div></div><div>User</div><div>Level</div><div>Streak</div><div>XP</div><div></div>
          </div>
          {rows.map((r, i) => {
            const rank = i + 1;
            const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "";
            const podiumTint = rank === 1 ? "from-amber-400/15" : rank === 2 ? "from-slate-300/10" : rank === 3 ? "from-orange-400/10" : "";
            return (
              <div key={r.username}
                className={`grid grid-cols-[40px_40px_1fr_100px_60px] sm:grid-cols-[60px_60px_1fr_180px_100px_100px_60px] gap-2 px-4 py-3 items-center border-b border-white/5 last:border-none transition
                  ${r.isUser ? "bg-emerald-500/10 border-l-4 !border-l-emerald-400" : `hover:bg-white/5 ${podiumTint && `bg-gradient-to-r ${podiumTint} to-transparent`}`}`}>
                <div className="font-bold text-white/80">#{rank}</div>
                <div className="text-2xl">{medal || ""}</div>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-[#0d1117] font-bold text-sm shrink-0">
                    {r.username[0].toUpperCase()}
                  </div>
                  <div className="truncate">
                    <div className="font-semibold text-sm truncate">{r.username}</div>
                    {r.isUser && <div className="text-[10px] text-emerald-300">← That's you. No comment.</div>}
                    <div className="sm:hidden text-[11px] text-white/50 truncate">{r.level}</div>
                  </div>
                </div>
                <div className="hidden sm:block text-xs text-white/70 truncate">{r.level}</div>
                <div className="text-sm text-amber-300 font-semibold">🔥 {r.streak}</div>
                <div className="hidden sm:block text-sm font-bold">{r.xp}</div>
                <div className="hidden sm:block text-center">
                  {r.change === 1 ? <span className="text-emerald-400">↑</span> : r.change === -1 ? <span className="text-rose-400">↓</span> : <span className="text-white/30">—</span>}
                </div>
              </div>
            );
          })}
        </div>
        {myRank === 10 && (
          <p className="text-xs text-white/60 mt-3 ml-2">Dead last. The only way is up. Statistically.</p>
        )}

        <section className="mt-8 glass rounded-3xl p-6">
          <h2 className="text-lg font-bold mb-4">Your Stats</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatBox label="Current rank" value={`#${myRank}`} />
            <StatBox label="XP to next" value={`${xpToNext}`} />
            <StatBox label="Habits this week" value={`${habitsThisWeek}/35`} />
            <StatBox label="Current streak" value={`🔥 ${streak.current}`} />
          </div>
          <p className="mt-4 text-emerald-200">{rankMsg}</p>
        </section>
      </main>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-glow rounded-2xl p-4">
      <div className="text-[10px] uppercase tracking-wider text-white/50">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  );
}
