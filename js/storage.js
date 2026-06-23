// storage.js — thin wrapper around localStorage with JSON + namespacing.

const PREFIX = "trova:";

export function readJSON(key, fallback){
  try{
    const raw = localStorage.getItem(PREFIX + key);
    if(raw === null) return fallback;
    return JSON.parse(raw);
  }catch(err){
    console.warn(`[trova] kon "${key}" niet lezen uit localStorage`, err);
    return fallback;
  }
}

export function writeJSON(key, value){
  try{
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  }catch(err){
    console.warn(`[trova] kon "${key}" niet opslaan in localStorage`, err);
    return false;
  }
}

export function remove(key){
  localStorage.removeItem(PREFIX + key);
}

/** Byte size of a JS value once serialized — used for the note size indicator. */
export function byteSize(value){
  const str = typeof value === "string" ? value : JSON.stringify(value);
  return new TextEncoder().encode(str).length;
}

export function bytesToMB(bytes){
  return bytes / (1024 * 1024);
}

export function formatMB(bytes){
  const mb = bytesToMB(bytes);
  if(mb < 0.1 && bytes > 0) return "0.1 MB";
  return `${mb.toFixed(1)} MB`;
}
