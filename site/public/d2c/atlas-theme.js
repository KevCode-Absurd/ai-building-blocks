// Atlas page theme, set before first paint: a saved choice wins, then the system setting.
(() => {
  let t = null;
  try { t = localStorage.getItem("aib-theme"); } catch {}
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  document.documentElement.dataset.theme = t;
})();
