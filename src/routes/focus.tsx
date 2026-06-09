import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppNavbar, emitXP, useAuthGuard } from "@/components/oasis/AppNavbar";
import { toast } from "@/components/oasis/Toaster";
import { addXP, completePomodoroSession, getPomodoro, playChime } from "@/lib/oasis-storage";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus — Oasis Pomodoro" },
      { name: "description", content: "The Focus Dungeon. Phone goes here, you don't." },
    ],
  }),
  component: FocusPage,
});

type Mode = "deep" | "tiny" | "big";
const MODES: Record<Mode, { name: string; mins: number; label: string }> = {
  deep: { name: "🔥 Deep Suffer", mins: 25, label: "Deep Suffer (25 min)" },
  tiny: { name: "☕ Tiny Break", mins: 5, label: "Tiny Break (5 min)" },
  big: { name: "🌴 Big Break", mins: 15, label: "Big Break (15 min)" },
};

const CHALLENGES = [
  { e: "💧", t: "Drink a glass of water. Right now. We're watching." },
  { e: "🙆", t: "10 shoulder rolls. You've earned it, desk goblin." },
  { e: "👀", t: "Look 20 feet away for 20 seconds. Your eyes are crying internally." },
  { e: "🚶", t: "Walk around for 2 minutes. You have legs. Use them." },
  { e: "🧘", t: "Take 5 deep breaths. In through nose, out through existential dread." },
  { e: "🤸", t: "Stretch your back. It's been through a lot today." },
  { e: "💪", t: "10 desk push-ups. Yes, right now. We'll wait." },
  { e: "🥱", t: "Yawn deliberately. It resets your brain. Science." },
  { e: "🖐️", t: "Shake out your hands. You've been gripping that mouse like it owes you money." },
  { e: "🌬️", t: "Open a window. Get some fresh air. Touch grass, metaphorically." },
];

function FocusPage() {
  useAuthGuard();
  const [mode, setMode] = useState<Mode>("deep");
  const [remaining, setRemaining] = useState(MODES.deep.mins * 60);
  const [running, setRunning] = useState(false);
  const [sessionNum, setSessionNum] = useState(1);
  const [pomo, setPomo] = useState(() => getPomodoro());
  const [challenge, setChallenge] = useState<null | typeof CHALLENGES[number]>(null);
  const [pulse, setPulse] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);
  useEffect(() => { setPomo(getPomodoro()); }, []);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setRunning(false);
          onComplete();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  function changeMode(m: Mode) {
    if (running) return;
    setMode(m);
    setRemaining(MODES[m].mins * 60);
  }

  function start() { setRunning(true); }
  function pause() { setRunning(false); if (intervalRef.current) clearInterval(intervalRef.current); }
  function reset() {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRemaining(MODES[mode].mins * 60);
  }

  function onComplete() {
    playChime();
    setPulse(true); setTimeout(() => setPulse(false), 1500);
    toast("Session complete. You survived. Barely. ☕", "success");
    if (mode === "deep") {
      completePomodoroSession();
      emitXP();
      const fresh = getPomodoro();
      setPomo(fresh);
      toast("+15 XP for focusing like an actual adult.", "xp");
      setChallenge(CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]);
      const next = sessionNum + 1;
      if (next <= 4) {
        const suggest: Mode = next === 4 ? "big" : "tiny";
        setTimeout(() => {
          toast(suggest === "big" ? "Big Break — You've earned it, champ." : "Time for a Tiny Break.", "warning");
          setMode(suggest);
          setRemaining(MODES[suggest].mins * 60);
        }, 1500);
        setSessionNum(next);
      } else {
        setSessionNum(1);
      }
    }
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const totalSec = MODES[mode].mins * 60;
  const pct = ((totalSec - remaining) / totalSec) * 100;

  const isFocus = mode === "deep";
  const isBreak = mode !== "deep";

  return (
    <div className={`min-h-screen pb-24 md:pb-12 transition-all ${running && isFocus ? "ambient-focus" : running && isBreak ? "ambient-break" : ""}`}>
      <AppNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-fade-in">
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">The Focus <span className="text-gradient-emerald">Dungeon</span></h1>
          <p className="text-white/65 mt-2">Phone goes here. You don't.</p>
        </header>

        <div className="flex flex-col items-center">
          <div className="text-sm text-emerald-300 font-semibold mb-3">{MODES[mode].name}</div>
          <TimerRing percent={pct} mm={mm} ss={ss} pulse={pulse} />
          <div className="text-sm text-white/60 mt-4">Suffering Session {sessionNum} of 4</div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button key={m} onClick={() => changeMode(m)} disabled={running}
              className={`py-3 px-4 rounded-2xl text-sm font-semibold transition border ${mode === m ? "border-emerald-400 bg-emerald-500/15 text-emerald-200" : "border-white/10 bg-white/5 text-white/70 hover:border-emerald-400/50"} disabled:opacity-50`}>
              {MODES[m].label}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!running ? (
            <button onClick={start} className="btn-primary text-base">🔒 Lock In</button>
          ) : (
            <button onClick={pause} className="btn-ghost text-base">⏸ Pause (Weak Move)</button>
          )}
          <button onClick={reset} className="btn-ghost text-base">🔄 Reset (Coward)</button>
        </div>

        <section className="mt-10 glass rounded-3xl p-5">
          <h2 className="text-sm uppercase tracking-wider text-white/50 mb-3">Today's grind</h2>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Sessions today" value={`${pomo.sessionsToday} 🍅`} />
            <StatCard label="Total XP focus" value={`${pomo.totalSessions * 15} ⚡`} />
            <StatCard label="All-time" value={`${pomo.totalSessions}`} />
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/60 mb-2">
              <span>Daily target</span>
              <span>{Math.min(4, pomo.sessionsToday)}/4 sessions</span>
            </div>
            <div className="flex gap-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={`flex-1 h-10 rounded-xl flex items-center justify-center text-2xl border transition ${i < pomo.sessionsToday ? "border-emerald-400/50 bg-emerald-500/15" : "border-white/10 bg-white/5 opacity-40"}`}>
                  🍅
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {challenge && (
        <div className="fixed inset-x-0 bottom-20 md:bottom-6 px-4 z-50">
          <div className="max-w-md mx-auto glass-glow rounded-3xl p-5 animate-slide-up">
            <div className="flex items-start gap-3">
              <div className="text-4xl">{challenge.e}</div>
              <div className="flex-1">
                <div className="text-xs uppercase text-emerald-300 tracking-wider">Health challenge</div>
                <div className="text-sm font-medium mt-1">{challenge.t}</div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => { setChallenge(null); addXP(5); emitXP(); toast("+5 XP. Body says thanks.", "xp"); }}
                className="btn-primary flex-1">Done ✅</button>
              <button onClick={() => { setChallenge(null); toast("Skipped. Your body remembers.", "warning"); }}
                className="btn-ghost flex-1">Skip (coward)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TimerRing({ percent, mm, ss, pulse }: { percent: number; mm: string; ss: string; pulse: boolean }) {
  const r = 130;
  const c = 2 * Math.PI * r;
  const off = c - (percent / 100) * c;
  return (
    <div className={`relative w-72 h-72 sm:w-80 sm:h-80 ${pulse ? "animate-pulse-glow rounded-full" : ""}`}>
      <svg viewBox="0 0 300 300" className="w-full h-full -rotate-90">
        <circle cx="150" cy="150" r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="14" fill="none" />
        <defs>
          <linearGradient id="timerG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle cx="150" cy="150" r={r} stroke="url(#timerG)" strokeWidth="14" strokeLinecap="round" fill="none"
          strokeDasharray={c} strokeDashoffset={off} style={{ transition: "stroke-dashoffset 0.7s linear" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-6xl sm:text-7xl font-black tracking-tighter tabular-nums">{mm}:{ss}</div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-center">
      <div className="text-[10px] uppercase tracking-wider text-white/50">{label}</div>
      <div className="text-lg font-bold mt-1">{value}</div>
    </div>
  );
}
