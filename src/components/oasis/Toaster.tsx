import { useEffect, useState } from "react";

type ToastKind = "success" | "xp" | "warning" | "error";
type Toast = { id: number; kind: ToastKind; msg: string };

let listeners: Array<(t: Toast) => void> = [];
let counter = 0;

export function toast(msg: string, kind: ToastKind = "success") {
  const t: Toast = { id: ++counter, kind, msg };
  listeners.forEach((l) => l(t));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    const onToast = (t: Toast) => {
      setItems((prev) => [...prev, t].slice(-3));
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 3000);
    };
    listeners.push(onToast);
    return () => { listeners = listeners.filter((l) => l !== onToast); };
  }, []);

  const colors: Record<ToastKind, string> = {
    success: "from-emerald-500/20 to-emerald-500/5 border-emerald-400/40 text-emerald-100",
    xp: "from-cyan-500/20 to-cyan-500/5 border-cyan-400/40 text-cyan-100",
    warning: "from-amber-500/20 to-amber-500/5 border-amber-400/40 text-amber-100",
    error: "from-rose-500/20 to-rose-500/5 border-rose-400/40 text-rose-100",
  };

  return (
    <div className="fixed z-[100] bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 flex flex-col gap-2 pointer-events-none">
      {items.map((t) => (
        <div key={t.id}
          className={`pointer-events-auto px-4 py-3 rounded-2xl border bg-gradient-to-br ${colors[t.kind]} backdrop-blur-xl shadow-xl animate-slide-up text-sm font-medium max-w-sm sm:ml-auto`}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
