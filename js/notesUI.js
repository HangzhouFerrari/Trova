// notesUI.js — the notes list modal (opened from the top-right notes
// button) plus the "new note" modal that stacks on top of it.

import * as state from "./state.js";
import { icons } from "./icons.js";
import { t } from "./i18n.js";
import { openModal, confirmModal } from "./modal.js";
import { byteSize, formatMB } from "./storage.js";

function escHTML(str = ""){
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function openNote(id){
  state.openSplitElement({ type: "note", refId: id });
}

function renderRows(listEl){
  const notes = state.getNotes();
  if(notes.length === 0){
    listEl.innerHTML = `<div class="notes-empty">${t("notes.empty")}</div>`;
    return;
  }
  listEl.innerHTML = notes.map(n => `
    <div class="note-row" data-id="${n.id}">
      <span class="note-row-icon">${icons.note}</span>
      <span class="note-row-title">${escHTML(n.title || t("notes.untitled"))}</span>
      <span class="note-row-size">${formatMB(byteSize(n))}</span>
      <div class="note-row-menu-wrap">
        <button type="button" class="icon-btn tiny" data-menu-for="${n.id}" aria-label="Meer">${icons.more}</button>
        <div class="dropdown-menu" data-menu="${n.id}" hidden>
          <button type="button" data-act="duplicate" data-id="${n.id}">${t("action.duplicate")}</button>
          <button type="button" data-act="delete" data-id="${n.id}" class="danger">${t("action.delete")}</button>
        </div>
      </div>
    </div>
  `).join("");
}

export function openCreateNoteModal(onCreated){
  const modal = openModal({
    title: t("notes.newModalTitle"),
    narrow: true,
    bodyHTML: `
      <div class="modal-field">
        <input type="text" class="modal-input" id="note-title-input" placeholder="${t("notes.titlePlaceholder")}" />
        <div class="modal-hint" id="note-title-error" hidden>${t("notes.titleRequired")}</div>
      </div>
      <div class="modal-actions">
        <button type="button" class="pill-btn ghost" id="note-cancel">${t("action.cancel")}</button>
        <button type="button" class="pill-btn dark" id="note-create">${t("action.create")}</button>
      </div>
    `,
  });
  const input = modal.body.querySelector("#note-title-input");
  const error = modal.body.querySelector("#note-title-error");
  input.focus();

  modal.body.querySelector("#note-cancel").addEventListener("click", () => modal.close());

  function submit(){
    const title = input.value.trim();
    if(!title){ error.hidden = false; input.focus(); return; }
    const note = state.createNote(title);
    modal.close();
    onCreated(note);
  }
  modal.body.querySelector("#note-create").addEventListener("click", submit);
  input.addEventListener("keydown", e => { if(e.key === "Enter") submit(); });
}

export function openNotesListModal(){
  const modal = openModal({
    wide: false,
    showClose: true,
    bodyHTML: `
      <div class="notes-modal-header">
        <h2 class="modal-title" style="margin:0; flex:1;">${t("notes.title")}</h2>
        <button type="button" class="pill-btn dark" id="notes-add-btn">${icons.plus}<span>${t("notes.new")}</span></button>
      </div>
      <div class="notes-list" id="notes-list"></div>
    `,
  });

  const listEl = modal.body.querySelector("#notes-list");
  renderRows(listEl);

  function refresh(){ renderRows(listEl); }
  state.on("notes:change", refresh);
  modal.onClose(() => state.off("notes:change", refresh));

  modal.body.querySelector("#notes-add-btn").addEventListener("click", () => {
    openCreateNoteModal((note) => {
      modal.close();
      openNote(note.id);
    });
  });

  listEl.addEventListener("click", (e) => {
    const menuToggle = e.target.closest("[data-menu-for]");
    if(menuToggle){
      e.stopPropagation();
      const id = menuToggle.dataset.menuFor;
      listEl.querySelectorAll(".dropdown-menu").forEach(m => { if(m.dataset.menu !== id) m.hidden = true; });
      const menu = listEl.querySelector(`[data-menu="${id}"]`);
      menu.hidden = !menu.hidden;
      return;
    }

    const actBtn = e.target.closest("[data-act]");
    if(actBtn){
      e.stopPropagation();
      const id = actBtn.dataset.id;
      actBtn.closest(".dropdown-menu").hidden = true;
      if(actBtn.dataset.act === "duplicate"){
        state.duplicateNote(id, t("notes.copySuffix"));
      }
      if(actBtn.dataset.act === "delete"){
        confirmModal({
          title: t("notes.confirmDeleteTitle"),
          bodyText: t("notes.confirmDeleteBody"),
          confirmLabel: t("action.delete"),
          danger: true,
        }).then(ok => { if(ok) state.deleteNote(id); });
      }
      return;
    }

    const row = e.target.closest(".note-row");
    if(row){
      openNote(row.dataset.id);
      modal.close();
    }
  });

  function outsideClick(e){
    if(!modal.body.contains(e.target)){
      listEl.querySelectorAll(".dropdown-menu").forEach(m => m.hidden = true);
    }
  }
  document.addEventListener("click", outsideClick);
  modal.onClose(() => document.removeEventListener("click", outsideClick));
}
