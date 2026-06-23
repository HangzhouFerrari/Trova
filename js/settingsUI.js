// settingsUI.js — the settings modal opened from the top-right gear button.

import * as state from "./state.js";
import { t, setLang, applyTranslations } from "./i18n.js";
import { openModal } from "./modal.js";

export function openSettingsModal(){
  const s = state.getSettings();

  const modal = openModal({
    title: t("settings.title"),
    showClose: true,
    bodyHTML: `
      <div class="settings-group">
        <div class="settings-group-title">${t("settings.appearance")}</div>
        <div class="settings-row">
          <span class="settings-row-label">${t("settings.theme")}</span>
          <div class="segmented" data-group="theme">
            <button type="button" data-value="system">${t("settings.theme.system")}</button>
            <button type="button" data-value="light">${t("settings.theme.light")}</button>
            <button type="button" data-value="dark">${t("settings.theme.dark")}</button>
          </div>
        </div>
        <div class="settings-row">
          <span class="settings-row-label">${t("settings.language")}</span>
          <select class="modal-select" data-field="language">
            <option value="nl">Nederlands</option>
            <option value="en">English</option>
            <option value="it">Italiano</option>
          </select>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-title">${t("settings.search")}</div>
        <div class="settings-row">
          <div>
            <div class="settings-row-label">${t("settings.aiOverviews")}</div>
            <div class="settings-row-desc">${t("settings.aiOverviewsDesc")}</div>
          </div>
          <button type="button" class="switch" data-toggle="aiOverviews"></button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row-label">${t("settings.newTab")}</div>
            <div class="settings-row-desc">${t("settings.newTabDesc")}</div>
          </div>
          <button type="button" class="switch" data-toggle="openLinksNewTab"></button>
        </div>
      </div>
    `,
  });

  const body = modal.body;
  body.querySelectorAll('[data-group="theme"] button').forEach(btn => {
    btn.classList.toggle("active", btn.dataset.value === s.theme);
  });
  body.querySelector('[data-field="language"]').value = s.language;
  body.querySelectorAll("[data-toggle]").forEach(btn => {
    btn.classList.toggle("on", !!s[btn.dataset.toggle]);
  });

  body.querySelector('[data-group="theme"]').addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if(!btn) return;
    body.querySelectorAll('[data-group="theme"] button').forEach(b => b.classList.toggle("active", b === btn));
    state.updateSettings({ theme: btn.dataset.value });
  });

  body.querySelector('[data-field="language"]').addEventListener("change", (e) => {
    const lang = e.target.value;
    state.updateSettings({ language: lang });
    setLang(lang);
    applyTranslations(document);
    modal.close();
    openSettingsModal(); // re-open in the new language for immediate feedback
  });

  body.querySelectorAll("[data-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.toggle;
      const next = !state.getSettings()[key];
      btn.classList.toggle("on", next);
      state.updateSettings({ [key]: next });
    });
  });
}
