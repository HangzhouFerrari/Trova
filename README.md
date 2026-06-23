# Trova

Trova is een open source, in de browser draaiende zoekmachine-interface die
1-op-1 de belangrijkste functies van Google nabouwt, maar het ontwerp
centreert rond **multitasken tijdens het surfen**: een notitieblok, een
afbeeldingenvoorbeeld of een video kan altijd naast de zoekmachine zelf
open blijven staan, in een verschuifbaar gesplitst scherm.

Geen build-stap, geen frameworks, geen server — puur HTML, CSS en
vanilla JavaScript (ES modules), met `localStorage` als enige opslag.

![Trova — voorbeeld van zoekresultaten met AI-overzicht](docs/screenshot-search.png)

![Trova — notitie naast de zoekmachine, multitasking in actie](docs/screenshot-multitask.png)

## Inhoud

- [Functies](#functies)
- [Snel starten](#snel-starten)
- [Projectstructuur](#projectstructuur)
- [Belangrijke ontwerpkeuzes & beperkingen](#belangrijke-ontwerpkeuzes--beperkingen)
- [Een echte zoek-/AI-backend aansluiten](#een-echte-zoek-ai-backend-aansluiten)
- [Licentie](#licentie)

## Functies

**Startpagina**
- Wordmark "trova" als SVG (EB Garamond 700) boven een zoekbalk in DM Sans.
- Snelkoppelingen-grid (max. 10, 5 kolommen) met toevoegen / bewerken /
  verwijderen-modus (met "wiebel"-animatie, net als op een telefoon-startscherm).

**Zoeken**
- Suggesties tijdens het typen (recente zoekopdrachten + voorbeelden).
- AI-overzicht boven de resultaten (automatisch gegenereerd, zie beperkingen
  hieronder), met aan/uit-schakelaar in de instellingen.
- Categorieën: Web, Afbeeldingen, Video's, Overig — als zwevend pillenmenu.
- Per resultaat: "toevoegen aan notitie", middelste-muisknop-voorvertoning,
  en voor afbeeldingen: altijd eerst een voorvertoning in plaats van direct
  doorklikken.

**Multitasking (rechterkant / onderkant op mobiel)**
- Tot 5 elementen tegelijk open (2 op een telefoon): notities, afbeeldingen,
  video's, webpagina's of bestanden.
- Het actieve element krijgt de helft van de beschikbare hoogte; de rest
  wordt een compacte titelregel met kleine preview.
- Sleepbare scheidingslijn tussen de zoekmachine en het multitask-paneel.
- Elk element kan gemaximaliseerd worden tot het de hele pagina vult.

**Notities**
- Lijst met alle notities (grootte in MB, dupliceren, verwijderen).
- Editor met DM Sans, vetgedrukt/cursief, 3 vaste tekstgroottes,
  invoegen van een (verschaalbare) afbeelding, en bestand-/koppeling-
  "banners" die je via "toevoegen aan notitie" vanuit de zoekresultaten
  kunt invoegen.

**Instellingen**
- Thema: systeem / licht / donker.
- Taal: Nederlands / English / Italiano.
- AI-overzichten aan/uit.
- Koppelingen altijd in een nieuw tabblad openen aan/uit.

Alles wordt opgeslagen in `localStorage` van de browser — er is geen
account en geen server nodig.

## Snel starten

Omdat de app gebruikmaakt van ES module-imports (`<script type="module">`),
moet je hem via een (lokale) webserver openen — niet door `index.html`
rechtstreeks als bestand te openen.

```bash
# vanuit de hoofdmap van het project
python3 -m http.server 8080
# of, met Node:
npx serve .
```

Open daarna `http://localhost:8080` in je browser.

## Projectstructuur

```
trova/
├── index.html              structuur van de hele app (1 pagina)
├── css/
│   ├── variables.css        kleuren, radii, motion-tokens (licht + donker)
│   ├── base.css              reset & typografie
│   ├── layout.css            split-paneel layout, resizer
│   ├── components.css        knoppen, snelkoppelingen-grid, dropdowns
│   ├── search.css            categorie-pillen, AI-overzicht, resultaten
│   ├── notes.css             multitask-kaarten + notitie-editor
│   ├── modals.css            alle modal-vensters
│   └── responsive.css        mobiele (boven/onder) layout
└── js/
    ├── storage.js            localStorage-wrapper + byte/MB-helpers
    ├── state.js               centrale state + event bus
    ├── i18n.js                 NL/EN/IT vertalingen
    ├── icons.js                 gedeelde inline SVG-iconen
    ├── theme.js                 licht/donker/systeem-thema
    ├── modal.js                  generiek modal-systeem
    ├── shortcuts.js              snelkoppelingen-grid
    ├── notesUI.js                notities-overzicht + nieuwe notitie
    ├── noteEditor.js             notitie-editor + banners + afbeeldingen
    ├── settingsUI.js             instellingenmenu
    ├── splitview.js               multitask-paneel rechts/onder
    ├── search.js                   zoekbalk, suggesties, resultaten
    └── main.js                      opstartpunt, koppelt alles aan elkaar
```

## Belangrijke ontwerpkeuzes & beperkingen

Dit is een front-end-shell: er is geen eigen zoekindex en geen eigen taalmodel.
Een paar dingen zijn daarom bewust **gesimuleerd**, met duidelijke
code-commentaren op de plek waar je ze zou vervangen:

- **Zoekresultaten, AI-overzicht, afbeeldingen/video's** (`js/search.js`)
  worden lokaal gegenereerd zodat de hele interface ook zonder internet-
  verbinding of backend te demonstreren is. Vervang `generate*Results()`
  en `generateAIOverview()` door echte API-aanroepen (bijv. een eigen
  crawler/index, of een bestaande Search-API plus een LLM voor het
  overzicht) om Trova met echte resultaten te laten werken.
- **Favicons** worden via een publieke favicon-dienst opgehaald
  (`icons.duckduckgo.com`); bij een netwerkfout valt het terug op een
  neutraal wereldbol-icoon.
- **Paginatitel als label voor een snelkoppeling**: een statische,
  losstaande pagina kan in de browser geen `<title>` van een andere
  site ophalen zonder eigen server (cross-origin). Als label gebruiken
  we daarom de hostnaam wanneer je geen eigen naam opgeeft.
- **Plaknop bij de URL-invoer** gebruikt de Clipboard API; afhankelijk
  van de browserinstellingen kan hier eerst om toestemming gevraagd worden.

## Een echte zoek-/AI-backend aansluiten

`js/search.js` is met opzet de enige plek waar mock-data gegenereerd
wordt. Vervang de functies in het blok "Mock data generation" door
`fetch()`-aanroepen naar je eigen backend (of een bestaande Search-API)
en de rest van de applicatie — suggesties, categorieën, voorvertoningen,
"toevoegen aan notitie" — blijft ongewijzigd werken.

## Licentie

MIT — zie [LICENSE](LICENSE).
