"use client";

import { useSyncExternalStore } from "react";

type Language = "en" | "te" | "hi";
const labels: Record<string, [string, string]> = {
  Home: ["హోమ్", "होम"],
  Live: ["లైవ్", "लाइव"],
  Videos: ["వీడియోలు", "वीडियो"],
  Games: ["గేమ్స్", "गेम्स"],
  Guild: ["గిల్డ్", "गिल्ड"],
  Community: ["కమ్యూనిటీ", "कम्युनिटी"],
  Leaderboard: ["ర్యాంకింగ్స్", "लीडरबोर्ड"],
  "Sign in": ["సైన్ ఇన్", "साइन इन"],
  Dashboard: ["డ్యాష్‌బోర్డ్", "डैशबोर्ड"],
  More: ["మరిన్ని", "और"],
  "Many games. One community.": ["ఎన్నో ఆటలు. ఒకే కమ్యూనిటీ.", "कई गेम। एक समुदाय।"],
  "Watch live": ["లైవ్ చూడండి", "लाइव देखें"],
  "Live hub": ["లైవ్ హబ్", "लाइव हब"],
  Subscribe: ["సబ్‌స్క్రైబ్", "सब्सक्राइब"],
  "Join Discord": ["డిస్కార్డ్‌లో చేరండి", "डिस्कॉर्ड से जुड़ें"],
};
const eventName = "dragon-language";
const subscribe = (callback: () => void) => {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(eventName, callback); window.removeEventListener("storage", callback); };
};
const getLanguage = (): Language => {
  try {
    const value = localStorage.getItem("dragon-language");
    return value === "te" || value === "hi" ? value : "en";
  } catch { return "en"; }
};
const getServerLanguage = (): Language => "en";
export function useDragonLanguage() {
  return useSyncExternalStore(subscribe, getLanguage, getServerLanguage);
}
export function DragonText({ text }: { text: string }) {
  const lang = useDragonLanguage();
  return <>{lang === "en" ? text : labels[text]?.[lang === "te" ? 0 : 1] ?? text}</>;
}
export function LanguageToggle() {
  const lang = useDragonLanguage();
  return (
    <select aria-label="Navigation language" title="Navigation language" value={lang} onChange={event => {
      try { localStorage.setItem("dragon-language", event.target.value); } catch {}
      window.dispatchEvent(new Event(eventName));
    }} className="rounded-full border border-line bg-panel px-2 py-1.5 text-xs text-text">
      <option value="en">EN</option>
      <option value="te">తెలుగు</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
}
