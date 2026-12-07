/* CVAN.ONLINE — comportements du nouveau design (onglets, compteurs, apparitions, boutons de navigation).
   Aucune couleur ici : tout vient des variables de cvan-brand.css. */
(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("cvx-js");
  const reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

  /* 1. Boutons qui ouvrent une vue du site (Évaluation, Formations, Guide, Espace enseignant) */
  function openView(view) {
    if (typeof window.showSiteView !== "function") return;
    window.showSiteView(view);
    if (view === "evaluation") {
      const app = document.getElementById("app");
      if (app) window.setTimeout(() => app.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 30);
    }
  }
  document.querySelectorAll("[data-cvx-view]").forEach((b) => b.addEventListener("click", () => openView(b.dataset.cvxView)));

  /* 2. Onglets par catégorie + bandeau défilant (contenu dupliqué pour une boucle continue) */
  const host = document.getElementById("cvx-tabs-host");
  if (host) {
    const panels = [...host.querySelectorAll(".cvx-panel")];
    const list = document.createElement("div");
    list.className = "cvx-tabs";
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-label", "Catégories d’outils");
    const tabs = panels.map((panel, i) => {
      const id = "cvx-tab-" + i;
      const tab = document.createElement("button");
      tab.type = "button"; tab.className = "cvx-tab"; tab.id = id; tab.textContent = panel.dataset.title;
      tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", "cvx-panel-" + i);
      panel.id = "cvx-panel-" + i; panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", id);
      const track = panel.querySelector(".cvx-track");
      if (track && !reduce) {
        [...track.children].forEach((li) => { const c = li.cloneNode(true); c.classList.add("cvx-dup"); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
      }
      list.appendChild(tab);
      return tab;
    });
    host.insertBefore(list, host.firstChild);
    function select(n, focus) {
      tabs.forEach((t, i) => {
        const on = i === n;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[n].focus();
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", (e) => {
        let n = -1;
        if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); select(n, true); }
      });
    });
    select(0);
  }

  /* 3. Compteurs animés (la valeur finale est déjà dans le HTML : sans JS ou en mouvement réduit, rien ne change) */
  const counters = [...document.querySelectorAll("[data-count]")];
  function runCount(el) {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    if (reduce) { el.textContent = String(end); return; }
    const t0 = performance.now(), dur = 1100;
    el.textContent = "0";
    (function tick(now) {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(end * e));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* 4. Apparition douce au défilement */
  const reveals = [...document.querySelectorAll(".cvx-reveal")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }
})();
