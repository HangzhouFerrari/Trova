// splitview.js — manages the right-hand "multitasking" panel: up to 5
// (2 on phone) elements, one active at half height, the rest compact rows
// sharing the remainder, plus the draggable resizer and maximize mode.

import * as state from "./state.js";
import { icons, iconFor } from "./icons.js";
import { t } from "./i18n.js";
import { renderNoteElement, bindNoteElement } from "./noteEditor.js";

const splitContainer = document.getElementById("split-container");
const leftPanel = document.getElementById("left-panel");
const rightPanel = document.getElementById("right-panel");
const splitElementsEl = document.getElementById("split-elements");
const resizer = document.getElementById("resizer");

const isMobile = () => window.innerWidth <= 760;

function renderElementBody(el){
  if(el.type === "note") return renderNoteElement(el);

  if(el.type === "image"){
    return `
      <div class="split-el-media-wrap"><img src="${el.imageUrl}" alt="${escAttr(el.title)}"></div>
      <div class="split-el-meta">
        <h3>${escHTML(el.title)}</h3>
        <p>${escHTML(el.snippet || "")}</p>
        <a class="open-link" href="${el.url}" target="_blank" rel="noopener">${escHTML(el.url)}</a>
      </div>
    `;
  }
  if(el.type === "video"){
    return `
      <div class="split-el-media-wrap"><img src="${el.imageUrl}" alt="${escAttr(el.title)}"></div>
      <div class="split-el-meta">
        <h3>${escHTML(el.title)}</h3>
        <p>${escHTML(el.snippet || "")}</p>
        <a class="open-link" href="${el.url}" target="_blank" rel="noopener">${escHTML(el.url)}</a>
      </div>
    `;
  }
  // webpage or other
  return `
    <div class="split-el-meta">
      <h3>${escHTML(el.title)}</h3>
      <p>${escHTML(el.snippet || "")}</p>
      <a class="open-link" href="${el.url}" target="_blank" rel="noopener">${escHTML(el.url)}</a>
    </div>
  `;
}

function compactPreview(el){
  if(el.type === "note"){
    const note = el.refId ? state.getNote(el.refId) : null;
    const text = note ? note.contentHTML.replace(/<[^>]+>/g, " ").trim() : "";
    return text.slice(0, 60);
  }
  return el.url || "";
}

function titleFor(el){
  if(el.type === "note"){
    const note = el.refId ? state.getNote(el.refId) : null;
    return (note && note.title) || t("notes.untitled");
  }
  return el.title || el.url || "";
}

function escHTML(str = ""){
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escAttr(str = ""){ return escHTML(str); }

function render(){
  const elements = state.getSplitElements();
  const activeId = state.getActiveSplitId();
  const maximizedId = state.getMaximizedId();

  const hasSplit = elements.length > 0;
  rightPanel.hidden = !hasSplit;
  resizer.hidden = !hasSplit;
  splitContainer.classList.toggle("has-split", hasSplit);
  splitContainer.classList.toggle("maximized", !!maximizedId);

  if(!hasSplit){
    splitElementsEl.innerHTML = "";
    return;
  }

  if(maximizedId){
    const el = elements.find(e => e.id === maximizedId);
    if(el) renderMaximized(el);
    return;
  }

  // restore default left-panel width if we previously set an explicit basis from resizing
  if(!leftPanel.style.flexBasis){
    leftPanel.style.flexBasis = isMobile() ? "" : `calc(100% - var(--right-default) - 5px)`;
  }

  const visible = elements.slice(-state.getMaxSplitElements());

  splitElementsEl.innerHTML = visible.map(el => {
    const active = el.id === activeId;
    return `
      <article class="split-el ${active ? "is-active" : ""}" data-id="${el.id}" style="${active ? "flex: 1 1 50%;" : "flex: 1 1 0;"}">
        ${active ? `
        <div class="split-el-controls">
          <button type="button" class="icon-btn ghost-on-dark tiny" data-act="maximize" data-tooltip="${t("split.maximize")}">${icons.maximize}</button>
          <button type="button" class="icon-btn ghost-on-dark tiny" data-act="close" data-tooltip="${t("split.close")}">${icons.close}</button>
        </div>` : ""}
        <header class="split-el-header" data-act="activate">
          <span class="split-el-icon">${iconFor(el.type)}</span>
          <span class="split-el-title">${escHTML(titleFor(el))}</span>
          <span class="split-el-preview-strip">${escHTML(compactPreview(el))}</span>
        </header>
        <div class="split-el-body">${active ? renderElementBody(el) : ""}</div>
      </article>
    `;
  }).join("");

  visible.forEach(el => {
    if(el.id !== activeId) return;
    const node = splitElementsEl.querySelector(`.split-el[data-id="${el.id}"]`);
    if(el.type === "note" && node) bindNoteElement(node, el);
  });
}

function renderMaximized(el){
  const active = true;
  splitElementsEl.innerHTML = `
    <article class="split-el is-active" data-id="${el.id}" style="flex:1 1 100%; height:100%;">
      <div class="split-el-controls">
        <button type="button" class="icon-btn ghost-on-dark tiny" data-act="minimize" data-tooltip="${t("split.minimize")}">${icons.minimize}</button>
        <button type="button" class="icon-btn ghost-on-dark tiny" data-act="close" data-tooltip="${t("split.close")}">${icons.close}</button>
      </div>
      <header class="split-el-header">
        <span class="split-el-icon">${iconFor(el.type)}</span>
        <span class="split-el-title">${escHTML(titleFor(el))}</span>
      </header>
      <div class="split-el-body" style="display:block; height:calc(100% - 49px);">${renderElementBody(el)}</div>
    </article>
  `;
  if(el.type === "note"){
    const node = splitElementsEl.querySelector(`.split-el[data-id="${el.id}"]`);
    if(node) bindNoteElement(node, el);
  }
}

splitElementsEl.addEventListener("click", (e) => {
  const card = e.target.closest(".split-el");
  if(!card) return;
  const id = card.dataset.id;

  const actBtn = e.target.closest("[data-act]");
  if(actBtn){
    const act = actBtn.dataset.act;
    if(act === "maximize") state.setMaximized(id);
    if(act === "minimize") state.clearMaximized();
    if(act === "close") state.closeSplitElement(id);
    if(act === "activate") state.setActiveSplitElement(id);
    return;
  }

  if(!card.classList.contains("is-active")){
    state.setActiveSplitElement(id);
  }
});

/* ---------------------------------------------------------------------- */
/* Resizer drag — width only, never affects element count/scroll          */
/* ---------------------------------------------------------------------- */

function initResizer(){
  let dragging = false;

  function startDrag(e){
    dragging = true;
    resizer.classList.add("dragging");
    document.body.style.userSelect = "none";
    e.preventDefault();
  }

  function onMove(e){
    if(!dragging) return;
    const containerRect = splitContainer.getBoundingClientRect();

    if(isMobile()){
      const y = (e.touches ? e.touches[0].clientY : e.clientY) - containerRect.top;
      const pct = Math.min(80, Math.max(20, (y / containerRect.height) * 100));
      leftPanel.style.flexBasis = pct + "%";
    }else{
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - containerRect.left;
      const pct = Math.min(80, Math.max(20, (x / containerRect.width) * 100));
      leftPanel.style.flexBasis = pct + "%";
    }
  }

  function stopDrag(){
    dragging = false;
    resizer.classList.remove("dragging");
    document.body.style.userSelect = "";
  }

  resizer.addEventListener("mousedown", startDrag);
  resizer.addEventListener("touchstart", startDrag, { passive: false });
  window.addEventListener("mousemove", onMove);
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("mouseup", stopDrag);
  window.addEventListener("touchend", stopDrag);
}

export function initSplitView(){
  initResizer();
  render();
  state.on("split:change", render);
  window.addEventListener("resize", () => {
    // dropping back below the per-device max is handled lazily on next open;
    // re-render keeps compact/active heights correct after rotation/resize.
    render();
  });
}
