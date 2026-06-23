// modal.js — small generic modal system. Feature modules build their own
// inner markup and pass it in; this just handles the overlay, stacking,
// animations and escape/backdrop closing.

import { t } from "./i18n.js";

const root = document.getElementById("modal-root");
let stack = [];

export function openModal({ title, bodyHTML, wide = false, narrow = false, closeOnBackdrop = true, showClose = false } = {}){
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const box = document.createElement("div");
  box.className = "modal-box" + (wide ? " modal-wide" : "") + (narrow ? " modal-narrow" : "");
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");

  if(showClose){
    const closeBtn = document.createElement("button");
    closeBtn.className = "icon-btn small modal-close-x";
    closeBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    closeBtn.addEventListener("click", () => close());
    box.appendChild(closeBtn);
  }

  if(title){
    const h = document.createElement("h2");
    h.className = "modal-title";
    h.textContent = title;
    box.appendChild(h);
  }

  const body = document.createElement("div");
  body.className = "modal-body";
  if(bodyHTML) body.innerHTML = bodyHTML;
  box.appendChild(body);

  overlay.appendChild(box);

  const closeCallbacks = [];
  function close(){
    closeCallbacks.forEach(cb => { try{ cb(); }catch{ /* ignore cleanup errors */ } });
    overlay.style.animation = "overlay-in var(--t-fast) reverse";
    box.style.animation = "modal-in var(--t-fast) reverse";
    setTimeout(() => {
      overlay.remove();
      stack = stack.filter(s => s.overlay !== overlay);
    }, 110);
  }

  overlay.addEventListener("mousedown", (e) => {
    if(e.target === overlay && closeOnBackdrop) close();
  });

  root.appendChild(overlay);
  const entry = { overlay, box, body, close, onClose: (cb) => closeCallbacks.push(cb) };
  stack.push(entry);
  return entry;
}

document.addEventListener("keydown", (e) => {
  if(e.key === "Escape" && stack.length){
    stack[stack.length - 1].close();
  }
});

export function confirmModal({ title, bodyText, confirmLabel, danger = false }){
  return new Promise((resolve) => {
    const modal = openModal({
      title,
      narrow: true,
      bodyHTML: `
        <p class="confirm-text"></p>
        <div class="modal-actions">
          <button type="button" class="pill-btn ghost" data-act="cancel">${t("action.cancel")}</button>
          <button type="button" class="pill-btn dark ${danger ? "danger" : ""}" data-act="confirm"></button>
        </div>
      `,
    });
    modal.body.querySelector(".confirm-text").textContent = bodyText;
    modal.body.querySelector('[data-act="confirm"]').textContent = confirmLabel;

    modal.body.querySelector('[data-act="cancel"]').addEventListener("click", () => {
      modal.close();
      resolve(false);
    });
    modal.body.querySelector('[data-act="confirm"]').addEventListener("click", () => {
      modal.close();
      resolve(true);
    });
  });
}

export function showToast(message){
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.getElementById("toast-root").appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .25s ease";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 250);
  }, 2200);
}
