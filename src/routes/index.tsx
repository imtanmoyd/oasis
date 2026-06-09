import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/oasis/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Oasis — Track Habits, Stay Focused, Pretend You Have Your Life Together" },
      { name: "description", content: "Oasis is a sarcastic wellness app for people who actually finish things. Build streaks, earn badges, and become suspiciously consistent." },
      { property: "og:title", content: "Oasis — Wellness With a Personality" },
      { property: "og:description", content: "Track habits, earn XP, and feel mild shame in the best way possible." },
    ],
  }),
  component: Landing,
});

const TAGLINES = [
  "Track habits. Stay focused. Pretend you have your life together.",
  "Build streaks. Earn badges. Become suspiciously consistent.",
  "Your body is a temple. This app is the renovation crew.",
];

function Typewriter() {
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");

  useEffect(() => {
    const full = TAGLINES[idx];
    let t: number;
    if (phase === "typing") {
      if (shown.length < full.length) {
        t = window.setTimeout(() => setShown(full.slice(0, shown.length + 1)), 40);
      } else {
        t = window.setTimeout(() => setPhase("deleting"), 2200);
      }
    } else if (phase === "deleting") {
      if (shown.length > 0) t = window.setTimeout(() => setShown(full.slice(0, shown.length - 1)), 18);
      else { setIdx((i) => (i + 1) % TAGLINES.length); setPhase("typing"); }
    }
    return () => clearTimeout(t);
  }, [shown, phase, idx]);

  return (
    <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.05] min-h-[4em] sm:min-h-[3.2em]">
      <span className="text-gradient-emerald">{shown}</span>
      <span className="inline-block w-[3px] h-[0.9em] bg-emerald-400 ml-1 align-middle animate-pulse" />
    </h1>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all ${scrolled ? "backdrop-blur-xl bg-[#0d1117]/70 border-b border-white/5" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Logo size={32} />
        <div className="hidden md:flex items-center gap-8 text-sm text-white/70">
          <a href="#features" className="hover:text-emerald-400 transition">Features</a>
          <a href="#how" className="hover:text-emerald-400 transition">How It Works</a>
          <a href="#testimonials" className="hover:text-emerald-400 transition">Testimonials</a>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/auth" className="btn-ghost text-sm">Sign In</Link>
          <Link to="/auth" className="btn-primary text-sm">Get Started</Link>
        </div>
      </div>
    </nav>
  );
}

function FloatingStat({ emoji, value, label, style }: { emoji: string; value: string; label: string; style?: React.CSSProperties }) {
  return (
    <div className="glass rounded-2xl px-4 py-3 absolute hidden md:flex items-center gap-3 animate-float-slow" style={style}>
      <span className="text-2xl">{emoji}</span>
      <div>
        <div className="font-bold text-emerald-300">{value}</div>
        <div className="text-xs text-white/60">{label}</div>
      </div>
    </div>
  );
}

function Landing() {
  const featuresRef = useRef<HTMLDivElement>(null);
  const scrollY = useScrollY();

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-24 pb-12 px-4 sm:px-6">
        {/* orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full blur-3xl opacity-30 animate-blob" style={{ background: "radial-gradient(circle, #10b981, transparent 70%)" }} />
          <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full blur-3xl opacity-25 animate-blob" style={{ background: "radial-gradient(circle, #06b6d4, transparent 70%)", animationDelay: "4s" }} />
          <div className="absolute bottom-0 left-1/3 w-[360px] h-[360px] rounded-full blur-3xl opacity-20 animate-blob" style={{ background: "radial-gradient(circle, #10b981, transparent 70%)", animationDelay: "8s" }} />
        </div>

        <div className="max-w-6xl mx-auto w-full relative">
          <Typewriter />
          <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-2xl">
            Oasis — for people who download wellness apps and actually use them.
            You're already better than 90% of people.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/auth" className="btn-primary text-base sm:text-lg">Fine, Let's Do This →</Link>
            <button onClick={() => featuresRef.current?.scrollIntoView({ behavior: "smooth" })} className="btn-ghost text-base sm:text-lg">
              Show Me The Magic First
            </button>
          </div>

          <FloatingStat emoji="🔥" value="12,400" label="active streaks" style={{ top: "10%", right: "8%", transform: `translateY(${scrollY * -0.15}px)` }} />
          <FloatingStat emoji="💧" value="3.2M" label="habits logged" style={{ top: "55%", right: "18%", animationDelay: "1s", transform: `translateY(${scrollY * -0.25}px)` }} />
          <FloatingStat emoji="🏆" value="890K" label="badges earned" style={{ top: "30%", left: "55%", animationDelay: "2s", transform: `translateY(${scrollY * -0.2}px)` }} />
          <FloatingStat emoji="⏱️" value="450K" label="focus sessions" style={{ top: "70%", right: "5%", animationDelay: "3s", transform: `translateY(${scrollY * -0.3}px)` }} />
        </div>
      </section>

      {/* Features */}
      <section id="features" ref={featuresRef} className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">What you get <span className="text-gradient-emerald">(actually working)</span></h2>
            <p className="mt-3 text-white/60">Four small features. One large personality.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              { e: "🗓️", t: "Habit Tracker", d: "5 daily habits. Check them off. Feel superior." },
              { e: "🔥", t: "Streak System", d: "Break it and feel genuine shame. We don't make the rules." },
              { e: "🏆", t: "Leaderboard", d: "Find out who among your friends actually has discipline." },
              { e: "⏱️", t: "Pomodoro Mode", d: "Work hard. Then drink water like a functioning adult." },
            ].map((f) => (
              <div key={f.t} className="glass rounded-3xl p-7 hover:-translate-y-1 hover:border-emerald-400/30 transition-all duration-300">
                <div className="text-4xl mb-4">{f.e}</div>
                <h3 className="text-xl font-bold mb-2">{f.t}</h3>
                <p className="text-white/65">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 px-4 sm:px-6 bg-gradient-to-b from-transparent via-emerald-950/10 to-transparent">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-center mb-14">How this whole thing <span className="text-gradient-emerald">works</span></h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "01", icon: "🪪", t: "Sign up in 10 seconds", d: "Username + password. That's the whole quiz." },
              { n: "02", icon: "✅", t: "Log your daily habits", d: "Check off 5 small wellness tasks. Bask in the dopamine." },
              { n: "03", icon: "🏆", t: "Level up. Earn badges. Win.", d: "Climb the leaderboard. Destroy your friends. Lovingly." },
            ].map((s) => (
              <div key={s.n} className="glass rounded-3xl p-7 relative">
                <div className="text-7xl font-black text-emerald-400/15 absolute top-3 right-5">{s.n}</div>
                <div className="text-4xl mb-4">{s.icon}</div>
                <h3 className="text-xl font-bold mb-2">{s.t}</h3>
                <p className="text-white/65">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-center mb-14">Real <span className="text-gradient-emerald">(allegedly)</span> reviews</h2>
          <div className="grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-visible">
            {[
              { q: "I haven't missed a day in 30 days. My friends think I'm a different person. They're right.", n: "Priya, 21" },
              { q: "The sarcasm hit different at 2AM when it told me to go to sleep.", n: "Aryan, 19" },
              { q: "I opened this app as a joke. Now I have a 45-day streak. Help.", n: "Rohan, 22" },
            ].map((t) => (
              <div key={t.n} className="glass rounded-3xl p-6 min-w-[260px]">
                <div className="text-amber-400 mb-3">⭐⭐⭐⭐⭐</div>
                <p className="text-white/80 italic">"{t.q}"</p>
                <div className="mt-4 text-sm text-emerald-300">— {t.n}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <Logo />
            <p className="text-sm text-white/50 mt-1">Oasis. Drink water. Sleep. Repeat.</p>
          </div>
          <div className="flex gap-6 text-sm text-white/60">
            <a className="hover:text-emerald-400" href="#">About</a>
            <a className="hover:text-emerald-400" href="#">Privacy</a>
            <a className="hover:text-emerald-400" href="#">Contact</a>
          </div>
          <div className="text-xs text-white/50">Made with 💚 and mild sarcasm</div>
        </div>
      </footer>
    </div>
  );
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const onScroll = () => setY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return y;
}
