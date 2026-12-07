// Atlas page theme, set before first paint: defaults to light (white) mode; an explicit toggle wins.
(() => {
  let t = null;
  try { t = localStorage.getItem("aib-atlas-theme"); } catch {}
  if (t !== "light" && t !== "dark") t = "light";
  document.documentElement.dataset.theme = t;
})();
