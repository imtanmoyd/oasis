import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { AppNavbar, emitXP, useAuthGuard } from "@/components/oasis/AppNavbar";
import { toast } from "@/components/oasis/Toaster";
import {
  BADGES, BADGE_UNLOCK_MSGS, HABITS, acknowledgeStreakBreak, checkNewBadges,
  checkStreakOnLoad, completeHabit, getBadges, getHabitsToday, getHeatmap, getStreak,
  getUser, getXP, last30Dates, last7Dates, levelFor, nextLevelXP, shortDate, weekdayShort,
} from "@/lib/oasis-storage";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Oasis" },
      { name: "description", content: "Your daily habits, streaks, XP, and badges. All in one judgy place." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  useAuthGuard();
  const [user, setUser] = useState(() => getUser());
  const [habits, setHabits] = useState(() => getHabitsToday());
  const [streak, setStreak] = useState(() => getStreak());
  const [xp, setXp] = useState(() => getXP());
  const [badges, setBadges] = useState(() => getBadges());
  const [heatmap, setHeatmap] = useState(() => getHeatmap());
  const [streakBroken, setStreakBroken] = useState<{ show: boolean; from: number }>({ show: false, from: 0 });
  const [allDoneCelebrate, setAllDoneCelebrate] = useState(false);
  const [unlockBadge, setUnlockBadge] = useState<string | null>(null);
  const [animatedStreak, setAnimatedStreak] = useState(0);

  useEffect(() => {
    setUser(getUser());
    const { broken, brokenFrom } = checkStreakOnLoad();
    if (broken) setStreakBroken({ show: true, from: brokenFrom });
    setStreak(getStreak());
    setHabits(getHabitsToday());
    setXp(getXP());
    setBadges(getBadges());
    setHeatmap(getHeatmap());
  }, []);

  useEffect(() => {
    // animate streak count
    const target = streak.current;
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 20));
    const id = setInterval(() => {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(id); }
      setAnimatedStreak(cur);
    }, 40);
    return () => clearInterval(id);
  }, [streak.current]);

  const lvl = levelFor(xp.total);
  const nextXP = nextLevelXP(xp.total);
  const lvlRange = nextXP - lvl.min || 1;
  const ringPct = Math.min(100, ((xp.total - lvl.min) / lvlRange) * 100);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    const u = user?.username ?? "friend";
    const d = streak.current;
    const dayN = d > 0 ? `Day ${d}` : "Day 0";
    if (h < 12) return `Good morning, ${u} 🌿 ${dayN} of pretending to be healthy.`;
    if (h < 17) return `Still going, ${u}? ${dayN}. Respect, honestly.`;
    if (h < 21) return `Evening, ${u}. ${dayN}. Don't quit now, you've come too far.`;
    return `It's late, ${u}. ${dayN}. Finish your habits and go to sleep.`;
  }, [user, streak.current]);

  const today = new Date();
  const dateStr = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  function onComplete(habitId: string, e: React.MouseEvent) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    confetti({
      particleCount: 60, spread: 60,
      origin: { x: (rect.left + rect.width / 2) / window.innerWidth, y: (rect.top + rect.height / 2) / window.innerHeight },
      colors: ["#10b981", "#06b6d4", "#6ee7b7", "#22d3ee"],
    });
    const habit = HABITS.find((h) => h.id === habitId)!;
    const result = completeHabit(habit.id);
    if (result.alreadyDone) return;
    toast(`+10 XP! ${habit.done}`, "xp");
    setHabits(getHabitsToday());
    setHeatmap(getHeatmap());
    setXp(getXP());
    setStreak(getStreak());
    emitXP();
    if (result.allDone) {
      setAllDoneCelebrate(true);
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 }, colors: ["#10b981", "#06b6d4", "#fbbf24"] });
    }
    const newly = checkNewBadges();
    if (newly.length) {
      setBadges(getBadges());
      setXp(getXP());
      setUnlockBadge(newly[0]);
      emitXP();
    }
  }

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <AppNavbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 animate-fade-in">
        {/* Welcome banner */}
        <header className="space-y-1">
          <p className="text-xs uppercase tracking-widest text-emerald-300/80">{dateStr}</p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">Look at you, actually showing up 🎉</h1>
          <p className="text-white/70 text-base sm:text-lg">{greeting}</p>
        </header>

        {/* Row 1: streak + xp */}
        <section className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 glass-glow rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 text-[14rem] opacity-10 select-none">🔥</div>
            <div className="text-sm text-white/60">Current streak</div>
            <div className="flex items-end gap-3 mt-2">
              <div className="text-7xl sm:text-8xl font-black text-gradient-emerald leading-none">{animatedStreak}</div>
              <div className="pb-2 text-white/60 text-lg">days</div>
            </div>
            <div className="mt-2 text-sm text-white/60">🏆 Longest streak: <span className="text-amber-300 font-semibold">{streak.longest} days</span></div>
            <p className="mt-4 text-white/80">{streakMsg(streak.current)}</p>
          </div>

          <div className="glass rounded-3xl p-6 flex flex-col items-center justify-center">
            <XPRing percent={ringPct} total={xp.total} />
            <div className="mt-4 text-lg font-bold text-emerald-300 text-center">{lvl.name}</div>
            <div className="text-xs text-white/60 mt-1">
              {nextXP === lvl.min ? "Max level. Genuinely impressive." : `${nextXP - xp.total} XP → next level`}
            </div>
          </div>
        </section>

        {/* Row 2: heatmap */}
        <section className="glass rounded-3xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-bold">Your month in <span className="text-gradient-emerald">brutal honesty</span></h2>
            <span className="text-xs text-white/50">last 30 days</span>
          </div>
          <Heatmap data={heatmap} />
          <div className="mt-4 flex items-center gap-2 text-xs text-white/60">
            <span>Less</span>
            {[0, 1, 3, 5].map((v) => <div key={v} className="w-4 h-4 rounded" style={{ background: heatColor(v) }} />)}
            <span>More</span>
          </div>
        </section>

        {/* Row 3: habits */}
        <section>
          <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
            <h2 className="text-lg sm:text-xl font-bold">Today's bare minimum <span className="text-white/40">(you can do this)</span></h2>
            <span className="text-sm text-emerald-300 font-semibold">{habits.completed.length}/5 completed</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden mb-5">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-700" style={{ width: `${(habits.completed.length / 5) * 100}%` }} />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HABITS.map((h) => {
              const done = habits.completed.includes(h.id);
              return (
                <div key={h.id}
                  className={`rounded-3xl p-5 border transition-all duration-300 ${done ? "glass-glow animate-pop" : "glass hover:-translate-y-0.5"}`}>
                  <div className="flex items-start justify-between">
                    <div className="text-4xl">{h.emoji}</div>
                    {done && <span className="text-emerald-300 text-xl">✓</span>}
                  </div>
                  <h3 className={`mt-3 font-bold ${done ? "line-through text-white/60" : ""}`}>{h.name}</h3>
                  <p className="text-xs text-white/55 mt-1">{h.subtitle}</p>
                  <button
                    disabled={done}
                    onClick={(e) => onComplete(h.id, e)}
                    className={`mt-4 w-full py-2.5 rounded-xl text-sm font-semibold transition ${done ? "bg-emerald-500/15 text-emerald-300 cursor-default" : "btn-primary"}`}>
                    {done ? "Done 🎉" : "Mark Done"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Row 4: badges */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-bold">Your trophy cabinet <span className="text-white/40">(it's growing, slowly)</span></h2>
            <span className="text-xs text-white/50">{badges.earned.length}/{BADGES.length} earned</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1 snap-x">
            {BADGES.map((b) => {
              const earned = badges.earned.includes(b.id);
              return (
                <div key={b.id} className={`min-w-[180px] snap-start rounded-2xl p-4 text-center border transition group relative ${earned ? "glass-glow" : "glass opacity-60 hover:opacity-100"}`}>
                  <div className={`text-5xl mb-2 ${earned ? "" : "grayscale blur-[1px]"}`}>{b.emoji}</div>
                  <div className="font-bold text-sm">{b.name}</div>
                  <div className="text-xs text-white/60 mt-1">{earned ? "✅ Earned" : <span title={b.lockedTooltip}>🔒 Locked</span>}</div>
                  {!earned && (
                    <div className="absolute inset-0 rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center p-3 text-xs text-white/80">
                      {b.lockedTooltip}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {badges.earned.length === 0 && (
            <p className="text-sm text-white/50 mt-3">Badge cabinet empty. Like your water bottle probably. 💧</p>
          )}
        </section>

        {/* Row 5: weekly */}
        <section className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold mb-4">Your week in <span className="text-gradient-emerald">brutal honesty</span></h2>
          <WeeklyChart heatmap={heatmap} />
        </section>
      </main>

      {/* Streak broken modal */}
      {streakBroken.show && (
        <Modal>
          <div className="text-7xl text-center mb-4 opacity-70 animate-pulse">💔🔥</div>
          <h3 className="text-2xl font-bold text-center">Your streak of {streakBroken.from} days is gone.</h3>
          <p className="text-white/70 text-center mt-3">Moment of silence. ...Ok. Day 1 starts now. Let's go.</p>
          <button onClick={() => { acknowledgeStreakBreak(); setStreakBroken({ show: false, from: 0 }); }}
            className="btn-primary w-full mt-6">Start Again (with dignity)</button>
        </Modal>
      )}

      {/* All habits done celebration */}
      {allDoneCelebrate && (
        <Modal>
          <div className="text-center">
            <div className="text-7xl animate-pop">🏆</div>
            <h3 className="mt-4 text-3xl font-black text-gradient-emerald">DAILY QUEST COMPLETE</h3>
            <p className="mt-3 text-white/80">You are disgustingly productive today, {user?.username ?? "friend"}.</p>
            <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 font-semibold">+50 XP bonus</div>
            <button onClick={() => setAllDoneCelebrate(false)} className="btn-primary w-full mt-6">Close</button>
          </div>
        </Modal>
      )}

      {/* Badge unlock */}
      {unlockBadge && (() => {
        const b = BADGES.find((x) => x.id === unlockBadge)!;
        return (
          <Modal>
            <div className="text-center">
              <div className="text-7xl animate-pop">{b.emoji}</div>
              <h3 className="mt-4 text-2xl font-bold">🎉 Badge Unlocked: {b.name}</h3>
              <p className="mt-3 text-white/75">{BADGE_UNLOCK_MSGS[b.id]}</p>
              <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-cyan-500/15 text-cyan-300 font-semibold">+25 XP bonus</div>
              <button onClick={() => setUnlockBadge(null)} className="btn-primary w-full mt-6">Nice.</button>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="glass-glow rounded-3xl p-6 sm:p-8 max-w-md w-full animate-slide-up">{children}</div>
    </div>
  );
}

function streakMsg(n: number) {
  if (n === 0) return "No streak yet. Day 0. Everybody starts somewhere. Allegedly.";
  if (n <= 2) return "Just getting started. Don't stop now.";
  if (n <= 6) return "Three days in. You're basically an athlete.";
  if (n <= 13) return "A week?! Call your mom. Tell her the news.";
  if (n <= 29) return "Two weeks of this. We're genuinely impressed.";
  if (n <= 99) return "30 days. You are an actual different human now.";
  return "100 days. We don't know what to say. See a doctor maybe.";
}

function XPRing({ percent, total }: { percent: number; total: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const off = c - (percent / 100) * c;
  return (
    <div className="relative w-44 h-44">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        <circle cx="80" cy="80" r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
        <defs>
          <linearGradient id="xpG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r={r} stroke="url(#xpG)" strokeWidth="10" strokeLinecap="round" fill="none"
          strokeDasharray={c} strokeDashoffset={off} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-3xl font-black">{total}</div>
        <div className="text-xs text-white/60">total XP</div>
      </div>
    </div>
  );
}

function heatColor(v: number) {
  if (v <= 0) return "#1f2937";
  if (v <= 2) return "#065f46";
  if (v <= 4) return "#10b981";
  return "#6ee7b7";
}

function Heatmap({ data }: { data: Record<string, number> }) {
  const dates = last30Dates();
  return (
    <div className="flex flex-wrap gap-1.5">
      {dates.map((d) => {
        const v = data[d] ?? 0;
        return (
          <div key={d}
            title={`${shortDate(d)} — ${v}/5 habits ${v >= 5 ? "🎉" : v === 0 ? "😬" : "✅"}`}
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-md hover:ring-2 hover:ring-emerald-400 transition"
            style={{ background: heatColor(v) }} />
        );
      })}
    </div>
  );
}

function WeeklyChart({ heatmap }: { heatmap: Record<string, number> }) {
  const dates = last7Dates();
  const data = dates.map((d) => ({ day: weekdayShort(d), date: d, value: heatmap[d] ?? 0 }));
  const total = data.reduce((s, x) => s + x.value, 0);
  const pct = Math.round((total / 35) * 100);
  let msg = "Rough week. We believe in you anyway. Barely.";
  if (pct >= 80) msg = "Incredibly consistent. Suspicious, even.";
  else if (pct >= 50) msg = "Decent week. Room to grow. You know this.";
  return (
    <>
      <div className="h-56">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" fontSize={12} />
            <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} stroke="rgba(255,255,255,0.5)" fontSize={12} />
            <Tooltip
              contentStyle={{ background: "#0d1117", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 12 }}
              labelStyle={{ color: "#a7f3d0" }}
              formatter={(v) => [`${Number(v)}/5 habits (+${Number(v) * 10} XP)`, "Done"]}
            />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.date} fill={d.value === 0 ? "#ef4444" : d.value <= 2 ? "#f59e0b" : d.value <= 4 ? "#06b6d4" : "#10b981"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-white/70 mt-3">
        This week: <span className="text-emerald-300 font-semibold">{total}/35</span> habits ({pct}%). {msg}
      </p>
    </>
  );
}
