"use client";

import { useEffect, useRef, useState } from "react";

export function JadeDragon({ mode = "hero" }: { mode?: "hero" | "awaken" | "grow" | "helix" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const box = wrap.current;
    if (!box) return;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setEnabled(visible && !motion.matches);
    }, { rootMargin: "180px" });
    observer.observe(box);
    const onMotion = () => setEnabled(visible && !motion.matches);
    motion.addEventListener("change", onMotion);
    return () => { observer.disconnect(); motion.removeEventListener("change", onMotion); };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const send = () => {
      raf = 0;
      const bounds = wrap.current?.getBoundingClientRect();
      if (!bounds) return;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
      frame.current?.contentWindow?.postMessage({
        type: "dragon-scene", mode, progress,
        active: !document.hidden,
        theme: document.documentElement.dataset.theme,
      }, "*");
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(send); };
    const loadedFrame = frame.current;
    loadedFrame?.addEventListener("load", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pg-theme", schedule);
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      loadedFrame?.removeEventListener("load", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pg-theme", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [enabled, mode]);

  return (
    <div ref={wrap} className="jade-stage" aria-hidden="true">
      <span className="jade-symbol">&#40845;</span>
      {enabled ? <iframe ref={frame} src={`/dragon-scene/index.html?mode=${mode}`} sandbox="allow-scripts" title="Decorative animated jade dragon" tabIndex={-1} className="jade-frame" /> : null}
    </div>
  );
}
