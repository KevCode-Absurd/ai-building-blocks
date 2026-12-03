// Runs before paint: pick the saved theme, else the system one. The toggle in d2c.js changes and saves it.
(function () {
  var t = null;
  try { t = localStorage.getItem("d2c-theme"); } catch (e) {}
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  var d = document.documentElement;
  d.setAttribute("data-theme", t);
  d.classList.remove("no-js");
  d.classList.add("js");
})();
