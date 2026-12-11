"use client";

import { useEffect, useState } from "react";

export function DragonIntro() {
  const [show, setShow] = useState(false);
  const dismiss = () => {
    try { sessionStorage.setItem("dragon-intro-v1", "1"); } catch {}
    setShow(false);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("dragon-intro-v1")) return;
    } catch { return; }
    setShow(true);
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem("dragon-intro-v1", "1"); } catch {}
      setShow(false);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, []);

  if (!show) return null;
  return (
    <div className="dragon-intro">
      <div className="dragon-intro-mark" aria-hidden="true">&#40845;</div>
      <div className="relative text-center">
        <p className="font-mono text-xs uppercase tracking-[0.4em] text-emerald-300">The dragon awakens</p>
        <p className="mt-4 font-display text-6xl font-extrabold uppercase tracking-tight sm:text-8xl">Dragon Up</p>
        <p className="mt-3 text-sm text-emerald-200">Many games. One community.</p>
      </div>
      <button type="button" className="absolute bottom-8 right-8 rounded-full border border-white/30 px-5 py-2 text-sm text-white" onClick={dismiss}>Skip intro</button>
    </div>
  );
}
