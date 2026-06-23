// shortcuts.js — the 5x2 shortcut grid on the home page: add, edit, remove.

import * as state from "./state.js";
import { icons } from "./icons.js";
import { t } from "./i18n.js";
import { openModal, showToast } from "./modal.js";

const grid = document.getElementById("shortcuts-grid");
const editBtn = document.getElementById("btn-shortcuts-edit");
const doneBtn = document.getElementById("btn-shortcuts-done");
const editMenu = document.getElementById("shortcuts-edit-menu");

let removeMode = false;

function normalizeUrl(raw){
  let value = raw.trim();
  if(!value) return null;
  if(!/^https?:\/\//i.test(value)) value = "https://" + value;
  try{
    const url = new URL(value);
    return url;
  }catch{
    return null;
  }
}

function hostnameLabel(url){
  return url.hostname.replace(/^www\./, "");
}

function faviconFor(url){
  return `https://icons.duckduckgo.com/ip3/${url.hostname}.ico`;
}

const FALLBACK_FAVICON = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="#9a9a9d" stroke-width="1.4"/><path d="M3.5 12h17M12 3.5c2.2 2.4 3.4 5.4 3.4 8.5s-1.2 6.1-3.4 8.5c-2.2-2.4-3.4-5.4-3.4-8.5S9.8 5.9 12 3.5Z" stroke="#9a9a9d" stroke-width="1.2"/></svg>`
);

function render(){
  const list = state.getShortcuts();
  grid.classList.toggle("edit-mode", removeMode);

  if(list.length === 0){
    removeMode = false;
    editBtn.hidden = true;
    doneBtn.hidden = true;
    editMenu.hidden = true;
    grid.innerHTML = `
      <div class="shortcut-tile-wrap">
        <button type="button" class="shortcut-tile add-tile" id="shortcut-add-tile" aria-label="${t("shortcuts.add")}">
          ${icons.plus}
        </button>
      </div>
    `;
    return;
  }

  editBtn.hidden = removeMode;
  doneBtn.hidden = !removeMode;

  const newTabAttrs = state.getSettings().openLinksNewTab ? 'target="_blank" rel="noopener"' : "";

  grid.innerHTML = list.map(s => `
    <div class="shortcut-tile-wrap" data-id="${s.id}">
      ${removeMode ? `<button type="button" class="remove-badge" data-remove="${s.id}" aria-label="${t("shortcuts.remove")}">${icons.close}</button>` : ""}
      <a class="shortcut-tile" href="${s.url}" data-id="${s.id}" ${newTabAttrs} ${removeMode ? "tabindex=\"-1\"" : ""}>
        <img src="${s.favicon || FALLBACK_FAVICON}" alt="" loading="lazy" data-fallback-applied="0">
      </a>
      <span class="shortcut-label">${escapeHTML(s.name || hostnameLabel(safeUrl(s.url)))}</span>
    </div>
  `).join("");

  grid.querySelectorAll(".shortcut-tile img").forEach(img => {
    img.addEventListener("error", () => {
      if(img.dataset.fallbackApplied === "1") return;
      img.dataset.fallbackApplied = "1";
      img.src = FALLBACK_FAVICON;
    });
  });
}

function safeUrl(raw){
  try{ return new URL(raw); }catch{ return { hostname: raw }; }
}

function escapeHTML(str){
  return str.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function openAddModal(){
  if(state.getShortcuts().length >= 10){
    showToast(t("shortcuts.full"));
    return;
  }
  const modal = openModal({
    title: t("shortcuts.modalTitle"),
    bodyHTML: `
      <div class="modal-field">
        <label>${t("shortcuts.url")}</label>
        <div class="modal-input-wrap">
          <input type="text" class="modal-input with-action" id="sc-url" placeholder="${t("shortcuts.urlPlaceholder")}" />
          <button type="button" class="input-action-btn" id="sc-paste" aria-label="Plakken">${icons.paste}</button>
        </div>
        <div class="modal-hint" id="sc-error" hidden></div>
      </div>
      <div class="modal-field">
        <label>${t("shortcuts.name")}</label>
        <input type="text" class="modal-input" id="sc-name" placeholder="${t("shortcuts.namePlaceholder")}" />
      </div>
      <div class="modal-actions">
        <button type="button" class="pill-btn ghost" id="sc-cancel">${t("action.cancel")}</button>
        <button type="button" class="pill-btn dark" id="sc-add">${t("action.add")}</button>
      </div>
    `,
  });

  const urlInput = modal.body.querySelector("#sc-url");
  const nameInput = modal.body.querySelector("#sc-name");
  const errorEl = modal.body.querySelector("#sc-error");
  urlInput.focus();

  modal.body.querySelector("#sc-paste").addEventListener("click", async () => {
    try{
      const text = await navigator.clipboard.readText();
      if(text) urlInput.value = text;
      urlInput.focus();
    }catch{ /* clipboard permission denied — ignore silently */ }
  });

  modal.body.querySelector("#sc-cancel").addEventListener("click", () => modal.close());

  function submit(){
    const url = normalizeUrl(urlInput.value);
    if(!url){
      errorEl.textContent = t("shortcuts.invalidUrl");
      errorEl.hidden = false;
      urlInput.focus();
      return;
    }
    state.addShortcut({
      url: url.href,
      name: nameInput.value.trim(),
      favicon: faviconFor(url),
    });
    modal.close();
  }

  modal.body.querySelector("#sc-add").addEventListener("click", submit);
  [urlInput, nameInput].forEach(inp => inp.addEventListener("keydown", e => {
    if(e.key === "Enter") submit();
  }));
}

function toggleEditMenu(){
  editMenu.hidden = !editMenu.hidden;
}

document.addEventListener("click", (e) => {
  if(!editMenu.hidden && !e.target.closest(".shortcuts-edit-wrap")){
    editMenu.hidden = true;
  }
});

editBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleEditMenu();
});

editMenu.addEventListener("click", (e) => {
  const action = e.target.closest("button")?.dataset.action;
  if(!action) return;
  editMenu.hidden = true;
  if(action === "add") openAddModal();
  if(action === "remove"){ removeMode = true; render(); }
});

doneBtn.addEventListener("click", () => { removeMode = false; render(); });

grid.addEventListener("click", (e) => {
  const addTile = e.target.closest("#shortcut-add-tile");
  if(addTile){ openAddModal(); return; }

  const removeBadge = e.target.closest("[data-remove]");
  if(removeBadge){
    e.preventDefault();
    state.removeShortcut(removeBadge.dataset.remove);
    return;
  }

  const tile = e.target.closest(".shortcut-tile");
  if(tile && removeMode){
    e.preventDefault();
  }
});

export function initShortcuts(){
  render();
  state.on("shortcuts:change", render);
  state.on("settings:change", render);
}
