/**
 * Point de collecte de l'enquête SI, pour un site hébergé en statique
 * (GitHub Pages, Netlify, Vercel ou autre).
 *
 * Les réponses sont enregistrées dans la feuille « Reponses » du classeur Google Sheets
 * auquel ce script est lié. La page des résultats les relit avec le code d'accès.
 *
 * Installation : voir README.md, section « Hébergement statique ».
 * Propriété de script obligatoire : CODE_ACCES (Paramètres du projet, Propriétés du script).
 */

var FEUILLE = 'Reponses';
var FUSEAU = 'Africa/Porto-Novo';
var MAX_ECHECS = 10;          // essais de code erronés tolérés avant blocage
var DUREE_BLOCAGE = 900;      // en secondes (15 minutes)
var MAX_COLONNES = 150;       // garde-fou contre les envois malveillants
var MAX_TEXTE = 2000;         // longueur maximale d'une valeur

function doPost(e) {
  var sortie;
  try {
    sortie = traiter(JSON.parse(e.postData.contents));
  } catch (err) {
    sortie = { ok: false, erreur: 'serveur' };
  }
  return ContentService.createTextOutput(JSON.stringify(sortie))
    .setMimeType(ContentService.MimeType.JSON);
}

// Ouvrir l'adresse de l'application web dans un navigateur permet de vérifier le déploiement.
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: 'enquete-si' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function traiter(d) {
  if (!d || typeof d !== 'object') return { ok: false, erreur: 'format' };
  if (d.action === 'resultats') return lireResultats(d.code);
  return enregistrer(d);
}

/* ---------- Lecture des résultats (code d'accès obligatoire) ---------- */
function lireResultats(codeSaisi) {
  var cache = CacheService.getScriptCache();
  var echecs = Number(cache.get('echecs') || 0);
  if (echecs >= MAX_ECHECS) return { ok: false, erreur: 'blocage' };

  var code = PropertiesService.getScriptProperties().getProperty('CODE_ACCES');
  if (!code || typeof codeSaisi !== 'string' || codeSaisi !== code) {
    cache.put('echecs', String(echecs + 1), DUREE_BLOCAGE);
    return { ok: false };
  }
  cache.remove('echecs');

  var feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FEUILLE);
  if (!feuille || feuille.getLastRow() < 2) return { ok: true, reponses: [] };
  var valeurs = feuille.getDataRange().getDisplayValues();
  var entetes = valeurs[0];
  var reponses = [];
  for (var i = 1; i < valeurs.length; i++) {
    var ligne = {};
    for (var j = 0; j < entetes.length; j++) {
      if (entetes[j] && valeurs[i][j] !== '') ligne[entetes[j]] = valeurs[i][j];
    }
    reponses.push(ligne);
  }
  return { ok: true, reponses: reponses };
}

/* ---------- Enregistrement d'une réponse ---------- */
function enregistrer(d) {
  var nom = String(d.nom || '').trim();
  var email = String(d.email || '').trim();
  if (!nom || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, erreur: 'identite' };

  // Ne garde que des clés simples (q1, q11_gesrh, nom, email...) et des valeurs bornées.
  var propre = {};
  Object.keys(d).forEach(function (k) {
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(k) || k === 'action' || k === 'code' || k === 'date') return;
    propre[k] = String(d[k] === null || d[k] === undefined ? '' : d[k]).slice(0, MAX_TEXTE);
  });
  propre.date = Utilities.formatDate(new Date(), FUSEAU, 'yyyy-MM-dd');

  var verrou = LockService.getScriptLock();
  verrou.waitLock(20000);
  try {
    var classeur = SpreadsheetApp.getActiveSpreadsheet();
    var feuille = classeur.getSheetByName(FEUILLE) || classeur.insertSheet(FEUILLE);
    var nbCol = feuille.getLastColumn();
    var entetes = nbCol ? feuille.getRange(1, 1, 1, nbCol).getValues()[0].map(String) : [];
    if (!entetes.length) entetes = ['date', 'nom', 'email'];
    Object.keys(propre).forEach(function (k) {
      if (entetes.indexOf(k) === -1 && entetes.length < MAX_COLONNES) entetes.push(k);
    });
    feuille.getRange(1, 1, 1, entetes.length).setNumberFormat('@').setValues([entetes]);

    var ligne = entetes.map(function (h) {
      var v = propre[h] === undefined ? '' : propre[h];
      // Une valeur commençant par = + - @ serait lue comme une formule : on force le texte.
      return /^[=+\-@]/.test(v) ? "'" + v : v;
    });
    feuille.getRange(feuille.getLastRow() + 1, 1, 1, entetes.length).setNumberFormat('@').setValues([ligne]);
  } finally {
    verrou.releaseLock();
  }
  return { ok: true };
}
