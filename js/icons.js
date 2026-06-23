// icons.js — small inline SVG strings, reused wherever markup is built in JS.
// Kept stroke-based and currentColor so they inherit theme colors automatically.

export const icons = {
  globe: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.4"/><path d="M3.5 12h17M12 3.5c2.2 2.4 3.4 5.4 3.4 8.5s-1.2 6.1-3.4 8.5c-2.2-2.4-3.4-5.4-3.4-8.5S9.8 5.9 12 3.5Z" stroke="currentColor" stroke-width="1.2"/></svg>`,

  image: `<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="10" r="1.6" stroke="currentColor" stroke-width="1.2"/><path d="M5 17.5l4.8-4.8a1.5 1.5 0 0 1 2.12 0l1.38 1.38M14 14l1.4-1.4a1.5 1.5 0 0 1 2.12 0L20 15" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  video: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5.5" width="13.5" height="13" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M16.5 10.2l4-2.4v8.4l-4-2.4" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,

  play: `<svg viewBox="0 0 24 24" fill="none"><path d="M8 6.5v11l9-5.5-9-5.5Z" fill="currentColor"/></svg>`,

  file: `<svg viewBox="0 0 24 24" fill="none"><path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8L14 3.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M13.5 3.5V7a1 1 0 0 0 1 1h3.5" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,

  note: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 3h8.5L19 6.5V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 3v3.5a1 1 0 0 0 1 1H19" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 12h6M9 15.5h6M9 8.5h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,

  plus: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,

  close: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,

  more: `<svg viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>`,

  bold: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 4h6a3.5 3.5 0 0 1 0 7H7V4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 11h7a3.5 3.5 0 0 1 0 9H7v-9Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,

  italic: `<svg viewBox="0 0 24 24" fill="none"><path d="M10 4h7M7 20h7M14 4 10 20" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,

  imagePlus: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4.5" width="14" height="14" rx="2" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="9.5" r="1.4" stroke="currentColor" stroke-width="1.2"/><path d="M5 16l3.6-3.6a1.4 1.4 0 0 1 2 0l3.4 3.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M18.5 13v6M15.5 16h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,

  filePlus: `<svg viewBox="0 0 24 24" fill="none"><path d="M13 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V9L13 3.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12.5 3.5V7a1 1 0 0 0 1 1H17" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 14h4M12 12v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,

  noteAdd: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 13h6M9 16.5h6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,

  maximize: `<svg viewBox="0 0 24 24" fill="none"><path d="M9 4H5a1 1 0 0 0-1 1v4M15 4h4a1 1 0 0 1 1 1v4M9 20H5a1 1 0 0 1-1-1v-4M15 20h4a1 1 0 0 0 1-1v-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  minimize: `<svg viewBox="0 0 24 24" fill="none"><path d="M9 9H5m4 0V5m6 4h4m-4 0V5M9 15H5m4 0v4m6-4h4m-4 0v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  paste: `<svg viewBox="0 0 24 24" fill="none"><rect x="7" y="5.5" width="10" height="15" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M9.5 5.5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.5" stroke="currentColor" stroke-width="1.4"/></svg>`,

  pen: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 16.5V20h3.5L18 9.5l-3.5-3.5L4 16.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M13 7l3.5 3.5" stroke="currentColor" stroke-width="1.4"/></svg>`,

  ai: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5l1.8 4.4 4.4 1.8-4.4 1.8L12 16l-1.8-4.5-4.4-1.8 4.4-1.8L12 3.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M18.5 16l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1L15.5 19l2.1-.9.9-2.1Z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`,
};

export function iconFor(type){
  switch(type){
    case "image": return icons.image;
    case "video": return icons.video;
    case "note": return icons.note;
    case "other": return icons.file;
    default: return icons.globe;
  }
}
