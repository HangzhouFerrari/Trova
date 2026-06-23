// state.js — single source of truth for everything persisted in localStorage,
// plus a tiny event bus so UI modules can react to changes without coupling.

import { readJSON, writeJSON } from "./storage.js";

const bus = new EventTarget();
export function on(event, cb){ bus.addEventListener(event, cb); }
export function off(event, cb){ bus.removeEventListener(event, cb); }
function emit(event, detail){ bus.dispatchEvent(new CustomEvent(event, { detail })); }

export function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ---------------------------------------------------------------------- */
/* Defaults                                                                */
/* ---------------------------------------------------------------------- */

const DEFAULT_SETTINGS = {
  theme: "system",        // system | light | dark
  language: "nl",          // nl | en | it
  aiOverviews: true,
  openLinksNewTab: true,
};

/* ---------------------------------------------------------------------- */
/* In-memory state, hydrated from localStorage                            */
/* ---------------------------------------------------------------------- */

let shortcuts = readJSON("shortcuts", []);
let notes = readJSON("notes", []);
let settings = { ...DEFAULT_SETTINGS, ...readJSON("settings", {}) };
let recentSearches = readJSON("recentSearches", []);

// split-view state is intentionally NOT persisted across reloads — it
// represents the user's current multitasking session, like open windows.
let splitElements = [];
let activeSplitId = null;
let maximizedId = null;

/* ---------------------------------------------------------------------- */
/* Shortcuts                                                              */
/* ---------------------------------------------------------------------- */

export function getShortcuts(){ return shortcuts; }

export function addShortcut({ url, name, favicon }){
  if(shortcuts.length >= 10) return null;
  const item = { id: uid(), url, name: name || "", favicon: favicon || "" };
  shortcuts = [...shortcuts, item];
  writeJSON("shortcuts", shortcuts);
  emit("shortcuts:change", shortcuts);
  return item;
}

export function removeShortcut(id){
  shortcuts = shortcuts.filter(s => s.id !== id);
  writeJSON("shortcuts", shortcuts);
  emit("shortcuts:change", shortcuts);
}

/* ---------------------------------------------------------------------- */
/* Notes                                                                  */
/* ---------------------------------------------------------------------- */

export function getNotes(){ return notes; }
export function getNote(id){ return notes.find(n => n.id === id) || null; }

export function createNote(title){
  const note = {
    id: uid(),
    title: title || "",
    contentHTML: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  notes = [note, ...notes];
  writeJSON("notes", notes);
  emit("notes:change", notes);
  return note;
}

export function updateNote(id, patch){
  notes = notes.map(n => n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n);
  writeJSON("notes", notes);
  emit("notes:change", notes);
}

export function deleteNote(id){
  notes = notes.filter(n => n.id !== id);
  writeJSON("notes", notes);
  const hadOpenElement = splitElements.some(e => e.type === "note" && e.refId === id);
  removeSplitElementByRef("note", id);
  emit("notes:change", notes);
  if(hadOpenElement) emit("split:change");
}

export function duplicateNote(id, copySuffix){
  const original = getNote(id);
  if(!original) return null;
  const copy = {
    ...original,
    id: uid(),
    title: original.title ? `${original.title} (${copySuffix})` : "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  notes = [copy, ...notes];
  writeJSON("notes", notes);
  emit("notes:change", notes);
  return copy;
}

/* ---------------------------------------------------------------------- */
/* Settings                                                               */
/* ---------------------------------------------------------------------- */

export function getSettings(){ return settings; }

export function updateSettings(patch){
  settings = { ...settings, ...patch };
  writeJSON("settings", settings);
  emit("settings:change", settings);
}

/* ---------------------------------------------------------------------- */
/* Recent searches (used for the suggestions dropdown demo)               */
/* ---------------------------------------------------------------------- */

export function getRecentSearches(){ return recentSearches; }

export function addRecentSearch(query){
  const q = query.trim();
  if(!q) return;
  recentSearches = [q, ...recentSearches.filter(r => r.toLowerCase() !== q.toLowerCase())].slice(0, 8);
  writeJSON("recentSearches", recentSearches);
}

/* ---------------------------------------------------------------------- */
/* Split-view (right panel multitasking)                                 */
/* ---------------------------------------------------------------------- */

export function getMaxSplitElements(){
  return window.innerWidth <= 760 ? 2 : 5;
}

export function getSplitElements(){ return splitElements; }
export function getActiveSplitId(){ return activeSplitId; }
export function getMaximizedId(){ return maximizedId; }

function removeSplitElementByRef(type, refId){
  const removedIds = splitElements.filter(e => e.type === type && e.refId === refId).map(e => e.id);
  splitElements = splitElements.filter(e => !(e.type === type && e.refId === refId));
  if(removedIds.includes(activeSplitId)){
    activeSplitId = splitElements.length ? splitElements[splitElements.length - 1].id : null;
  }
  if(removedIds.includes(maximizedId)) maximizedId = null;
}

/**
 * Adds a split element (note / image / video / webpage / other) and makes it active.
 * If an element already references the same thing, it's reused instead of duplicated.
 */
export function openSplitElement(el){
  const existing = splitElements.find(e =>
    e.type === el.type && (e.refId ? e.refId === el.refId : e.url === el.url)
  );
  if(existing){
    setActiveSplitElement(existing.id);
    return existing;
  }

  const max = getMaxSplitElements();
  if(splitElements.length >= max){
    // make room by dropping the oldest inactive element (FIFO)
    const dropIdx = splitElements.findIndex(e => e.id !== activeSplitId);
    if(dropIdx !== -1) splitElements.splice(dropIdx, 1);
    else splitElements.shift();
  }

  const item = { id: uid(), ...el };
  splitElements = [...splitElements, item];
  activeSplitId = item.id;
  emit("split:change");
  return item;
}

export function setActiveSplitElement(id){
  if(!splitElements.find(e => e.id === id)) return;
  activeSplitId = id;
  emit("split:change");
}

export function closeSplitElement(id){
  splitElements = splitElements.filter(e => e.id !== id);
  if(activeSplitId === id){
    activeSplitId = splitElements.length ? splitElements[splitElements.length - 1].id : null;
  }
  if(maximizedId === id) maximizedId = null;
  emit("split:change");
}

export function setMaximized(id){
  maximizedId = id;
  emit("split:change");
}

export function clearMaximized(){
  maximizedId = null;
  emit("split:change");
}

export function updateSplitElement(id, patch){
  splitElements = splitElements.map(e => e.id === id ? { ...e, ...patch } : e);
  emit("split:change");
}
