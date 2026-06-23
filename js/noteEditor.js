// noteEditor.js — renders a note's editing surface inside a split element
// and wires up formatting, image insertion (resizable) and file/link banners.
//
// NOTE: bold/italic use the (deprecated but still broadly supported)
// execCommand API for simplicity. Font size uses a small custom span-wrap
// since execCommand's fontSize only supports legacy <font size> values.

import * as state from "./state.js";
import { icons, iconFor } from "./icons.js";
import { t } from "./i18n.js";
import { byteSize, formatMB } from "./storage.js";

export function renderNoteElement(el){
  const note = state.getNote(el.refId);
  if(!note) return `<div class="split-el-meta"><p>${t("notes.untitled")}</p></div>`;

  return `
    <input type="text" class="note-title-input" data-note-title
      value="${escAttr(note.title)}" placeholder="${t("notes.titlePlaceholder")}" />
    <div class="note-toolbar">
      <button type="button" class="tb-btn" data-cmd="bold" data-tooltip="Bold">${icons.bold}</button>
      <button type="button" class="tb-btn" data-cmd="italic" data-tooltip="Italic">${icons.italic}</button>
      <div class="tb-sep"></div>
      <div class="fs-group" data-fs-group>
        <button type="button" data-fs="small">A-</button>
        <button type="button" data-fs="normal" class="active">A</button>
        <button type="button" data-fs="large">A+</button>
      </div>
      <div class="tb-sep"></div>
      <button type="button" class="tb-btn" data-act="insert-image" data-tooltip="Afbeelding">${icons.imagePlus}</button>
      <button type="button" class="tb-btn" data-act="insert-file" data-tooltip="Bestand">${icons.filePlus}</button>
      <input type="file" accept="image/*" data-image-input hidden>
      <input type="file" data-file-input hidden>
    </div>
    <div class="note-content" contenteditable="true" data-note-content
      data-placeholder="${t("notes.contentPlaceholder")}">${note.contentHTML || ""}</div>
    <div class="note-size-hint" data-size-hint></div>
  `;
}

export function bindNoteElement(cardNode, el){
  const noteId = el.refId;
  const titleInput = cardNode.querySelector("[data-note-title]");
  const contentEl = cardNode.querySelector("[data-note-content]");
  const toolbar = cardNode.querySelector(".note-toolbar");
  const headerTitle = cardNode.querySelector(".split-el-header .split-el-title");
  const sizeHint = cardNode.querySelector("[data-size-hint]");
  const imageInput = cardNode.querySelector("[data-image-input]");
  const fileInput = cardNode.querySelector("[data-file-input]");

  let saveTimer = null;
  function scheduleSave(){
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      state.updateNote(noteId, {
        title: titleInput.value,
        contentHTML: contentEl.innerHTML,
      });
      updateSizeHint();
    }, 450);
  }

  function updateSizeHint(){
    const note = state.getNote(noteId);
    if(!note || !sizeHint) return;
    sizeHint.textContent = formatMB(byteSize(note));
  }
  updateSizeHint();

  titleInput.addEventListener("input", () => {
    if(headerTitle) headerTitle.textContent = titleInput.value || t("notes.untitled");
    scheduleSave();
  });

  contentEl.addEventListener("input", scheduleSave);
  contentEl.addEventListener("blur", () => {
    clearTimeout(saveTimer);
    state.updateNote(noteId, { title: titleInput.value, contentHTML: contentEl.innerHTML });
    updateSizeHint();
  });

  /* ---------------- formatting toolbar ---------------- */

  toolbar.addEventListener("mousedown", (e) => {
    // prevent the contenteditable from losing its selection before exec runs
    if(e.target.closest("[data-cmd], [data-fs]")) e.preventDefault();
  });

  toolbar.addEventListener("click", (e) => {
    const cmdBtn = e.target.closest("[data-cmd]");
    if(cmdBtn){
      contentEl.focus();
      document.execCommand(cmdBtn.dataset.cmd);
      syncToolbarState();
      scheduleSave();
      return;
    }
    const fsBtn = e.target.closest("[data-fs]");
    if(fsBtn){
      contentEl.focus();
      applyFontSize(fsBtn.dataset.fs);
      cardNode.querySelectorAll("[data-fs]").forEach(b => b.classList.toggle("active", b === fsBtn));
      scheduleSave();
      return;
    }
    const act = e.target.closest("[data-act]")?.dataset.act;
    if(act === "insert-image") imageInput.click();
    if(act === "insert-file") fileInput.click();
  });

  function syncToolbarState(){
    try{
      toolbar.querySelector('[data-cmd="bold"]').classList.toggle("active", document.queryCommandState("bold"));
      toolbar.querySelector('[data-cmd="italic"]').classList.toggle("active", document.queryCommandState("italic"));
    }catch{ /* queryCommandState unsupported — non-critical */ }
  }
  contentEl.addEventListener("keyup", syncToolbarState);
  contentEl.addEventListener("mouseup", syncToolbarState);

  function applyFontSize(size){
    const sel = window.getSelection();
    if(!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    if(range.collapsed) return;
    const span = document.createElement("span");
    span.className = "fs-" + size;
    span.appendChild(range.extractContents());
    range.insertNode(span);
    sel.removeAllRanges();
    const after = document.createRange();
    after.selectNodeContents(span);
    sel.addRange(after);
  }

  /* ---------------- image insertion (resizable) ---------------- */

  imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      insertImageBlock(contentEl, reader.result);
      scheduleSave();
    };
    reader.readAsDataURL(file);
    imageInput.value = "";
  });

  /* ---------------- file insertion (banner) ---------------- */

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      insertBannerNode(contentEl, {
        kind: "other",
        title: file.name,
        subtitle: formatMB(file.size),
        href: reader.result,
      });
      scheduleSave();
    };
    reader.readAsDataURL(file);
    fileInput.value = "";
  });

  /* ---------------- banner remove / open (delegated) ---------------- */

  contentEl.addEventListener("click", (e) => {
    const removeBtn = e.target.closest(".note-banner-remove");
    if(removeBtn){
      e.stopPropagation();
      removeBtn.closest(".note-banner").remove();
      scheduleSave();
      return;
    }
    const banner = e.target.closest(".note-banner");
    if(banner){
      const href = banner.dataset.href;
      if(href) window.open(href, "_blank", "noopener");
    }
  });

  /* ---------------- image resize handle (delegated) ---------------- */

  let resizing = null;
  contentEl.addEventListener("mousedown", (e) => {
    const handle = e.target.closest(".note-img-handle");
    if(!handle) return;
    e.preventDefault();
    const block = handle.closest(".note-img-block");
    const img = block.querySelector("img");
    resizing = { img, startX: e.clientX, startWidth: img.getBoundingClientRect().width };
  });
  window.addEventListener("mousemove", (e) => {
    if(!resizing) return;
    const delta = e.clientX - resizing.startX;
    const newWidth = Math.max(60, resizing.startWidth + delta);
    resizing.img.style.width = newWidth + "px";
  });
  window.addEventListener("mouseup", () => {
    if(resizing){ resizing = null; scheduleSave(); }
  });
}

function insertImageBlock(contentEl, dataUrl){
  const block = document.createElement("div");
  block.className = "note-img-block";
  block.contentEditable = "false";
  block.innerHTML = `<img src="${dataUrl}" alt=""><div class="note-img-handle"></div>`;
  insertNodeAtCursor(contentEl, block);
}

function insertBannerNode(contentEl, { kind, title, subtitle, href }){
  const banner = document.createElement("div");
  banner.className = "note-banner";
  banner.contentEditable = "false";
  banner.dataset.href = href;
  banner.innerHTML = `
    <span class="note-banner-icon">${iconFor(kind)}</span>
    <span class="note-banner-text">
      <span class="note-banner-title">${escHTML(title)}</span>
      <span class="note-banner-sub">${escHTML(subtitle)}</span>
    </span>
    <span class="note-banner-remove">${icons.close}</span>
  `;
  insertNodeAtCursor(contentEl, banner);
}

function insertNodeAtCursor(contentEl, node){
  contentEl.focus();
  const sel = window.getSelection();
  let range;
  if(sel && sel.rangeCount && contentEl.contains(sel.anchorNode)){
    range = sel.getRangeAt(0);
  }else{
    range = document.createRange();
    range.selectNodeContents(contentEl);
    range.collapse(false);
  }
  range.collapse(false);
  const br = document.createElement("br");
  range.insertNode(node);
  node.parentNode.insertBefore(br, node.nextSibling);
  range.setStartAfter(br);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * Appends a banner to a note's stored content — used by the "add to note"
 * action on search results, which targets a note that may not currently
 * be open in the split view.
 */
export function insertBannerIntoNote(noteId, { kind, title, subtitle, href }){
  const note = state.getNote(noteId);
  if(!note) return;
  const bannerHTML = `<div class="note-banner" contenteditable="false" data-href="${escAttr(href)}">
    <span class="note-banner-icon">${iconFor(kind)}</span>
    <span class="note-banner-text">
      <span class="note-banner-title">${escHTML(title)}</span>
      <span class="note-banner-sub">${escHTML(subtitle)}</span>
    </span>
    <span class="note-banner-remove">${icons.close}</span>
  </div><br>`;
  const needsBreak = note.contentHTML && !note.contentHTML.trim().endsWith("<br>");
  const newContent = note.contentHTML + (needsBreak ? "<br>" : "") + bannerHTML;
  state.updateNote(noteId, { contentHTML: newContent });
  syncOpenNoteDOM(noteId);
}

/** If this note happens to be open in the split view right now, refresh its
 *  rendered content so the freshly inserted banner shows up immediately. */
function syncOpenNoteDOM(noteId){
  const openEl = state.getSplitElements().find(e => e.type === "note" && e.refId === noteId);
  if(!openEl) return;
  const card = document.querySelector(`.split-el[data-id="${openEl.id}"]`);
  const contentEl = card?.querySelector("[data-note-content]");
  const sizeHint = card?.querySelector("[data-size-hint]");
  if(!contentEl) return;
  const note = state.getNote(noteId);
  contentEl.innerHTML = note.contentHTML || "";
  if(sizeHint) sizeHint.textContent = formatMB(byteSize(note));
}

function escHTML(str = ""){
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escAttr(str = ""){ return escHTML(str); }
