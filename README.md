# Enquête SI - formulaire, collecte et page des résultats

- `docs/index.html` : questionnaire nominatif (nom, adresse électronique, 50 questions).
- `docs/resultats.html` : page des résultats, ouverte par un code d'accès, avec exports Excel, CSV, JSON et PDF.

## Principe

Le site (dossier `docs/`) n'est fait que de pages statiques. Il se dépose sur n'importe quel hébergeur : GitHub Pages, Netlify, Vercel, serveur du ministère.

Une page statique ne peut pas enregistrer de données. Les réponses sont donc envoyées à un **point de collecte**, dont l'adresse se règle dans `docs/config.js` (`endpoint`). Deux points de collecte sont fournis :

| Hébergement du site | Point de collecte | Où sont les données |
| --- | --- | --- |
| Statique : GitHub Pages, Netlify, Vercel | `backend/google-apps-script.gs` | Un classeur Google Sheets (téléchargeable en .xlsx et .csv) |
| Serveur Node : serveur du ministère, VPS, Render | `serveur.js` | Dossier `data/` : `reponses.json`, `reponses.xlsx`, `reponses.csv` |

Tant que `endpoint` est vide, le site est en mode test : rien n'est enregistré, la réponse est téléchargée en fichier.

## Hébergement statique (GitHub Pages, Netlify, Vercel)

### 1. Créer le point de collecte Google

1. Créer un classeur Google Sheets vide, avec le compte qui détiendra les données.
2. Menu Extensions, Apps Script. Remplacer le contenu par celui de `backend/google-apps-script.gs`, puis enregistrer.
3. Paramètres du projet (roue dentée), Propriétés du script : ajouter la propriété `CODE_ACCES` avec le code d'accès aux résultats.
4. Déployer, Nouveau déploiement, type « Application web ». Exécuter en tant que : « Moi ». Qui a accès : « Tout le monde ». Autoriser le script quand Google le demande.
5. Copier l'adresse de l'application web (elle se termine par `/exec`). L'ouvrir dans un navigateur doit afficher `{"ok":true,"service":"enquete-si"}`.

Après toute modification du script : Déployer, Gérer les déploiements, modifier, « Nouvelle version ». Sinon l'ancienne version reste en service.

### 2. Brancher le site

Dans `docs/config.js` :

```js
endpoint: "https://script.google.com/macros/s/XXXXXXXX/exec"
```

### 3. Publier le site

Pousser le dépôt sur GitHub :

```bash
git init
git add .
git commit -m "Enquête SI"
git branch -M main
git remote add origin https://github.com/<organisation>/<depot>.git
git push -u origin main
```

- **GitHub Pages :** Settings, Pages, Source « Deploy from a branch », branche `main`, dossier **`/docs`**.
- **Netlify :** importer le dépôt. `netlify.toml` indique déjà le dossier `docs`.
- **Vercel :** importer le dépôt. `vercel.json` indique déjà le dossier `docs`.

Adresses : `https://<site>/` pour le formulaire, `https://<site>/resultats.html` pour les résultats.

## Hébergement Node (serveur.js)

```bash
cp .env.example .env      # renseigner CODE_ACCES
node serveur.js           # Node 18 ou plus, aucune dépendance
```

Dans `docs/config.js` : `endpoint: "api"`. Le serveur sert les pages et crée la base dans `data/`. Il doit être placé derrière un proxy HTTPS et disposer d'un disque persistant.

## Sécurité

- **Seul `docs/` est publié.** `serveur.js`, `.env`, `data/` et `backend/` restent hors du site. Ne jamais publier la racine du dépôt.
- **`.gitignore` exclut `.env` et `data/`.** Si ces fichiers ont déjà été poussés sur GitHub, ils restent dans l'historique : changer le code d'accès et supprimer les données du dépôt.
- **Le code d'accès n'est écrit dans aucune page.** Il est vérifié par le point de collecte. Avec Google Apps Script, 10 codes erronés bloquent l'accès aux résultats pendant 15 minutes, pour tout le monde. Avec `serveur.js`, 5 essais par adresse.
- **Un seul code partagé.** Toute personne qui le connaît lit toutes les réponses nominatives. Choisir un code long.
- **Formulaire ouvert.** L'identité saisie n'est pas vérifiée et les réponses multiples sont signalées, pas bloquées.
- **Données nominatives.** Avec Google Apps Script, elles sont stockées chez Google, sur le compte propriétaire du classeur. À valider avec la structure juridique du ministère.

## Personnalisation

| Fichier | Contenu |
| --- | --- |
| `docs/config.js` | Nom du ministère, logo, date limite, point de collecte |
| `docs/theme.css` | Couleurs (relevées sur le logo officiel) et police |
| `docs/questions.js` | Questions et options |
| `docs/assets/` | Logo |

## Remise à zéro

- Google Sheets : supprimer les lignes de la feuille `Reponses` à partir de la ligne 2.
- `serveur.js` : arrêter le serveur, vider `data/`, relancer.
