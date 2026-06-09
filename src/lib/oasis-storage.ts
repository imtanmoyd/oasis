// Oasis localStorage layer - all client-side, SSR-safe.

export type User = { username: string; password: string; avatar_initial: string; joinDate: string };
export type Auth = { isLoggedIn: boolean; username?: string };
export type HabitsToday = { date: string; completed: string[] };
export type Streak = { current: number; longest: number; lastCompletedDate: string | null; brokenAcknowledged?: boolean };
export type XP = { total: number; level: number };
export type Badges = { earned: string[] };
export type Heatmap = Record<string, number>;
export type HabitCounts = Record<string, number>;
export type Pomodoro = { sessionsToday: number; totalSessions: number; date: string };

const K = {
  user: "oasis_user",
  auth: "oasis_auth",
  habits: "oasis_habits",
  habitCounts: "oasis_habit_counts",
  streak: "oasis_streak",
  xp: "oasis_xp",
  badges: "oasis_badges",
  heatmap: "oasis_heatmap",
  pomodoro: "oasis_pomodoro",
  perfectDays: "oasis_perfect_days",
};

const isClient = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isClient()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, val: T) {
  if (!isClient()) return;
  localStorage.setItem(key, JSON.stringify(val));
}

export const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const yesterdayISO = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const HABITS = [
  { id: "water", emoji: "💧", name: "Drink 8 Glasses of Water", subtitle: "Yes, coffee counts as negative water.", done: "Hydrated! You're basically a plant. 🌱" },
  { id: "sleep", emoji: "😴", name: "Sleep Before 11 PM", subtitle: "Your future self is begging you.", done: "In bed on time? Who even are you? 👑" },
  { id: "steps", emoji: "🚶", name: "Walk 5000 Steps", subtitle: "Your legs exist. Use them occasionally.", done: "Steps done. Your legs say thank you. Reluctantly." },
  { id: "screen", emoji: "📵", name: "Take a Screen Break", subtitle: "20 minutes away from this very screen. The irony.", done: "Screen break taken. Your eyes just exhaled. 👀" },
  { id: "meditate", emoji: "🧘", name: "Meditate for 5 Mins", subtitle: "Sit quietly. Think nothing. Fail. Try again.", done: "5 minutes of peace. Rare. Powerful. Valid. 🧘" },
] as const;

export type HabitId = typeof HABITS[number]["id"];

// ---------- accessors ----------
export const getUser = () => read<User | null>(K.user, null);
export const setUser = (u: User) => write(K.user, u);

export const getAuth = () => read<Auth>(K.auth, { isLoggedIn: false });
export const setAuth = (a: Auth) => write(K.auth, a);

export const getHabitsToday = (): HabitsToday => {
  const today = todayISO();
  const stored = read<HabitsToday>(K.habits, { date: today, completed: [] });
  if (stored.date !== today) {
    const fresh = { date: today, completed: [] };
    write(K.habits, fresh);
    return fresh;
  }
  return stored;
};
export const setHabitsToday = (h: HabitsToday) => write(K.habits, h);

export const getHabitCounts = () => read<HabitCounts>(K.habitCounts, {});
export const setHabitCounts = (c: HabitCounts) => write(K.habitCounts, c);

export const getStreak = (): Streak => read(K.streak, { current: 0, longest: 0, lastCompletedDate: null });
export const setStreak = (s: Streak) => write(K.streak, s);

export const getXP = (): XP => read(K.xp, { total: 0, level: 1 });
export const setXP = (x: XP) => write(K.xp, x);

export const getBadges = (): Badges => read(K.badges, { earned: [] });
export const setBadges = (b: Badges) => write(K.badges, b);

export const getHeatmap = (): Heatmap => read(K.heatmap, {});
export const setHeatmap = (h: Heatmap) => write(K.heatmap, h);

export const getPomodoro = (): Pomodoro => {
  const today = todayISO();
  const p = read<Pomodoro>(K.pomodoro, { sessionsToday: 0, totalSessions: 0, date: today });
  if (p.date !== today) {
    const fresh = { ...p, sessionsToday: 0, date: today };
    write(K.pomodoro, fresh);
    return fresh;
  }
  return p;
};
export const setPomodoro = (p: Pomodoro) => write(K.pomodoro, p);

export const getPerfectDays = (): string[] => read<string[]>(K.perfectDays, []);
export const setPerfectDays = (d: string[]) => write(K.perfectDays, d);

// ---------- streak logic ----------
export function checkStreakOnLoad(): { broken: boolean; brokenFrom: number } {
  const streak = getStreak();
  if (!streak.lastCompletedDate || streak.current === 0) return { broken: false, brokenFrom: 0 };
  const today = todayISO();
  const yest = yesterdayISO();
  if (streak.lastCompletedDate === today || streak.lastCompletedDate === yest) {
    return { broken: false, brokenFrom: 0 };
  }
  // broken
  const brokenFrom = streak.current;
  if (!streak.brokenAcknowledged) {
    setStreak({ current: 0, longest: streak.longest, lastCompletedDate: null, brokenAcknowledged: false });
    return { broken: true, brokenFrom };
  }
  return { broken: false, brokenFrom: 0 };
}

export function acknowledgeStreakBreak() {
  const s = getStreak();
  setStreak({ ...s, brokenAcknowledged: true });
}

// ---------- XP & levels ----------
export const LEVELS = [
  { min: 0, max: 99, name: "Couch Philosopher", level: 1 },
  { min: 100, max: 299, name: "Accidental Athlete", level: 2 },
  { min: 300, max: 599, name: "Suspiciously Consistent", level: 3 },
  { min: 600, max: 999, name: "Wellness Warrior", level: 4 },
  { min: 1000, max: Infinity, name: "Oasis Legend (Seek Help)", level: 5 },
];

export function levelFor(xp: number) {
  return LEVELS.find((l) => xp >= l.min && xp <= l.max) ?? LEVELS[0];
}
export function nextLevelXP(xp: number) {
  const cur = levelFor(xp);
  const next = LEVELS.find((l) => l.min > cur.min);
  return next ? next.min : cur.min;
}

export function addXP(amount: number): { newTotal: number; leveledUp: boolean; level: number } {
  const cur = getXP();
  const newTotal = cur.total + amount;
  const newLevel = levelFor(newTotal).level;
  const leveledUp = newLevel > cur.level;
  setXP({ total: newTotal, level: newLevel });
  return { newTotal, leveledUp, level: newLevel };
}

// ---------- habit complete ----------
export function completeHabit(id: HabitId) {
  const today = todayISO();
  const habits = getHabitsToday();
  if (habits.completed.includes(id)) return { alreadyDone: true, allDone: false };
  habits.completed = [...habits.completed, id];
  setHabitsToday(habits);

  const counts = getHabitCounts();
  counts[id] = (counts[id] ?? 0) + 1;
  setHabitCounts(counts);

  const hm = getHeatmap();
  hm[today] = habits.completed.length;
  setHeatmap(hm);

  addXP(10);

  const allDone = habits.completed.length === HABITS.length;
  if (allDone) {
    addXP(50);
    // update streak
    const s = getStreak();
    const today2 = todayISO();
    if (s.lastCompletedDate !== today2) {
      const yest = yesterdayISO();
      const newCurrent = s.lastCompletedDate === yest ? s.current + 1 : 1;
      const newLongest = Math.max(s.longest, newCurrent);
      setStreak({ current: newCurrent, longest: newLongest, lastCompletedDate: today2, brokenAcknowledged: false });
    }
    const pd = getPerfectDays();
    if (!pd.includes(today2)) setPerfectDays([...pd, today2]);
  }
  return { alreadyDone: false, allDone };
}

// ---------- badges ----------
export type BadgeDef = {
  id: string;
  emoji: string;
  name: string;
  description: string;
  lockedTooltip: string;
  check: () => boolean;
};

export const BADGES: BadgeDef[] = [
  { id: "streak7", emoji: "🔥", name: "7-Day Streak", description: "Complete 7 consecutive days",
    lockedTooltip: "7 days straight. You'll get there. Maybe.", check: () => getStreak().longest >= 7 },
  { id: "hydration", emoji: "💧", name: "Hydration Hero", description: "Log water habit 7 times",
    lockedTooltip: "Drink water. It's literally free.", check: () => (getHabitCounts().water ?? 0) >= 7 },
  { id: "earlybird", emoji: "🌅", name: "Early Bird", description: "Log sleep habit 5 times",
    lockedTooltip: "Sleep before 11PM. Radical concept.", check: () => (getHabitCounts().sleep ?? 0) >= 5 },
  { id: "stepchamp", emoji: "👟", name: "Step Champion", description: "Log steps habit 10 times",
    lockedTooltip: "Walk. Outside. Like a human.", check: () => (getHabitCounts().steps ?? 0) >= 10 },
  { id: "zen", emoji: "🧘", name: "Zen Master", description: "Log meditation 7 times",
    lockedTooltip: "5 mins of silence. You can do this.", check: () => (getHabitCounts().meditate ?? 0) >= 7 },
  { id: "streak30", emoji: "🔥", name: "30-Day Streak", description: "Complete 30 consecutive days",
    lockedTooltip: "30 days. A different human awaits.", check: () => getStreak().longest >= 30 },
  { id: "xpgrind", emoji: "⚡", name: "XP Grinder", description: "Reach 500 total XP",
    lockedTooltip: "500 XP. Keep logging. Keep earning.", check: () => getXP().total >= 500 },
  { id: "legend", emoji: "🏆", name: "Oasis Legend", description: "Reach level 5 (1000 XP)",
    lockedTooltip: "Max level. We haven't met anyone here yet.", check: () => getXP().total >= 1000 },
  { id: "detox", emoji: "📵", name: "Detox Champion", description: "Log screen break 10 times",
    lockedTooltip: "Put the phone down. You know where it is.", check: () => (getHabitCounts().screen ?? 0) >= 10 },
  { id: "firstquest", emoji: "🌿", name: "First Quest", description: "Complete all 5 habits in one day",
    lockedTooltip: "One perfect day. That's all it takes to start.", check: () => getPerfectDays().length >= 1 },
];

export const BADGE_UNLOCK_MSGS: Record<string, string> = {
  streak7: "A week of consistency. We're slightly impressed.",
  hydration: "You drink water. Welcome to functioning humanity.",
  earlybird: "Sleep schedule located. Treasure it.",
  stepchamp: "Your shoes finally have a purpose.",
  zen: "Inner peace acquired. Or at least rented.",
  streak30: "30 days. Statistically, you're built different.",
  xpgrind: "500 XP. You're addicted now. Sorry.",
  legend: "Max level. Touch grass. As a reward.",
  detox: "10 screen breaks. Your eyes just teared up. Gratitude.",
  firstquest: "First perfect day. The journey of a thousand miles, etc.",
};

export function checkNewBadges(): string[] {
  const earned = getBadges().earned;
  const newly: string[] = [];
  for (const b of BADGES) {
    if (!earned.includes(b.id) && b.check()) newly.push(b.id);
  }
  if (newly.length) {
    setBadges({ earned: [...earned, ...newly] });
    newly.forEach(() => addXP(25));
  }
  return newly;
}

// ---------- pomodoro ----------
export function completePomodoroSession() {
  const p = getPomodoro();
  setPomodoro({ ...p, sessionsToday: p.sessionsToday + 1, totalSessions: p.totalSessions + 1, date: todayISO() });
  return addXP(15);
}

// ---------- chime ----------
export function playChime() {
  if (!isClient()) return;
  try {
    const Ctx = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    const ctx = new Ctx();
    const notes = [523.25, 659.25, 783.99]; // C E G
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + i * 0.15 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.7);
    });
  } catch { /* no audio, no problem */ }
}

// ---------- logout (keeps progress) ----------
export function logout() { setAuth({ isLoggedIn: false }); }

// ---------- last 30 days, last 7 days ----------
export function last30Dates(): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = 29; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    const y = x.getFullYear();
    const m = String(x.getMonth() + 1).padStart(2, "0");
    const dd = String(x.getDate()).padStart(2, "0");
    out.push(`${y}-${m}-${dd}`);
  }
  return out;
}
export function last7Dates(): string[] {
  return last30Dates().slice(-7);
}

// Pretty short date label (e.g. "Jun 5")
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
export function weekdayShort(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short" });
}
