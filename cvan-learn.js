/* CVAN — Cinq formations et le Guide, présentés en cahiers qui défilent. */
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
    ] },
    web: { name: "Création web", desc: "Construire une page accessible avec HTML sémantique, CSS et mise en page adaptée au téléphone.", mods: [
      { t: "La structure d’une page HTML", obj: ["Utiliser les balises de base", "Organiser titres et paragraphes", "Créer un lien accessible"],
        body: "<p>HTML décrit le sens et l’ordre du contenu. Une page commence par le type de document, puis <code>html</code>, <code>head</code> et <code>body</code>. Choisissez les balises pour leur sens : un seul titre principal, des sections titrées et des liens dont le texte annonce la destination.</p>" + K("<!doctype html>\n<html lang=\"fr\">\n  <head><meta charset=\"utf-8\"><title>Mon cours</title></head>\n  <body>\n    <main>\n      <h1>Mon premier site</h1>\n      <p>Bienvenue dans mon cours.</p>\n      <a href=\"/cours\">Voir les cours</a>\n    </main>\n  </body>\n</html>"),
        ex: "Écrivez la structure d’une page avec un titre « Mon campus » et un paragraphe de présentation.", sol: "<!doctype html>\n<html lang=\"fr\">\n  <head><meta charset=\"utf-8\"><title>Mon campus</title></head>\n  <body><main><h1>Mon campus</h1><p>Bienvenue sur mon campus.</p></main></body>\n</html>",
        q: [["Quel élément contient le contenu visible de la page ?", ["head", "body", "title"], 1, "Le contenu visible se trouve dans body."], ["Quel titre doit généralement présenter le sujet principal ?", ["h1", "small", "footer"], 0, "h1 annonce le titre principal de la page."]] },
      { t: "CSS et mise en page", obj: ["Associer une feuille de style", "Cibler une classe", "Comprendre le modèle de boîte"],
        body: "<p>CSS règle l’apparence sans changer le sens du document. Un sélecteur de classe commence par un point. La boîte d’un élément comprend le contenu, le remplissage intérieur (<code>padding</code>), la bordure et la marge extérieure (<code>margin</code>). <code>box-sizing: border-box</code> rend les tailles plus faciles à prévoir.</p>" + K(".carte {\n  max-width: 32rem;\n  padding: 1.25rem;\n  border: 1px solid #ddd;\n  border-radius: 12px;\n}\n\n@media (max-width: 600px) {\n  .carte { padding: 1rem; }\n}"),
        ex: "Proposez une règle .carte avec 16 px de remplissage, un fond blanc et des coins arrondis de 12 px.", sol: ".carte {\n  padding: 16px;\n  background: white;\n  border-radius: 12px;\n}",
        q: [["Quel caractère commence un sélecteur de classe ?", ["#", ".", "@"], 1, "Le point cible une classe, par exemple .carte."], ["Quelle propriété ajoute l’espace à l’intérieur de la bordure ?", ["margin", "padding", "gap"], 1, "padding règle le remplissage intérieur."]] },
      { t: "Formulaires accessibles", obj: ["Relier un label à un champ", "Choisir le bon type de saisie", "Donner un retour compréhensible"],
        body: "<p>Un formulaire clair nomme chaque champ, indique les champs obligatoires et décrit les erreurs en texte. La valeur de <code>for</code> sur <code>label</code> doit correspondre à l’identifiant du champ. Ne comptez pas uniquement sur la couleur pour signaler un problème.</p>" + K("<label for=\"email\">Adresse e-mail</label>\n<input id=\"email\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\n<p id=\"aide-email\">Exemple : awa@campus.ci</p>"),
        ex: "Créez un champ obligatoire pour le nom de famille, avec son label associé.", sol: "<label for=\"nom\">Nom de famille</label>\n<input id=\"nom\" name=\"nom\" autocomplete=\"family-name\" required>",
        q: [["Comment le navigateur associe-t-il ce label au champ ?", ["Avec for et id", "Avec la couleur", "Avec le nom du fichier"], 0, "La valeur de for doit correspondre à l’id du champ."], ["Pourquoi écrire un message d’erreur en texte ?", ["Pour le rendre compréhensible sans la couleur", "Pour décorer la page", "Pour remplacer le label"], 0, "Le texte reste compréhensible avec différents affichages et aides techniques."]] }
    ] },
    data: { name: "Analyse de données", desc: "Lire un tableau, résumer des valeurs et choisir un graphique sans tirer de conclusion abusive.", mods: [
      { t: "Lire un tableau de données", obj: ["Repérer les lignes et les colonnes", "Distinguer nombre et catégorie", "Vérifier les valeurs manquantes"],
        body: "<p>Dans un tableau, une ligne décrit souvent une observation et une colonne une variable. Une variable peut être numérique (âge, durée) ou catégorielle (filière, commune). Avant de calculer, vérifiez les unités, les doublons et les cellules vides : ils changent l’interprétation.</p>" + K("Étudiant | Filière | Heures\nAwa      | Info    | 4\nYao      | Droit   | 2\nMina     | Info    | 5"),
        ex: "Dans le tableau ci-dessus, comptez le nombre d’étudiants et indiquez la variable catégorielle.", sol: "Il y a 3 étudiants. La filière est une variable catégorielle.",
        q: [["Que représente le plus souvent une ligne ?", ["Une observation", "Une unité de mesure", "Un titre"], 0, "Chaque ligne décrit ici un étudiant."], ["La filière est une variable…", ["Numérique", "Catégorielle", "Toujours manquante"], 1, "Les valeurs Info et Droit sont des catégories."]] },
      { t: "Moyenne et médiane", obj: ["Calculer une moyenne", "Trier des valeurs", "Choisir un résumé résistant aux valeurs extrêmes"],
        body: "<p>La moyenne additionne les valeurs puis divise par leur nombre. La médiane est la valeur du milieu après tri (ou la moyenne des deux valeurs centrales si l’effectif est pair). Une valeur très grande ou très petite déplace davantage la moyenne que la médiane.</p>" + K("Notes : 8, 10, 12\nMoyenne = (8 + 10 + 12) / 3 = 10\nMédiane = 10\n\nAvec 8, 10, 12, 50 :\nMédiane = (10 + 12) / 2 = 11"),
        ex: "Pour les valeurs 4, 6 et 14, calculez la moyenne et la médiane.", sol: "Moyenne : (4 + 6 + 14) / 3 = 8. Médiane : 6, car c’est la valeur centrale après tri.",
        q: [["Quelle statistique est moins sensible à une valeur extrême ?", ["La médiane", "La moyenne", "Le total"], 0, "La position centrale de la médiane résiste mieux aux valeurs isolées."], ["Médiane de 2, 5, 9 ?", ["2", "5", "9"], 1, "Les valeurs sont déjà triées : la valeur centrale est 5."]] },
      { t: "Graphiques et interprétation", obj: ["Choisir un graphique adapté", "Lire les axes et les unités", "Distinguer association et causalité"],
        body: "<p>Un diagramme en barres compare des catégories ; une courbe montre une évolution ordonnée dans le temps. Lisez le titre, les axes, les unités et l’échelle. Deux variables qui évoluent ensemble sont associées, mais cela ne prouve pas que l’une cause l’autre.</p>" + K("Question : quelle filière a le plus d’inscrits ?\n→ Diagramme en barres\n\nQuestion : comment évolue l’effectif chaque mois ?\n→ Courbe temporelle"),
        ex: "Les ventes et la température augmentent ensemble. Écrivez une phrase prudente qui décrit ce résultat.", sol: "Exemple : « Les ventes observées augmentent en même temps que la température dans ces données. Cette association ne suffit pas à prouver que la température cause les ventes. »",
        q: [["Quel graphique convient pour comparer des filières ?", ["Diagramme en barres", "Carte météo", "Courbe sans axe"], 0, "Les barres facilitent la comparaison entre catégories."], ["Une association prouve-t-elle à elle seule une causalité ?", ["Oui", "Non"], 1, "Il faut d’autres éléments pour étayer une relation de cause à effet."]] }
    ] },
    rebus: { name: "Rébus & logique verbale", desc: "Jouer avec les sons, les syllabes et les indices pour exercer le raisonnement verbal.", mods: [
      { t: "Assembler des sons", obj: ["Lire les images à voix haute", "Assembler les sons dans l’ordre", "Vérifier que le mot obtenu existe"],
        body: "<p>Dans un rébus phonétique, chaque image ou mot donne un son. On les prononce dans l’ordre, puis on cherche un mot qui correspond au son obtenu.</p><div class=\"cv-riddle-board\" role=\"group\" aria-label=\"Rébus : chat plus peau donne un mot\"><span class=\"cv-rebus-tile\">chat</span><span class=\"cv-rebus-join\" aria-hidden=\"true\">+</span><span class=\"cv-rebus-tile\">peau</span><span class=\"cv-rebus-join\" aria-hidden=\"true\">→</span><span class=\"cv-rebus-answer\">?</span></div><p>Indice : c’est un vêtement que l’on porte sur la tête.</p>",
        ex: "Décodez le rébus « pie + rate ». Écrivez le mot obtenu.", sol: "pie + rate se prononce comme « pirate ».",
        q: [["Que donne le rébus chat + peau ?", ["Chapeau", "Chapeau bas", "Château"], 0, "Les sons de chat et peau assemblés donnent chapeau."], ["Un rébus phonétique joue surtout avec…", ["Les sons", "Les couleurs", "Les horaires"], 0, "On assemble les sons suggérés par les éléments du rébus."]] },
      { t: "Syllabes et contexte", obj: ["Repérer les sons proches", "Utiliser un indice de sens", "Écarter les assemblages qui ne forment pas un mot"],
        body: "<p>Le contexte aide à choisir entre plusieurs sons proches. Un bon décodage combine la prononciation et un indice de sens. Essayez plusieurs lectures, puis gardez celle qui forme un mot courant et répond à l’indice.</p>" + K("car + table → cartable\npie + rate → pirate\nchat + peau → chapeau"),
        ex: "Décodez « car + table » : quel objet scolaire obtient-on ?", sol: "car + table donne « cartable », le sac utilisé pour transporter des affaires de classe.",
        q: [["Quel indice est le plus utile pour vérifier une solution ?", ["Le sens de la phrase-indice", "Le nombre de lettres uniquement", "La couleur de l’écran"], 0, "L’indice confirme si le mot assemblé répond bien au défi."], ["Quel mot correspond à car + table ?", ["Cartable", "Caramel", "Tableau"], 0, "Les sons de car et table forment cartable."]] },
      { t: "Construire un petit défi", obj: ["Choisir un mot connu", "Découper ses sons", "Rédiger un indice sans donner la réponse"],
        body: "<p>Pour créer un rébus, partez d’un mot simple, découpez-le en sons que l’on peut représenter, puis donnez un indice sur le sens du mot entier. Un autre lecteur doit pouvoir expliquer chaque morceau.</p>" + K("Mot cible : pirate\nMorceaux : pie + rate\nIndice : navigateur qui cherche un trésor\nSolution : pirate"),
        ex: "Inventez un rébus à deux morceaux pour faire deviner « cartable », puis écrivez un indice de sens.", sol: "Exemple : car + table. Indice : sac qui accompagne souvent un élève à l’école.",
        q: [["Par quoi commencer pour construire un rébus clair ?", ["Choisir le mot cible", "Effacer l’indice", "Mélanger les sons au hasard"], 0, "Le mot cible permet ensuite de trouver des morceaux compréhensibles."], ["Que doit faire l’indice ?", ["Aider à reconnaître le sens du mot entier", "Donner un nouveau mot sans lien", "Remplacer toutes les syllabes"], 0, "L’indice confirme la solution sans expliquer chaque morceau à sa place."]] }
    ] }
  };

  var GUIDE = [
    ["Bienvenue sur CVAN.ONLINE", "<p>CVAN.ONLINE est une plateforme d’évaluation en ligne pour étudiants de Licence et de Master. Le parcours comporte <b>trois étapes</b> : logique déductive, raisonnement quantitatif et psychologie appliquée. À la fin, une attestation de réussite peut être imprimée.</p><p>Faites défiler vers la droite pour tourner les pages de ce guide.</p>"],
    ["1 · Commencer", "<ul><li>Ouvrez l’onglet <b>Évaluation</b> (ou le bouton « Commencer »).</li><li>Renseignez nom, prénom, e-mail, niveau (L1 à M2) et filière.</li><li>Validez : la première étape démarre.</li></ul><p>Utilisez un navigateur récent (Chrome, Edge, Firefox, Safari) et gardez la page ouverte.</p>"],
    ["2 · Passer une étape", "<ul><li>Chaque étape propose <b>6 questions</b> avec un temps limité.</li><li><b>4 bonnes réponses</b> valident l’étape et débloquent la suivante.</li><li>Ne rechargez pas la page pendant un test : il serait interrompu.</li><li>Le bouton « Voix » active ou coupe la lecture vocale.</li></ul>"],
    ["3 · Résultats et attestation", "<ul><li>Après chaque étape, vos résultats s’affichent.</li><li>En cas d’échec, de nouvelles questions vous sont proposées : une question déjà vue n’est jamais reposée.</li><li>Quand les trois étapes sont validées, l’attestation est disponible et peut être imprimée.</li></ul>"],
    ["4 · Quand l’enseignant active une évaluation", "<p>Le parcours libre est alors <b>remplacé</b> par l’évaluation par exercices : les textes et tests de logique et de psychologie s’arrêtent, et toutes les formations sont suspendues.</p><ul><li>Répondez à chaque question ; les QCM sont corrigés automatiquement.</li><li>Ne fermez pas la page avant l’envoi de vos réponses.</li></ul>"],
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
    if (document.body.classList.contains("exam-live")) { box.innerHTML = '<div class="cv-wrap"><div class="card"><h2>Cours suspendus</h2><p>Une évaluation est en cours : les formations sont momentanément indisponibles. Elles reviendront dès la fin de l’évaluation.</p></div></div>'; return; }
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
