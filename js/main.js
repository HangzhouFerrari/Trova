// main.js — application bootstrap.

import * as state from "./state.js";
import { setLang, applyTranslations } from "./i18n.js";
import { initTheme } from "./theme.js";
import { initShortcuts } from "./shortcuts.js";
import { initSplitView } from "./splitview.js";
import { initSearch } from "./search.js";
import { openNotesListModal } from "./notesUI.js";
import { openSettingsModal } from "./settingsUI.js";

function init(){
  setLang(state.getSettings().language);
  applyTranslations(document);

  initTheme();
  initShortcuts();
  initSplitView();
  initSearch();

  document.getElementById("btn-notes").addEventListener("click", openNotesListModal);
  document.getElementById("btn-settings").addEventListener("click", openSettingsModal);

  // keep static chrome (category pill labels, placeholders, etc.) translated
  // whenever the language setting changes elsewhere in the app
  state.on("settings:change", (e) => {
    if(e.detail && e.detail.language){
      setLang(e.detail.language);
      applyTranslations(document);
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
