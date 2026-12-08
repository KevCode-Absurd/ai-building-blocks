// Atlas page theme, set before first paint: defaults to light (white) mode; an explicit toggle wins.
(() => {
  let t = null;
  try {
    localStorage.removeItem("aib-atlas-theme");
    t = localStorage.getItem("aib-atlas-theme-v2");
  } catch {}
  if (t !== "light" && t !== "dark") t = "light";
  document.documentElement.dataset.theme = t;
})();
