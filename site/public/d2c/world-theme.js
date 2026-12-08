// Atlas World page theme before first paint: defaults to sunny Day (light) mode; explicit toggle wins.
(() => {
  let t = null;
  try { t = localStorage.getItem("aib-world-theme"); } catch {}
  if (t !== "light" && t !== "dark") t = "light";
  document.documentElement.dataset.theme = t;
})();
