import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/oasis/Logo";
import { toast } from "@/components/oasis/Toaster";
import { getUser, setUser, setAuth, todayISO } from "@/lib/oasis-storage";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in to Oasis — Oh, You're Back. Or New." },
      { name: "description", content: "Create your Oasis account or sign in. No server, no spam, just your localStorage and bad decisions." },
      { property: "og:title", content: "Sign in to Oasis" },
      { property: "og:description", content: "Welcome back. Or welcome in. We don't judge." },
    ],
  }),
  component: AuthPage,
});

const QUOTES = [
  "Your body is a temple. You've been treating it like a 24/7 convenience store.",
  "Hydration is free. Excuses are also free. Choose wisely.",
  "Sleep is the best legal performance enhancer. Just saying.",
  "The best time to start was yesterday. Second best? Right now.",
  "You don't need motivation. You need a 45-day streak and mild peer pressure.",
];

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ u?: string; p?: string; form?: string }>({});
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 4000);
    return () => clearInterval(t);
  }, []);

  function shake() {
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove("animate-shake");
    void el.offsetWidth;
    el.classList.add("animate-shake");
  }

  function validate(): boolean {
    const e: { u?: string; p?: string } = {};
    if (mode === "signup") {
      if (username.length < 3 || username.length > 20) e.u = "Username too short. Like your attention span.";
      else if (!/^[a-zA-Z0-9_]+$/.test(username)) e.u = "Letters, numbers, underscores. That's the rule.";
      if (password.length < 6) e.p = "Password needs 6+ chars. Put in the effort.";
    } else {
      if (!username) e.u = "Username required. We need to know who's lying to us.";
      if (!password) e.p = "Password required. Don't make us guess.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) { shake(); return; }
    setLoading(true);
    setTimeout(() => {
      if (mode === "signup") {
        const existing = getUser();
        if (existing && existing.username.toLowerCase() === username.toLowerCase()) {
          setErrors({ form: "User already exists. Try logging in. Or pick a less obvious name." });
          setLoading(false); shake(); return;
        }
        setUser({ username, password, avatar_initial: username[0].toUpperCase(), joinDate: todayISO() });
        setAuth({ isLoggedIn: true, username });
        toast(`Welcome to Oasis, ${username}! Don't mess this up.`, "success");
        navigate({ to: "/dashboard" });
      } else {
        const existing = getUser();
        if (!existing || existing.username !== username || existing.password !== password) {
          setErrors({ form: "Wrong credentials. Classic." });
          setLoading(false); shake(); return;
        }
        setAuth({ isLoggedIn: true, username });
        toast(`Welcome back, ${username}. Try not to break your streak.`, "success");
        navigate({ to: "/dashboard" });
      }
    }, 500);
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* LEFT */}
      <div className="relative hidden md:flex items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-3xl opacity-40 animate-blob" style={{ background: "radial-gradient(circle, #10b981, transparent 70%)" }} />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-3xl opacity-30 animate-blob" style={{ background: "radial-gradient(circle, #06b6d4, transparent 70%)", animationDelay: "3s" }} />
        </div>
        <div className="max-w-md">
          <Logo size={40} />
          <div className="mt-12 min-h-[10rem]">
            {QUOTES.map((q, i) => (
              <p key={i} className={`text-2xl lg:text-3xl font-semibold leading-snug absolute transition-opacity duration-1000 max-w-md ${i === quoteIdx ? "opacity-100" : "opacity-0"}`}>
                <span className="text-gradient-emerald">"</span>{q}<span className="text-gradient-emerald">"</span>
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div ref={cardRef} className="glass rounded-3xl p-6 sm:p-8 w-full max-w-md">
          <div className="md:hidden mb-6"><Logo /></div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Oh, you're back. Or new.</h2>
          <p className="text-white/60 text-sm mt-1">We don't judge. Much.</p>

          <div className="mt-6 grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/5 border border-white/5">
            <button onClick={() => { setMode("signup"); setErrors({}); }} className={`py-2 px-3 rounded-xl text-sm font-medium transition ${mode === "signup" ? "bg-emerald-500/20 text-emerald-200" : "text-white/60 hover:text-white"}`}>
              I'm New Here (sadly)
            </button>
            <button onClick={() => { setMode("login"); setErrors({}); }} className={`py-2 px-3 rounded-xl text-sm font-medium transition ${mode === "login" ? "bg-emerald-500/20 text-emerald-200" : "text-white/60 hover:text-white"}`}>
              I've Been Here Before
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm text-white/70">Username</label>
              <input
                value={username} onChange={(e) => setUsername(e.target.value)}
                className={`mt-1 w-full px-4 py-3 rounded-xl bg-white/5 border outline-none transition focus:border-emerald-400 ${errors.u ? "border-rose-500" : "border-white/10"}`}
                placeholder="future_legend"
                autoComplete="username"
              />
              {errors.u && <p className="text-xs text-rose-400 mt-1">{errors.u}</p>}
            </div>
            <div>
              <label className="text-sm text-white/70">Password</label>
              <div className="relative mt-1">
                <input
                  type={showPw ? "text" : "password"}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border outline-none transition focus:border-emerald-400 ${errors.p ? "border-rose-500" : "border-white/10"}`}
                  placeholder="••••••"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                />
                <button type="button" onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-emerald-400 text-sm">
                  {showPw ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.p && <p className="text-xs text-rose-400 mt-1">{errors.p}</p>}
            </div>
            {errors.form && <p className="text-sm text-rose-400">{errors.form}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
              {loading ? "..." : mode === "signup" ? "Create My Oasis" : "Let Me In"}
            </button>

            {mode === "login" && (
              <ForgotLine />
            )}
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-white/40">
            <div className="flex-1 h-px bg-white/10" />
            — or take the easy road —
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="space-y-2">
            <button onClick={() => toast("Social login coming soon! For now, just pick a username. It takes 10 seconds.", "warning")}
              className="w-full py-3 rounded-xl border border-white/15 hover:border-emerald-400/40 hover:bg-white/5 transition flex items-center justify-center gap-3 text-sm">
              <GoogleIcon /> Continue with Google
            </button>
            <button onClick={() => toast("Social login coming soon! For now, just pick a username. It takes 10 seconds.", "warning")}
              className="w-full py-3 rounded-xl border border-white/15 hover:border-emerald-400/40 hover:bg-white/5 transition flex items-center justify-center gap-3 text-sm">
              <XIcon /> Continue with X
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ForgotLine() {
  const [show, setShow] = useState(false);
  return (
    <div className="text-center">
      <button type="button" onClick={() => setShow((s) => !s)} className="text-xs text-white/60 hover:text-emerald-400">
        Forgot password?
      </button>
      {show && (
        <p className="text-xs text-white/60 mt-2">
          This app uses localStorage. There's no server. Clear your browser data and start fresh. Sorry. 😬
        </p>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
