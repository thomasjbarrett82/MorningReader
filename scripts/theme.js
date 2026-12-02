// Light/dark theme handling for the options page.
// Loaded in <head> so the cached theme is applied before first paint
// (avoids a flash of the light theme while chrome.storage loads).

const THEME_CACHE_KEY = "morningReaderTheme";

function GetSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function ApplyTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  try {
    localStorage.setItem(THEME_CACHE_KEY, theme);
  } catch (e) {}

  const icon = document.getElementById("themeToggleIcon");
  const button = document.getElementById("themeToggle");
  if (icon && button) {
    const next = theme === "dark" ? "light" : "dark";
    icon.className = theme === "dark" ? "bi-sun" : "bi-moon-stars";
    button.title = "Switch to " + next + " mode";
    button.setAttribute("aria-label", button.title);
  }
}

function ToggleTheme() {
  const current = document.documentElement.getAttribute("data-bs-theme");
  const next = current === "dark" ? "light" : "dark";
  ApplyTheme(next);
  chrome.storage.sync.set({ optionsTheme: next });
}

// apply cached theme immediately, falling back to the OS preference
(function () {
  let cached = null;
  try {
    cached = localStorage.getItem(THEME_CACHE_KEY);
  } catch (e) {}
  document.documentElement.setAttribute(
    "data-bs-theme",
    cached === "dark" || cached === "light" ? cached : GetSystemTheme(),
  );
})();

// reconcile with the synced setting (source of truth across devices)
chrome.storage.sync.get("optionsTheme", ({ optionsTheme }) => {
  if (optionsTheme === "dark" || optionsTheme === "light") {
    ApplyTheme(optionsTheme);
  }
});

// keep other open options pages in sync
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.optionsTheme?.newValue) {
    ApplyTheme(changes.optionsTheme.newValue);
  }
});
