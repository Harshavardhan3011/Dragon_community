(function () {
  window.addEventListener("message", (event) => {
    if (event.source !== parent || event.origin !== new URL(document.URL).origin) return;
    const data = event.data;
    if (!data || data.type !== "dragon-scene") return;
    const theme = data.theme === "light" ? "light" : "dark";
    if (document.documentElement.dataset.theme !== theme) {
      document.documentElement.dataset.theme = theme;
      window.dispatchEvent(new Event("du-theme"));
    }
    if (window.DragonScene) {
      window.DragonScene.active = Boolean(data.active);
      const p = Math.max(0, Math.min(1, Number(data.progress) || 0));
      const mode = data.mode;
      const narrow = window.innerWidth < 480;
      if (mode === "grow") {
        window.DragonScene.drive = { mode: "grow", p, x: 0, y: 0, z: -1, s: narrow ? 1.05 : 1.25, egg: 1 };
      } else if (mode === "helix") {
        window.DragonScene.drive = { mode: "helix", p, x: 0, y: -0.3, z: -2.4, s: narrow ? 0.96 : 1.12, fire: 0.6 };
      } else if (mode === "awaken") {
        window.DragonScene.drive = { x: 0, y: 0, z: -4 + p * 5, s: (narrow ? 0.8 : 0.95) + p * 0.5, fire: p > 0.35 && p < 0.8 ? 1 : 0 };
      } else {
        window.DragonScene.drive = null;
      }
    }
  });
})();
