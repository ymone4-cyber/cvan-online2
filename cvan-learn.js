/* CVAN — Formations (Python, Algorithmique) et Guide, présentés en cahiers qui défilent. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var E = function (t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; };
  var K = function (c) { return '<pre class="cv-code"><code>' + E(c) + "</code></pre>"; };
  var KEY = "cvan_learn_v1", P = {};
  try { P = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { P = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  var cur = "python";

  var COURSES = {
    python: { name: "Python", desc: "Les bases de la programmation avec Python : variables, conditions, boucles, fonctions, listes et dictionnaires.", mods: [
      { t: "Variables, types et affichage", obj: ["Créer des variables", "Reconnaître int, float, str, bool", "Lire et afficher des valeurs"],
        body: "<p>Une variable est une boîte nommée qui contient une valeur : on écrit <code>nom = valeur</code>, sans déclarer de type. Types de base : <code>int</code> (entier), <code>float</code> (décimal), <code>str</code> (texte), <code>bool</code> (vrai/faux). <code>print()</code> affiche ; <code>input()</code> lit au clavier et renvoie <b>toujours du texte</b>.</p>" + K('nom = "Awa"\nage = 20\nprix = 12.5\nmajeur = age >= 18\nprint(nom, age, majeur)\nreponse = input("Votre âge ? ")\nage = int(reponse)'),
        ex: "Demandez deux nombres au clavier et affichez leur somme.", sol: 'a = int(input("a ? "))\nb = int(input("b ? "))\nprint(a + b)',
        q: [["Que renvoie input() ?", ["Un entier", "Du texte (str)", "Un booléen"], 1, "input() renvoie toujours une chaîne : on la convertit avec int() ou float()."], ["Quel est le type de 3.5 ?", ["int", "float", "str"], 1, "3.5 est un nombre décimal : float."]] },
      { t: "Conditions et boucles", obj: ["Écrire if / elif / else", "Utiliser for et while"],
        body: "<p><code>if</code> exécute un bloc si la condition est vraie ; <code>elif</code> teste une autre condition ; <code>else</code> traite le reste. Le bloc est défini par l’<b>indentation</b> (4 espaces). <code>for</code> parcourt une suite (<code>range(1, 4)</code> donne 1, 2, 3) ; <code>while</code> répète tant que la condition est vraie.</p>" + K('note = 14\nif note >= 16:\n    print("Très bien")\nelif note >= 10:\n    print("Admis")\nelse:\n    print("Refusé")\n\nfor i in range(1, 4):\n    print(i)\n\nn = 3\nwhile n > 0:\n    print(n)\n    n = n - 1'),
        ex: "Affichez la table de multiplication de 7 (7 x 1 jusqu’à 7 x 10).", sol: 'for i in range(1, 11):\n    print("7 x", i, "=", 7 * i)',
        q: [["Que produit range(1, 4) ?", ["1, 2, 3, 4", "1, 2, 3", "0, 1, 2, 3"], 1, "range(début, fin) s’arrête avant la fin : 1, 2, 3."], ["Que se passe-t-il si la condition d’un while reste toujours vraie ?", ["La boucle s’arrête seule", "La boucle est infinie", "Python la corrige"], 1, "Sans modifier la variable testée, la boucle ne s’arrête jamais."]] },
      { t: "Fonctions, listes et dictionnaires", obj: ["Définir une fonction", "Manipuler une liste", "Utiliser un dictionnaire"],
        body: "<p><code>def</code> définit une fonction ; <code>return</code> renvoie un résultat et la termine. Une liste est ordonnée (<code>notes[0]</code> est le premier élément, <code>append</code> ajoute à la fin). Un dictionnaire associe des clés à des valeurs : <code>eleve[\"nom\"]</code>.</p>" + K('def moyenne(notes):\n    return sum(notes) / len(notes)\n\nnotes = [12, 15, 9]\nnotes.append(18)\nprint(moyenne(notes))\n\neleve = {"nom": "Koffi", "age": 21}\nprint(eleve["nom"])'),
        ex: "Écrivez une fonction maximum(liste) sans utiliser max().", sol: "def maximum(liste):\n    m = liste[0]\n    for x in liste:\n        if x > m:\n            m = x\n    return m",
        q: [["Quel est l’indice du premier élément d’une liste ?", ["0", "1", "-1"], 0, "Les indices commencent à 0."], ["Que fait return ?", ["Affiche une valeur", "Renvoie un résultat et termine la fonction", "Crée une variable"], 1, "return renvoie la valeur à l’appelant et arrête la fonction."]] }
    ] },
    algo: { name: "Algorithmique", desc: "Penser avant de coder : algorithmes, structures de contrôle, tableaux, recherche et tri, en pseudo-code français.", mods: [
      { t: "Comprendre un algorithme", obj: ["Définir un algorithme", "Distinguer entrées, traitement, sorties", "Lire du pseudo-code"],
        body: "<p>Un algorithme est une suite <b>finie</b> d’instructions <b>précises</b> qui résout un problème, indépendamment du langage. Il a des entrées, un traitement et des sorties. Le symbole <code>←</code> signifie « reçoit » (affectation).</p>" + K("ALGORITHME Moyenne\nVARIABLES a, b, m : réels\nDEBUT\n  LIRE a, b\n  m ← (a + b) / 2\n  ÉCRIRE m\nFIN"),
        ex: "Écrivez l’algorithme qui lit un prix HT et affiche le prix TTC (TVA de 18 %).", sol: "ALGORITHME PrixTTC\nVARIABLES ht, ttc : réels\nDEBUT\n  LIRE ht\n  ttc ← ht * 1,18\n  ÉCRIRE ttc\nFIN",
        q: [["Un algorithme est…", ["Un programme écrit en Python", "Une suite finie d’instructions précises qui résout un problème", "Un schéma de base de données"], 1, "Il est indépendant du langage de programmation."], ["Que fait m ← (a + b) / 2 ?", ["Compare a et b", "Affecte à m la moyenne de a et b", "Lit deux valeurs"], 1, "← est l’affectation : m reçoit le résultat du calcul."]] },
      { t: "Conditions et boucles", obj: ["Écrire SI / SINON", "Choisir entre POUR et TANT QUE"],
        body: "<p>Une <b>condition</b> choisit entre des branches (SI … ALORS … SINON). Une <b>boucle</b> répète : POUR quand le nombre de tours est connu, TANT QUE quand il dépend d’une condition.</p>" + K("SI note >= 10 ALORS\n  ÉCRIRE \"Admis\"\nSINON\n  ÉCRIRE \"Refusé\"\nFINSI\n\nsomme ← 0\nPOUR i DE 1 À n FAIRE\n  somme ← somme + i\nFINPOUR"),
        ex: "Écrivez l’algorithme qui affiche le plus grand de deux nombres.", sol: "LIRE a, b\nSI a > b ALORS\n  ÉCRIRE a\nSINON\n  ÉCRIRE b\nFINSI",
        q: [["Quelle boucle choisir quand le nombre de répétitions est connu ?", ["TANT QUE", "POUR", "SI"], 1, "POUR convient à un nombre de tours connu."], ["Valeur finale de somme pour n = 4 dans l’exemple ?", ["4", "10", "24"], 1, "1 + 2 + 3 + 4 = 10."]] },
      { t: "Tableaux, recherche et tri", obj: ["Parcourir un tableau", "Chercher un maximum", "Comprendre le tri à bulles"],
        body: "<p>Un tableau T contient N valeurs numérotées de 1 à N. Pour chercher le maximum, on garde le plus grand vu jusqu’ici (un seul parcours : N − 1 comparaisons). Le <b>tri à bulles</b> compare les voisins et les échange s’ils sont mal rangés, en répétant des passes : environ N² comparaisons, donc lent sur de grands tableaux.</p>" + K("max ← T[1]\nPOUR i DE 2 À N FAIRE\n  SI T[i] > max ALORS\n    max ← T[i]\n  FINSI\nFINPOUR\nÉCRIRE max"),
        ex: "Écrivez l’algorithme qui compte combien de valeurs négatives contient un tableau T de N éléments.", sol: "c ← 0\nPOUR i DE 1 À N FAIRE\n  SI T[i] < 0 ALORS\n    c ← c + 1\n  FINSI\nFINPOUR\nÉCRIRE c",
        q: [["Combien de comparaisons (environ) pour trouver le maximum de N éléments ?", ["N − 1", "N²", "2N²"], 0, "Un seul parcours suffit : N − 1 comparaisons."], ["Que fait le tri à bulles ?", ["Il compare des voisins et les échange si besoin", "Il cherche au hasard", "Il coupe le tableau en deux"], 0, "On répète des passes qui échangent les voisins mal rangés."]] }
    ] }
  };

  var GUIDE = [
    ["Bienvenue sur CVAN.ONLINE", "<p>CVAN.ONLINE est une plateforme d’évaluation en ligne pour étudiants de Licence et de Master. Le parcours comporte <b>trois étapes</b> : logique déductive, raisonnement quantitatif et psychologie appliquée. À la fin, une attestation de réussite peut être imprimée.</p><p>Faites défiler vers la droite pour tourner les pages de ce guide.</p>"],
    ["1 · Commencer", "<ul><li>Ouvrez l’onglet <b>Évaluation</b> (ou le bouton « Commencer »).</li><li>Renseignez nom, prénom, e-mail, niveau (L1 à M2) et filière.</li><li>Validez : la première étape démarre.</li></ul><p>Utilisez un navigateur récent (Chrome, Edge, Firefox, Safari) et gardez la page ouverte.</p>"],
    ["2 · Passer une étape", "<ul><li>Chaque étape propose <b>6 questions</b> avec un temps limité.</li><li><b>4 bonnes réponses</b> valident l’étape et débloquent la suivante.</li><li>Ne rechargez pas la page pendant un test : il serait interrompu.</li><li>Le bouton « Voix » active ou coupe la lecture vocale.</li></ul>"],
    ["3 · Résultats et attestation", "<ul><li>Après chaque étape, vos résultats s’affichent.</li><li>En cas d’échec, de nouvelles questions vous sont proposées : une question déjà vue n’est jamais reposée.</li><li>Quand les trois étapes sont validées, l’attestation est disponible et peut être imprimée.</li></ul>"],
    ["4 · Quand l’enseignant active une évaluation", "<p>Le parcours libre est alors <b>remplacé</b> par l’évaluation par exercices : les textes et tests de logique et de psychologie s’arrêtent, et les cours Python et Algorithmique sont suspendus.</p><ul><li>Répondez à chaque question ; les QCM sont corrigés automatiquement.</li><li>Ne fermez pas la page avant l’envoi de vos réponses.</li></ul>"],
    ["5 · Espace enseignant", "<ul><li>L’accès se fait avec le mot de passe défini par le propriétaire du site.</li><li>Créez une évaluation, puis « Activer » pour l’ouvrir aux étudiants ; « Désactiver » pour revenir au parcours libre.</li><li>Les copies sont chiffrées : seul l’enseignant peut les lire.</li><li>La session se verrouille après un temps d’inactivité.</li></ul>"],
    ["6 · Aide", "<ul><li>Formations : onglet « Formations » (cours gratuits en cahiers, progression enregistrée sur votre appareil).</li><li>Un souci ? Utilisez « Contacter le président » ou « Contacter le créateur ».</li><li>Si l’affichage est étrange, actualisez la page hors test.</li></ul>"]
  ];

  function cahier(cid, i, m, n) {
    var id = cid + "-" + i, done = P[id] && P[id].ok;
    return '<article class="cv-cahier" data-i="' + i + '"><small>Cahier ' + (i + 1) + " / " + n + " · " + COURSES[cid].name + (done ? " · ✔ validé" : "") + "</small><h3>" + E(m.t) + "</h3><ul>" +
      m.obj.map(function (o) { return "<li>" + E(o) + "</li>"; }).join("") + "</ul>" + m.body +
      "<h4>Exercice</h4><p>" + E(m.ex) + '</p><button class="alt cv-b" data-sol type="button">Voir la correction</button><div class="cv-sol" hidden>' + K(m.sol) + "</div>" +
      "<h4>Mini-quiz</h4>" + m.q.map(function (q, k) {
        return '<div class="cv-q"><b>' + (k + 1) + ". " + E(q[0]) + "</b>" + q[1].map(function (o, j) { return '<label><input type="radio" name="' + id + "-" + k + '" value="' + j + '"> ' + E(o) + "</label>"; }).join("") + "</div>";
      }).join("") + '<div class="cv-res" aria-live="polite"></div><button class="cv-b" data-check="' + id + '" type="button">Corriger le quiz</button></article>';
  }
  function carousel(items, label) {
    return '<div class="cv-track" tabindex="0" aria-label="' + label + '">' + items.join("") + '</div><div class="cv-nav"><button class="alt" data-nav="-1" type="button" aria-label="Cahier précédent">◀</button><span class="cv-count">Cahier 1 / ' + items.length + '</span><button class="alt" data-nav="1" type="button" aria-label="Cahier suivant">▶</button></div>';
  }
  function progress() {
    var c = COURSES[cur], d = c.mods.filter(function (m, i) { return P[cur + "-" + i] && P[cur + "-" + i].ok; }).length, p = Math.round(d / c.mods.length * 100);
    var b = $("#cvan-learn-body .cv-prog b"), t = $("#cv-pct"); if (b) b.style.width = p + "%"; if (t) t.textContent = p + " % · " + d + "/" + c.mods.length + " cahiers validés";
  }
  function learnView() {
    var box = $("#cvan-learn-body"); if (!box) return;
    if (document.body.classList.contains("exam-live")) { box.innerHTML = '<div class="cv-wrap"><div class="card"><h2>Cours suspendus</h2><p>Une évaluation est en cours : les cours Python et Algorithmique sont momentanément indisponibles. Ils reviendront dès la fin de l’évaluation.</p></div></div>'; return; }
    var c = COURSES[cur];
    box.innerHTML = '<div class="cv-wrap"><h2>Formations</h2><p class="lead">Cours gratuits présentés en cahiers : faites défiler vers la droite pour tourner les pages. Votre progression est enregistrée sur cet appareil.</p><div class="cv-tabs">' +
      Object.keys(COURSES).map(function (k) { return '<button class="alt' + (k === cur ? " on" : "") + '" data-course="' + k + '" type="button">' + COURSES[k].name + "</button>"; }).join("") +
      '</div><div class="cv-prog"><b></b></div><p class="tag" id="cv-pct"></p><p>' + c.desc + "</p>" +
      carousel(c.mods.map(function (m, i) { return cahier(cur, i, m, c.mods.length); }), "Cahiers du cours " + c.name) + "</div>";
    progress(); wire(box);
    if (P.last && P.last.course === cur) { var tr = box.querySelector(".cv-track"), ch = tr.children[P.last.idx]; if (ch) tr.scrollLeft = ch.offsetLeft - (tr.clientWidth - ch.clientWidth) / 2; }
  }
  function guideView() {
    var box = $("#cvan-guide-body"); if (!box) return;
    box.innerHTML = '<div class="cv-wrap"><h2>Guide d’utilisation</h2><p class="lead">Comment utiliser CVAN.ONLINE, page après page. Faites défiler vers la droite.</p>' +
      carousel(GUIDE.map(function (g, i) { return '<article class="cv-cahier" data-i="' + i + '"><small>Page ' + (i + 1) + " / " + GUIDE.length + "</small><h3>" + E(g[0]) + "</h3>" + g[1] + "</article>"; }), "Pages du guide") + "</div>";
    wire(box);
  }
  function wire(box) {
    var tr = box.querySelector(".cv-track"), cnt = box.querySelector(".cv-count"), timer = null;
    function idx() { var w = tr.children[0] ? tr.children[0].offsetWidth + 26 : 1; return Math.max(0, Math.min(tr.children.length - 1, Math.round(tr.scrollLeft / w))); }
    tr.addEventListener("scroll", function () { var i = idx(); if (cnt) cnt.textContent = "Cahier " + (i + 1) + " / " + tr.children.length; clearTimeout(timer);
      if (box.id === "cvan-learn-body") timer = setTimeout(function () { P.last = { course: cur, idx: i }; save(); }, 400); });
    box.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.nav) { tr.scrollBy({ left: (+b.dataset.nav) * (tr.children[0].offsetWidth + 26), behavior: "smooth" }); }
      else if (b.dataset.course) { cur = b.dataset.course; learnView(); }
      else if (b.hasAttribute("data-sol")) { var s = b.nextElementSibling; s.hidden = !s.hidden; b.textContent = s.hidden ? "Voir la correction" : "Masquer la correction"; }
      else if (b.dataset.check) {
        var id = b.dataset.check, parts = id.split("-"), m = COURSES[parts[0]].mods[+parts[1]], art = b.closest(".cv-cahier"), ok = 0, out = "";
        for (var k = 0; k < m.q.length; k++) {
          var r = art.querySelector('input[name="' + id + "-" + k + '"]:checked');
          if (!r) { art.querySelector(".cv-res").innerHTML = '<p class="cv-ko">Répondez à toutes les questions.</p>'; return; }
          var good = +r.value === m.q[k][2]; ok += good ? 1 : 0;
          out += '<p class="' + (good ? "cv-ok" : "cv-ko") + '">' + (k + 1) + ". " + (good ? "Correct" : "Incorrect") + " : " + E(m.q[k][3]) + "</p>";
        }
        var sc = Math.round(ok / m.q.length * 100), pass = sc === 100;
        art.querySelector(".cv-res").innerHTML = out + "<p><b>Score : " + sc + " %</b> " + (pass ? "· cahier validé ✔" : "· relisez la leçon puis réessayez") + "</p>";
        if (pass || !(P[id] && P[id].ok)) P[id] = { ok: pass || !!(P[id] && P[id].ok), score: Math.max(sc, P[id] ? P[id].score || 0 : 0) };
        save(); progress();
      }
    };
  }
  var prev = window.showSiteView;
  window.showSiteView = function (v) {
    var L = $("#cvan-learn"), G = $("#cvan-guide"); if (L) L.hidden = v !== "learn"; if (G) G.hidden = v !== "guide";
    if (typeof prev === "function") prev(v);
    if (v === "learn") learnView(); else if (v === "guide") guideView();
  };
  window.cvanLearnRefresh = function () { var L = $("#cvan-learn"); if (L && !L.hidden) learnView(); };
})();
