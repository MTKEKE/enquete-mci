/* Paramètres de déploiement. Seul fichier à modifier avant la mise en ligne. */
window.CONFIG = {
  // Nom du ministère (texte de remplacement du logo, ou affiché si aucun logo).
  ministere: "Ministère du Commerce Intérieur",
  titre: "Enquête sur les outils et applications numériques",
  // Logo officiel, dans le dossier assets/. Laisser vide pour ne rien afficher.
  logo: "assets/logo-MCI.png",
  // Date limite affichée dans le message d'introduction. Laisser vide pour ne rien afficher.
  dateLimite: "jeudi 10 décembre 2026",
  // Point de collecte : là où les réponses sont enregistrées.
  //  - Hébergement statique (GitHub Pages, Netlify, Vercel) : coller ici l'adresse de
  //    l'application web Google Apps Script, de la forme
  //    "https://script.google.com/macros/s/XXXXXXXX/exec" (voir README.md).
  //  - Hébergement Node avec serveur.js : mettre "api".
  //  - Vide : mode test, la réponse est téléchargée en fichier au lieu d'être envoyée.
  endpoint: "https://script.google.com/macros/s/AKfycbwPuK9p9cqOX0Arbfbgp2w0ctojBY4TbSyyRrHZ5PcOxghhUhnJtayUZkDXUp5Up1NZVQ/exec"
};
