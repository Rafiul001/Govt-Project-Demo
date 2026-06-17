// Runs in <head> before first paint to apply the stored/OS theme and avoid a
// light flash (FOUC) under SSR. Reads the zustand-persist shape
// ({"state":{"theme"}}); keep the storage key in sync with `src/hooks/useTheme.ts`.
// Must stay a plain blocking script (no async/defer) so it executes before the
// body renders.
(function () {
  try {
    var s = localStorage.getItem("govt-portal-theme");
    var t = s ? JSON.parse(s).state.theme : null;
    if (t !== "dark" && t !== "light") {
      t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    if (t === "dark") {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
