/* Seasonal controls, legal views and a course-only local helper for CVAN. */
(function () {
  "use strict";
  var root = document.documentElement;
  var seasonOptions = [
    { id: "none", label: "Aucun thème", color: "#932983" },
    { id: "christmas", label: "Noël", color: "#b63542" },
    { id: "new-year", label: "Nouvel an", color: "#b17a13" },
    { id: "spring", label: "Printemps", color: "#7d8e38" },
    { id: "summer", label: "Été", color: "#c17320" },
    { id: "autumn", label: "Automne", color: "#a75328" },
    { id: "halloween", label: "Halloween", color: "#bd5b1f" }
  ];
  var selectedSeason = "none";
  var sharedSeasonLoaded = false;
  var previousShowSiteView = window.showSiteView;
  var baseTitle = document.title;
  var baseDescription = document.querySelector('meta[name="description"]');
  var baseDescriptionText = baseDescription ? baseDescription.content : "";

  function validSeason(id) { return seasonOptions.some(function (item) { return item.id === id; }); }
  function applySeason(id) {
    if (!validSeason(id)) id = "none";
    selectedSeason = id;
    if (id === "none") root.removeAttribute("data-season");
    else root.setAttribute("data-season", id);
    try { localStorage.setItem("cvan-season-theme-v1", id); } catch (e) {}
    document.querySelectorAll("[data-season-choice]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.seasonChoice === id ? "true" : "false");
    });
  }
  function seasonRequest(action, value) {
    return fetch("/api/cvan-api", {
      method: "POST", headers: { "Content-Type": "application/json" },
      credentials: "same-origin", cache: "no-store",
      body: JSON.stringify(Object.assign({ action: action }, value || {}))
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (payload) {
        if (!response.ok) throw new Error(payload.error || "Synchronisation indisponible.");
        return payload;
      });
    });
  }
  try {
    var cached = localStorage.getItem("cvan-season-theme-v1");
    if (validSeason(cached)) selectedSeason = cached;
  } catch (e) {}
  applySeason(selectedSeason);

  function updateLegalView(view, shouldUpdateUrl) {
    var host = document.getElementById("legal-pages");
    var privacy = document.getElementById("confidentialite");
    var terms = document.getElementById("conditions-utilisation");
    var legal = view === "privacy" || view === "terms";
    if (host) host.hidden = !legal;
    if (privacy) privacy.hidden = view !== "privacy";
    if (terms) terms.hidden = view !== "terms";
    document.body.classList.toggle("cvan-legal-view", legal);
    if (legal) {
      document.title = view === "privacy" ? "Confidentialité | CVAN.ONLINE" : "Conditions d’utilisation | CVAN.ONLINE";
      if (baseDescription) baseDescription.content = view === "privacy"
        ? "Données personnelles, stockage et droits des utilisateurs de CVAN.ONLINE."
        : "Conditions d’utilisation des formations et services de CVAN.ONLINE.";
      if (shouldUpdateUrl) {
        var hash = view === "privacy" ? "#confidentialite" : "#conditions-utilisation";
        if (window.location.hash !== hash) window.history.pushState({ cvanView: view }, "", hash);
      }
    } else {
      document.title = baseTitle;
      if (baseDescription) baseDescription.content = baseDescriptionText;
      if (shouldUpdateUrl && (window.location.hash === "#confidentialite" || window.location.hash === "#conditions-utilisation")) {
        window.history.replaceState({}, "", window.location.pathname + window.location.search);
      }
    }
  }
  if (typeof previousShowSiteView === "function") {
    window.showSiteView = function (view) {
      previousShowSiteView(view);
      updateLegalView(view, true);
    };
  }
  function showFromHash() {
    if (window.location.hash === "#confidentialite") window.showSiteView("privacy");
    else if (window.location.hash === "#conditions-utilisation") window.showSiteView("terms");
    else if (document.body.classList.contains("cvan-legal-view")) window.showSiteView("evaluation");
  }
  window.addEventListener("hashchange", showFromHash);
  window.addEventListener("popstate", showFromHash);
  showFromHash();

  function mountSeasonPicker() {
    var anchor = document.getElementById("teacher-courses");
    if (!anchor || document.getElementById("seasonal-theme-manager")) return;
    var box = document.createElement("section");
    box.id = "seasonal-theme-manager";
    box.className = "season-manager";
    box.setAttribute("aria-labelledby", "season-manager-title");
    box.innerHTML = '<h2 id="season-manager-title">Ambiance de saison</h2><p>Choisissez une palette pour le site. Le choix ne modifie pas les évaluations ni les documents.</p><div class="season-options" role="group" aria-label="Thèmes saisonniers"></div><p class="season-status" id="season-manager-status" aria-live="polite">' + (sharedSeasonLoaded ? "Thème partagé avec les visiteurs du site." : "Le thème est enregistré sur cet appareil.") + '</p>';
    var options = box.querySelector(".season-options");
    seasonOptions.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "season-option";
      button.dataset.seasonChoice = item.id;
      button.setAttribute("aria-pressed", item.id === selectedSeason ? "true" : "false");
      var swatch = document.createElement("span");
      swatch.className = "season-swatch";
      swatch.style.setProperty("--swatch", item.color);
      swatch.setAttribute("aria-hidden", "true");
      var label = document.createElement("span");
      label.textContent = item.label;
      button.appendChild(swatch);
      button.appendChild(label);
      button.addEventListener("click", function () {
        applySeason(item.id);
        sharedSeasonLoaded = false;
        var status = box.querySelector(".season-status");
        status.dataset.state = "saving";
        status.textContent = "Enregistrement du thème…";
        seasonRequest("put", { store: "settings", value: { key: "season-theme", theme: item.id } })
          .then(function () { sharedSeasonLoaded = true; status.dataset.state = "saved"; status.textContent = "Thème enregistré pour tous les visiteurs."; })
          .catch(function () { sharedSeasonLoaded = false; status.dataset.state = "local"; status.textContent = "Thème appliqué sur cet appareil. La synchronisation du serveur n’est pas disponible."; });
      });
      options.appendChild(button);
    });
    anchor.parentNode.insertBefore(box, anchor);
    var sideNav = document.querySelector("#teacher-content .teacher-sidebar nav");
    if (sideNav && !sideNav.querySelector("[data-season-nav]")) {
      var sideLink = document.createElement("a");
      sideLink.href = "#seasonal-theme-manager";
      sideLink.dataset.seasonNav = "true";
      sideLink.textContent = "Style saisonnier";
      sideNav.appendChild(sideLink);
    }
  }
  function loadSharedSeason() {
    seasonRequest("get", { store: "settings", key: "season-theme" }).then(function (result) {
      if (result && result.value && validSeason(result.value.theme)) {
        sharedSeasonLoaded = true;
        applySeason(result.value.theme);
        var status = document.getElementById("season-manager-status");
        if (status) status.textContent = "Thème partagé avec les visiteurs du site.";
      }
    }).catch(function () {});
  }

  function norm(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  function answerFor(question) {
    var q = norm(question);
    if (/\b(evaluation|exam|examen|epreuve|qcm|copie|corrige|bonne reponse|reponse attendue|score|note|test note)\b/.test(q)) {
      return "Je ne donne pas d’aide sur une évaluation, ses réponses ou ses corrigés. Je peux t’orienter vers les formations pour réviser les notions avant l’épreuve.";
    }
    if (/python|programm/.test(q)) return "La formation Python propose trois cahiers : variables et types, conditions et boucles, puis fonctions, listes et dictionnaires. Chaque cahier comprend une leçon, un exercice et un mini-quiz.";
    if (/algorithm|pseudo.?code|algorith/.test(q)) return "La formation Algorithmique aborde la structure d’un algorithme, les conditions et boucles, puis les tableaux, la recherche et le tri.";
    if (/html|css|creation web|site web|formulaire/.test(q)) return "La formation Création web présente la structure HTML, les bases de CSS et les formulaires accessibles, avec un exercice à la fin de chaque cahier.";
    if (/donnee|statistique|moyenne|mediane|graphique/.test(q)) return "La formation Analyse de données apprend à lire un tableau, calculer moyenne et médiane, puis choisir un graphique et interpréter une association avec prudence.";
    if (/rebus|logique verbale|syllabe|jeu de mots/.test(q)) return "Rébus & logique verbale entraîne à assembler des sons, utiliser un indice de sens et créer un petit défi. Exemple de cours : chat + peau donne chapeau.";
    if (/progression|avancement|reprendre|garde|enregistre/.test(q)) return "La progression des cahiers est conservée dans le navigateur de cet appareil. Ouvre Formations, choisis une formation et reprends le cahier affiché.";
    if (/formation|cours|apprendre|exercice/.test(q)) return "Les cinq formations disponibles sont Python, Algorithmique, Création web, Analyse de données et Rébus & logique verbale. Ouvre l’onglet Formations pour choisir un cahier.";
    if (/aide|bonjour|salut|bonsoir/.test(q)) return "Bonjour ! Je peux te renseigner sur les formations, les cahiers et la progression. Je ne réponds pas aux questions d’évaluation.";
    return "Je peux répondre sur Python, Algorithmique, Création web, Analyse de données, Rébus & logique verbale et la progression des cours. Essaie une de ces formations.";
  }
  function isLiveAssessment() {
    return document.body.classList.contains("exam-live") || root.classList.contains("exam-live");
  }
  function addMessage(log, text, from) {
    var message = document.createElement("p");
    message.className = "cvan-help-msg";
    message.dataset.from = from;
    message.textContent = text;
    log.appendChild(message);
    log.scrollTop = log.scrollHeight;
  }
  function mountHelper() {
    if (document.getElementById("cvan-help-launch")) return;
    var launch = document.createElement("button");
    launch.id = "cvan-help-launch";
    launch.type = "button";
    launch.setAttribute("aria-label", "Ouvrir l’aide sur les formations");
    launch.setAttribute("aria-expanded", "false");
    launch.setAttribute("aria-controls", "cvan-help-panel");
    launch.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1.1-1.5 2.5"/><path d="M12 17h.01"/></svg><span>Aide cours</span>';
    var panel = document.createElement("section");
    panel.id = "cvan-help-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Assistant des formations");
    panel.innerHTML = '<div class="cvan-help-head"><div><strong>Aide des formations</strong><small>Questions sur les cours et les cahiers</small></div><button type="button" class="cvan-help-close" aria-label="Fermer l’aide">×</button></div><div class="cvan-help-log" role="log" aria-live="polite" aria-relevant="additions"></div><div class="cvan-help-quick" aria-label="Questions proposées"><button type="button" data-help-ask="Quelles formations sont disponibles ?">Les formations</button><button type="button" data-help-ask="Que contient la formation Python ?">Python</button><button type="button" data-help-ask="Comment fonctionne un rébus ?">Les rébus</button></div><form class="cvan-help-form"><label class="cvx-visually-hidden" for="cvan-help-question">Votre question sur les formations</label><input id="cvan-help-question" maxlength="240" autocomplete="off" placeholder="Une question sur les cours…" required><button type="submit" aria-label="Envoyer la question">↗</button></form><p class="cvan-help-note">Réponses locales sur les formations. Aucune aide pendant une évaluation.</p>';
    document.body.appendChild(launch);
    document.body.appendChild(panel);
    var close = panel.querySelector(".cvan-help-close");
    var log = panel.querySelector(".cvan-help-log");
    var input = panel.querySelector("#cvan-help-question");
    var form = panel.querySelector("form");
    function setOpen(open) {
      if (isLiveAssessment()) open = false;
      panel.hidden = !open;
      launch.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) input.focus(); else launch.focus();
    }
    function ask(question) {
      var clean = String(question || "").trim();
      if (!clean) return;
      if (isLiveAssessment()) { panel.hidden = true; return; }
      addMessage(log, clean, "visitor");
      addMessage(log, answerFor(clean), "helper");
      input.value = "";
    }
    launch.addEventListener("click", function () {
      var open = panel.hidden;
      setOpen(open);
      if (open && !log.childElementCount) addMessage(log, "Bonjour ! Je peux t’orienter dans les formations et les cours.", "helper");
    });
    close.addEventListener("click", function () { setOpen(false); });
    form.addEventListener("submit", function (event) { event.preventDefault(); ask(input.value); });
    panel.querySelectorAll("[data-help-ask]").forEach(function (button) {
      button.addEventListener("click", function () { ask(button.dataset.helpAsk); });
    });
  }

  mountHelper();
  loadSharedSeason();
  var observer = new MutationObserver(function () {
    mountSeasonPicker();
    var launch = document.getElementById("cvan-help-launch");
    var panel = document.getElementById("cvan-help-panel");
    if (isLiveAssessment() && launch && panel) { launch.hidden = true; panel.hidden = true; launch.setAttribute("aria-expanded", "false"); }
    else if (launch) launch.hidden = false;
  });
  var teacherContent = document.getElementById("teacher-content");
  if (teacherContent) observer.observe(teacherContent, { childList: true, subtree: true });
  observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  mountSeasonPicker();
})();
