// theme.js — resolves "system" to an actual light/dark value and keeps
// the document in sync, including live updates if the OS theme changes.

import { getSettings, on } from "./state.js";

const media = window.matchMedia("(prefers-color-scheme: dark)");

function resolve(theme){
  if(theme === "light" || theme === "dark") return theme;
  return media.matches ? "dark" : "light";
}

function apply(){
  const theme = resolve(getSettings().theme);
  document.documentElement.setAttribute("data-theme", theme);
}

export function initTheme(){
  apply();
  media.addEventListener("change", () => {
    if(getSettings().theme === "system") apply();
  });
  on("settings:change", apply);
}
