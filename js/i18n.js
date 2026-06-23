// i18n.js — translation dictionaries and small helpers.
// Strings are grouped by feature so they stay easy to extend.

export const LANGS = ["nl", "en", "it"];

const dict = {
  nl: {
    "placeholder.search": "Zoek op Trova",
    "action.clear": "Wissen",
    "action.cancel": "Annuleren",
    "action.add": "Toevoegen",
    "action.create": "Aanmaken",
    "action.save": "Opslaan",
    "action.done": "Gereed",
    "action.delete": "Verwijderen",
    "action.duplicate": "Dupliceren",
    "action.insert": "Invoegen",
    "action.openLink": "Koppeling openen",

    "category.web": "Web",
    "category.images": "Afbeeldingen",
    "category.videos": "Video's",
    "category.other": "Overig",

    "shortcuts.edit": "Bewerken",
    "shortcuts.add": "Toevoegen",
    "shortcuts.remove": "Verwijderen",
    "shortcuts.done": "Gereed",
    "shortcuts.modalTitle": "Snelkoppeling toevoegen",
    "shortcuts.url": "URL",
    "shortcuts.urlPlaceholder": "https://voorbeeld.nl",
    "shortcuts.name": "Naam (optioneel)",
    "shortcuts.namePlaceholder": "Bijv. Mail",
    "shortcuts.invalidUrl": "Vul een geldige URL in.",
    "shortcuts.full": "Je hebt het maximum van 10 snelkoppelingen bereikt.",

    "notes.title": "Notities",
    "notes.new": "Toevoegen",
    "notes.empty": "Je hebt nog geen notities.",
    "notes.newModalTitle": "Nieuwe notitie",
    "notes.titlePlaceholder": "Titel van de notitie",
    "notes.titleRequired": "Geef de notitie een titel.",
    "notes.untitled": "Zonder titel",
    "notes.contentPlaceholder": "Begin met schrijven…",
    "notes.confirmDeleteTitle": "Notitie verwijderen",
    "notes.confirmDeleteBody": "Weet je zeker dat je deze notitie wilt verwijderen? Dit kan niet ongedaan worden gemaakt.",
    "notes.copySuffix": "kopie",
    "notes.addToNoteTitle": "Toevoegen aan notitie",
    "notes.addToNoteEmpty": "Maak eerst een notitie aan om iets toe te voegen.",
    "notes.insertedToast": "Toegevoegd aan notitie",

    "settings.title": "Instellingen",
    "settings.appearance": "Weergave",
    "settings.theme": "Thema",
    "settings.theme.system": "Systeem",
    "settings.theme.light": "Licht",
    "settings.theme.dark": "Donker",
    "settings.language": "Taal",
    "settings.search": "Zoeken",
    "settings.aiOverviews": "AI-overzichten",
    "settings.aiOverviewsDesc": "Toon een AI-gegenereerd overzicht boven de zoekresultaten.",
    "settings.newTab": "Open koppelingen in nieuw tabblad",
    "settings.newTabDesc": "Open externe koppelingen altijd in een nieuw tabblad.",

    "ai.label": "AI-overzicht",
    "ai.disclaimer": "AI-overzichten kunnen fouten bevatten. Trova genereert dit overzicht automatisch op basis van je zoekopdracht.",

    "results.noneTitle": "Geen resultaten",
    "results.noneBody": "Probeer een andere zoekopdracht.",

    "split.maximize": "Maximaliseren",
    "split.minimize": "Minimaliseren",
    "split.close": "Sluiten",
  },
  en: {
    "placeholder.search": "Search Trova",
    "action.clear": "Clear",
    "action.cancel": "Cancel",
    "action.add": "Add",
    "action.create": "Create",
    "action.save": "Save",
    "action.done": "Done",
    "action.delete": "Delete",
    "action.duplicate": "Duplicate",
    "action.insert": "Insert",
    "action.openLink": "Open link",

    "category.web": "Web",
    "category.images": "Images",
    "category.videos": "Videos",
    "category.other": "Other",

    "shortcuts.edit": "Edit",
    "shortcuts.add": "Add",
    "shortcuts.remove": "Remove",
    "shortcuts.done": "Done",
    "shortcuts.modalTitle": "Add shortcut",
    "shortcuts.url": "URL",
    "shortcuts.urlPlaceholder": "https://example.com",
    "shortcuts.name": "Name (optional)",
    "shortcuts.namePlaceholder": "E.g. Mail",
    "shortcuts.invalidUrl": "Please enter a valid URL.",
    "shortcuts.full": "You've reached the maximum of 10 shortcuts.",

    "notes.title": "Notes",
    "notes.new": "Add",
    "notes.empty": "You don't have any notes yet.",
    "notes.newModalTitle": "New note",
    "notes.titlePlaceholder": "Note title",
    "notes.titleRequired": "Give the note a title.",
    "notes.untitled": "Untitled",
    "notes.contentPlaceholder": "Start writing…",
    "notes.confirmDeleteTitle": "Delete note",
    "notes.confirmDeleteBody": "Are you sure you want to delete this note? This can't be undone.",
    "notes.copySuffix": "copy",
    "notes.addToNoteTitle": "Add to note",
    "notes.addToNoteEmpty": "Create a note first to add something to it.",
    "notes.insertedToast": "Added to note",

    "settings.title": "Settings",
    "settings.appearance": "Appearance",
    "settings.theme": "Theme",
    "settings.theme.system": "System",
    "settings.theme.light": "Light",
    "settings.theme.dark": "Dark",
    "settings.language": "Language",
    "settings.search": "Search",
    "settings.aiOverviews": "AI overviews",
    "settings.aiOverviewsDesc": "Show an AI-generated overview above search results.",
    "settings.newTab": "Open links in a new tab",
    "settings.newTabDesc": "Always open external links in a new tab.",

    "ai.label": "AI overview",
    "ai.disclaimer": "AI overviews can contain mistakes. Trova generates this overview automatically based on your search.",

    "results.noneTitle": "No results",
    "results.noneBody": "Try a different search.",

    "split.maximize": "Maximize",
    "split.minimize": "Minimize",
    "split.close": "Close",
  },
  it: {
    "placeholder.search": "Cerca su Trova",
    "action.clear": "Cancella",
    "action.cancel": "Annulla",
    "action.add": "Aggiungi",
    "action.create": "Crea",
    "action.save": "Salva",
    "action.done": "Fine",
    "action.delete": "Elimina",
    "action.duplicate": "Duplica",
    "action.insert": "Inserisci",
    "action.openLink": "Apri link",

    "category.web": "Web",
    "category.images": "Immagini",
    "category.videos": "Video",
    "category.other": "Altro",

    "shortcuts.edit": "Modifica",
    "shortcuts.add": "Aggiungi",
    "shortcuts.remove": "Rimuovi",
    "shortcuts.done": "Fine",
    "shortcuts.modalTitle": "Aggiungi scorciatoia",
    "shortcuts.url": "URL",
    "shortcuts.urlPlaceholder": "https://esempio.it",
    "shortcuts.name": "Nome (opzionale)",
    "shortcuts.namePlaceholder": "Es. Mail",
    "shortcuts.invalidUrl": "Inserisci un URL valido.",
    "shortcuts.full": "Hai raggiunto il massimo di 10 scorciatoie.",

    "notes.title": "Note",
    "notes.new": "Aggiungi",
    "notes.empty": "Non hai ancora nessuna nota.",
    "notes.newModalTitle": "Nuova nota",
    "notes.titlePlaceholder": "Titolo della nota",
    "notes.titleRequired": "Dai un titolo alla nota.",
    "notes.untitled": "Senza titolo",
    "notes.contentPlaceholder": "Inizia a scrivere…",
    "notes.confirmDeleteTitle": "Elimina nota",
    "notes.confirmDeleteBody": "Sei sicuro di voler eliminare questa nota? Questa azione non può essere annullata.",
    "notes.copySuffix": "copia",
    "notes.addToNoteTitle": "Aggiungi alla nota",
    "notes.addToNoteEmpty": "Crea prima una nota per aggiungere qualcosa.",
    "notes.insertedToast": "Aggiunto alla nota",

    "settings.title": "Impostazioni",
    "settings.appearance": "Aspetto",
    "settings.theme": "Tema",
    "settings.theme.system": "Sistema",
    "settings.theme.light": "Chiaro",
    "settings.theme.dark": "Scuro",
    "settings.language": "Lingua",
    "settings.search": "Ricerca",
    "settings.aiOverviews": "Riepiloghi IA",
    "settings.aiOverviewsDesc": "Mostra un riepilogo generato dall'IA sopra i risultati di ricerca.",
    "settings.newTab": "Apri i link in una nuova scheda",
    "settings.newTabDesc": "Apri sempre i link esterni in una nuova scheda.",

    "ai.label": "Riepilogo IA",
    "ai.disclaimer": "I riepiloghi IA possono contenere errori. Trova genera questo riepilogo automaticamente in base alla tua ricerca.",

    "results.noneTitle": "Nessun risultato",
    "results.noneBody": "Prova una ricerca diversa.",

    "split.maximize": "Massimizza",
    "split.minimize": "Riduci",
    "split.close": "Chiudi",
  },
};

let currentLang = "nl";

export function setLang(lang){
  currentLang = LANGS.includes(lang) ? lang : "nl";
}

export function getLang(){
  return currentLang;
}

export function t(key){
  return (dict[currentLang] && dict[currentLang][key]) || dict.nl[key] || key;
}

/** Applies translations to every [data-i18n] / [data-i18n-placeholder] node under root. */
export function applyTranslations(root = document){
  root.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
}
