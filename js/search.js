// search.js — drives both search bars (home + results), the category
// pills, and renders results. There is no real backend here: result data
// is generated locally so the interface is fully demonstrable offline.
// Swap `generate*Results` / `generateAIOverview` for real API calls when
// wiring this up to an actual search/AI backend.

import * as state from "./state.js";
import { icons } from "./icons.js";
import { t, getLang } from "./i18n.js";
import { openModal, showToast } from "./modal.js";
import { openCreateNoteModal } from "./notesUI.js";
import { insertBannerIntoNote } from "./noteEditor.js";

const homeView = document.getElementById("home-view");
const searchView = document.getElementById("search-view");

const homeForm = document.getElementById("home-search-form");
const homeInput = document.getElementById("home-search-input");
const homeClear = document.getElementById("home-clear-btn");
const homeSuggestions = document.getElementById("home-suggestions");

const resultsForm = document.getElementById("results-search-form");
const resultsInput = document.getElementById("results-search-input");
const resultsClear = document.getElementById("results-clear-btn");
const resultsSuggestions = document.getElementById("results-suggestions");

const categoryPills = document.getElementById("category-pills");
const aiOverviewEl = document.getElementById("ai-overview");
const resultsListEl = document.getElementById("results-list");
const resultsScroll = document.getElementById("results-scroll");

let currentQuery = "";
let currentCategory = "web";

/* ---------------------------------------------------------------------- */
/* Mock data generation                                                   */
/* ---------------------------------------------------------------------- */

const DOMAIN_POOL = [
  "wikipedia.org", "github.com", "medium.com", "reddit.com", "stackoverflow.com",
  "nu.nl", "nos.nl", "bbc.com", "theguardian.com", "techcrunch.com", "forbes.com",
];

function domainFor(seed, i){ return DOMAIN_POOL[(seed + i) % DOMAIN_POOL.length]; }
function faviconForDomain(domain){ return `https://icons.duckduckgo.com/ip3/${domain}.ico`; }
function seedFromQuery(query){ return query.split("").reduce((a, c) => a + c.charCodeAt(0), 0); }

function generateAIOverview(query){
  const templates = {
    nl: `Op basis van meerdere bronnen op het web kan "${query}" op verschillende manieren worden benaderd, afhankelijk van de context waarin je het opzoekt. Hieronder vind je een selectie van pagina's die hier dieper op ingaan. Dit overzicht is automatisch gegenereerd en kan onnauwkeurigheden bevatten — controleer de bronnen voor meer zekerheid.`,
    en: `Based on multiple sources across the web, "${query}" can be approached in a few different ways depending on the context you're searching from. Below is a selection of pages that go deeper into this. This overview is generated automatically and may contain inaccuracies — check the sources for certainty.`,
    it: `In base a diverse fonti sul web, "${query}" può essere affrontato in modi diversi a seconda del contesto della ricerca. Di seguito trovi una selezione di pagine che approfondiscono l'argomento. Questo riepilogo è generato automaticamente e potrebbe contenere imprecisioni — verifica le fonti per maggiore certezza.`,
  };
  return templates[getLang()] || templates.nl;
}

function generateWebResults(query, count = 8){
  const seed = seedFromQuery(query);
  return Array.from({ length: count }, (_, i) => {
    const domain = domainFor(seed, i);
    return {
      title: `${query} — resultaat ${i + 1} op ${domain}`,
      url: `https://${domain}/zoeken/${encodeURIComponent(query).toLowerCase()}-${i + 1}`,
      domain,
      favicon: faviconForDomain(domain),
      snippet: `Een overzicht met informatie over ${query}, gepubliceerd op ${domain}. Deze pagina behandelt achtergrond, context en gerelateerde onderwerpen die aansluiten bij je zoekopdracht.`,
    };
  });
}

function generateImageResults(query, count = 12){
  const seed = seedFromQuery(query);
  return Array.from({ length: count }, (_, i) => {
    const domain = domainFor(seed, i);
    return {
      title: `${query} — afbeelding ${i + 1}`,
      url: `https://${domain}/media/${encodeURIComponent(query).toLowerCase()}-${i + 1}`,
      imageUrl: `https://picsum.photos/seed/${encodeURIComponent(query)}-${i}/400/300`,
      domain,
      snippet: `Afbeelding gerelateerd aan ${query}, gevonden op ${domain}.`,
    };
  });
}

function generateVideoResults(query, count = 9){
  const seed = seedFromQuery(query);
  return Array.from({ length: count }, (_, i) => {
    const domain = domainFor(seed, i + 3);
    return {
      title: `${query} — video ${i + 1}`,
      url: `https://${domain}/video/${encodeURIComponent(query).toLowerCase()}-${i + 1}`,
      imageUrl: `https://picsum.photos/seed/${encodeURIComponent(query)}-vid-${i}/400/300`,
      domain,
      snippet: `Video over ${query}, gepubliceerd op ${domain}.`,
    };
  });
}

function generateOtherResults(query, count = 6){
  const seed = seedFromQuery(query);
  const exts = ["pdf", "docx", "xlsx", "pptx"];
  return Array.from({ length: count }, (_, i) => {
    const domain = domainFor(seed, i + 5);
    const ext = exts[i % exts.length];
    return {
      title: `${query} — document ${i + 1}.${ext}`,
      url: `https://${domain}/files/${encodeURIComponent(query).toLowerCase()}-${i + 1}.${ext}`,
      domain,
      ext,
      snippet: `Bestand (.${ext}) gerelateerd aan ${query}, gehost op ${domain}.`,
    };
  });
}

const SUGGESTION_SEEDS = [
  "weer vandaag", "nieuws", "recepten", "open source software", "beste laptops 2026",
  "treintijden", "valutakoers euro dollar", "hoe werkt fotosynthese", "python tutorial",
  "voetbal uitslagen", "films deze week", "boeken aanraders",
];

/* ---------------------------------------------------------------------- */
/* Suggestions dropdown (shared by both search bars)                      */
/* ---------------------------------------------------------------------- */

function buildSuggestions(query){
  const q = query.trim().toLowerCase();
  const recent = state.getRecentSearches().filter(r => !q || r.toLowerCase().includes(q));
  const seeds = SUGGESTION_SEEDS.filter(s => !q || s.includes(q));
  const merged = [...recent.map(r => ({ text: r, recent: true })), ...seeds.map(s => ({ text: s, recent: false }))];
  const seen = new Set();
  return merged.filter(s => {
    const key = s.text.toLowerCase();
    if(seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 6);
}

function wireSuggestions(input, clearBtn, dropdown, onSubmit){
  let activeIndex = -1;

  function renderList(){
    const items = buildSuggestions(input.value);
    if(items.length === 0){ dropdown.hidden = true; return; }
    dropdown.hidden = false;
    dropdown.innerHTML = items.map((item, i) => `
      <div class="suggestion-item ${i === activeIndex ? "active" : ""}" data-index="${i}" data-text="${escAttr(item.text)}">
        ${item.recent
          ? `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.4"/><path d="M12 8v4l3 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`
          : `<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.4"/><path d="M20 20l-3.6-3.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`}
        <span>${escHTML(item.text)}</span>
      </div>
    `).join("");
  }

  input.addEventListener("input", () => {
    clearBtn.hidden = input.value.length === 0;
    activeIndex = -1;
    renderList();
  });

  input.addEventListener("focus", renderList);

  input.addEventListener("keydown", (e) => {
    const items = dropdown.querySelectorAll(".suggestion-item");
    if(e.key === "ArrowDown" && items.length){
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      renderList();
    }else if(e.key === "ArrowUp" && items.length){
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      renderList();
    }else if(e.key === "Enter"){
      e.preventDefault();
      const text = activeIndex >= 0 ? items[activeIndex]?.dataset.text : input.value;
      if(text != null) onSubmit(text);
    }else if(e.key === "Escape"){
      dropdown.hidden = true;
    }
  });

  dropdown.addEventListener("mousedown", (e) => {
    const item = e.target.closest(".suggestion-item");
    if(item) onSubmit(item.dataset.text);
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.hidden = true;
    input.focus();
    renderList();
  });

  document.addEventListener("click", (e) => {
    if(!e.target.closest(".search-form")) dropdown.hidden = true;
  });
}

/* ---------------------------------------------------------------------- */
/* View switching + render                                                */
/* ---------------------------------------------------------------------- */

function runSearch(query){
  query = query.trim();
  if(!query) return;
  currentQuery = query;
  state.addRecentSearch(query);

  homeView.hidden = true;
  searchView.hidden = false;
  resultsInput.value = query;
  resultsClear.hidden = false;
  resultsSuggestions.hidden = true;
  homeSuggestions.hidden = true;

  setCategory("web");
}

function setCategory(cat){
  currentCategory = cat;
  categoryPills.querySelectorAll(".cat-pill").forEach(p => p.classList.toggle("active", p.dataset.category === cat));
  renderResults();
  resultsScroll.scrollTop = 0;
}

function renderResults(){
  if(currentCategory === "web"){
    renderAIOverview();
    renderWebResults();
  }else{
    aiOverviewEl.hidden = true;
    if(currentCategory === "images") renderMediaGrid(generateImageResults(currentQuery), "image");
    if(currentCategory === "videos") renderMediaGrid(generateVideoResults(currentQuery), "video");
    if(currentCategory === "other") renderOtherResults();
  }
}

function renderAIOverview(){
  if(!state.getSettings().aiOverviews){
    aiOverviewEl.hidden = true;
    return;
  }
  aiOverviewEl.hidden = false;
  aiOverviewEl.innerHTML = `
    <div class="ai-overview-label">${icons.ai}<span>${t("ai.label")}</span></div>
    <p class="ai-overview-text">${escHTML(generateAIOverview(currentQuery))}</p>
    <p class="ai-overview-disclaimer">${t("ai.disclaimer")}</p>
  `;
}

function renderWebResults(){
  const results = generateWebResults(currentQuery);
  resultsListEl.innerHTML = results.map((r, i) => `
    <div class="result-row" data-kind="webpage" data-index="${i}">
      <div class="result-main">
        <div class="result-breadcrumb">
          <img src="${r.favicon}" alt="" loading="lazy">
          <span class="result-domain">${escHTML(r.domain)}</span>
        </div>
        <h3 class="result-title">${escHTML(r.title)}</h3>
        <p class="result-snippet">${escHTML(r.snippet)}</p>
      </div>
      <div class="result-actions">
        <button type="button" class="icon-btn small" data-act="add-note" data-tooltip="${t("notes.addToNoteTitle")}">${icons.noteAdd}</button>
      </div>
    </div>
  `).join("");
  bindResultRows(resultsListEl, results, "webpage");
}

function renderOtherResults(){
  const results = generateOtherResults(currentQuery);
  resultsListEl.innerHTML = results.map((r, i) => `
    <div class="result-row file-row" data-kind="other" data-index="${i}">
      <div class="result-main">
        <div class="result-breadcrumb">
          <span class="fallback-globe">${icons.file}</span>
          <span class="result-domain">${escHTML(r.domain)} · .${r.ext}</span>
        </div>
        <h3 class="result-title">${escHTML(r.title)}</h3>
        <p class="result-snippet">${escHTML(r.snippet)}</p>
      </div>
      <div class="result-actions">
        <button type="button" class="icon-btn small" data-act="add-note" data-tooltip="${t("notes.addToNoteTitle")}">${icons.noteAdd}</button>
      </div>
    </div>
  `).join("");
  bindResultRows(resultsListEl, results, "other");
}

function renderMediaGrid(items, kind){
  resultsListEl.innerHTML = `<div class="media-grid">${items.map((r, i) => `
    <div class="media-tile" data-kind="${kind}" data-index="${i}">
      <img src="${r.imageUrl}" alt="${escAttr(r.title)}" loading="lazy">
      ${kind === "video" ? `<div class="media-play"><span>${icons.play}</span></div>` : ""}
      <div class="media-tile-caption">${escHTML(r.domain)}</div>
      <button type="button" class="icon-btn small ghost-on-dark tile-add-note" data-act="add-note" data-tooltip="${t("notes.addToNoteTitle")}">${icons.noteAdd}</button>
    </div>
  `).join("")}</div>`;
  bindResultRows(resultsListEl, items, kind);
}

function bindResultRows(container, dataset, kind){
  const newTab = state.getSettings().openLinksNewTab;

  function openLink(item){
    if(newTab) window.open(item.url, "_blank", "noopener");
    else window.location.href = item.url;
  }

  function openPreview(item){
    state.openSplitElement({
      type: kind === "image" || kind === "video" ? kind : "webpage",
      url: item.url,
      title: item.title,
      snippet: item.snippet,
      imageUrl: item.imageUrl || null,
    });
  }

  container.addEventListener("click", (e) => {
    const addBtn = e.target.closest('[data-act="add-note"]');
    if(addBtn){
      e.stopPropagation();
      const card = addBtn.closest("[data-index]");
      const item = dataset[Number(card.dataset.index)];
      openAddToNoteModal({
        kind: kind, // image | video | webpage | other
        title: item.title,
        subtitle: item.url,
        href: item.url,
      });
      return;
    }
    const card = e.target.closest("[data-index]");
    if(!card) return;
    const item = dataset[Number(card.dataset.index)];
    if(kind === "image"){
      openPreview(item);
    }else{
      openLink(item);
    }
  });

  container.addEventListener("auxclick", (e) => {
    if(e.button !== 1) return;
    const card = e.target.closest("[data-index]");
    if(!card) return;
    e.preventDefault();
    const item = dataset[Number(card.dataset.index)];
    openPreview(item);
  });
}

/* ---------------------------------------------------------------------- */
/* "Add to note" modal                                                    */
/* ---------------------------------------------------------------------- */

function openAddToNoteModal(banner){
  const notes = state.getNotes();

  if(notes.length === 0){
    const modal = openModal({
      title: t("notes.addToNoteTitle"),
      narrow: true,
      bodyHTML: `
        <p class="confirm-text">${t("notes.addToNoteEmpty")}</p>
        <div class="modal-actions">
          <button type="button" class="pill-btn ghost" data-act="cancel">${t("action.cancel")}</button>
          <button type="button" class="pill-btn dark" data-act="new">${t("notes.new")}</button>
        </div>
      `,
    });
    modal.body.querySelector('[data-act="cancel"]').addEventListener("click", () => modal.close());
    modal.body.querySelector('[data-act="new"]').addEventListener("click", () => {
      modal.close();
      openCreateNoteModal((note) => {
        insertBannerIntoNote(note.id, banner);
        showToast(t("notes.insertedToast"));
      });
    });
    return;
  }

  const modal = openModal({
    title: t("notes.addToNoteTitle"),
    showClose: true,
    bodyHTML: `<div class="notes-list" id="add-to-note-list"></div>`,
  });
  const listEl = modal.body.querySelector("#add-to-note-list");
  listEl.innerHTML = notes.map(n => `
    <div class="note-row" data-id="${n.id}">
      <span class="note-row-icon">${icons.note}</span>
      <span class="note-row-title">${escHTML(n.title || t("notes.untitled"))}</span>
    </div>
  `).join("");

  listEl.addEventListener("click", (e) => {
    const row = e.target.closest(".note-row");
    if(!row) return;
    insertBannerIntoNote(row.dataset.id, banner);
    showToast(t("notes.insertedToast"));
    modal.close();
  });
}

/* ---------------------------------------------------------------------- */
/* Helpers                                                                 */
/* ---------------------------------------------------------------------- */

function escHTML(str = ""){
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escAttr(str = ""){ return escHTML(str); }

/* ---------------------------------------------------------------------- */
/* Init                                                                    */
/* ---------------------------------------------------------------------- */

export function initSearch(){
  wireSuggestions(homeInput, homeClear, homeSuggestions, runSearch);
  wireSuggestions(resultsInput, resultsClear, resultsSuggestions, runSearch);

  homeForm.addEventListener("submit", (e) => { e.preventDefault(); runSearch(homeInput.value); });
  resultsForm.addEventListener("submit", (e) => { e.preventDefault(); runSearch(resultsInput.value); });

  categoryPills.addEventListener("click", (e) => {
    const pill = e.target.closest(".cat-pill");
    if(pill) setCategory(pill.dataset.category);
  });

  state.on("settings:change", () => { if(!searchView.hidden) renderResults(); });
}

export function goHome(){
  homeView.hidden = false;
  searchView.hidden = true;
  homeInput.value = currentQuery;
  homeClear.hidden = currentQuery.length === 0;
}
