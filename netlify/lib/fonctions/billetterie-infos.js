// Ce que la page billetterie affiche : période en cours, prix (seulement quand la vente est ouverte) et places restantes.
const B = require("../billetterie");

exports.handler = async function (event) {
  const p = B.periode();
  const t = B.tarifs();
  const ouverte = ["candidats", "prevente", "vente"].includes(p) && !!t;
  let restantes = {};
  try { restantes = B.placesRestantes(await B.lireIndex(B.magasin(event))); } catch (err) { console.error("Billetterie infos :", err.message); }
  const categories = {};
  // Seuls les passes en vente pendant la période sont renvoyés (avant l'ouverture : tous, sans prix).
  const enVente = ouverte ? B.categoriesDisponibles(p) : B.CATEGORIES;
  enVente.forEach((c) => {
    categories[c] = { nom: B.config.categories[c].nom, restantes: restantes[c] == null ? null : restantes[c] };
    if (ouverte) categories[c].prix = B.prixPeriode(t, c, p);
    if (ouverte && p === "prevente" && t[c].vente !== t[c].prevente) categories[c].prixPlein = t[c].vente;
  });
  return B.reponse(200, {
    periode: p, ouverte, test: !!B.modeTest(), categories, maxParCommande: B.config.maxParCommande,
    textes: { ouverture: B.config.ouvertureTexte, finPrevente: B.config.finPreventeTexte, fermeture: B.config.fermetureTexte, candidatsOuverture: B.config.candidats.ouvertureTexte, candidatsFermeture: B.config.candidats.fermetureTexte },
    avantCandidats: new Date() < new Date(B.config.candidats.ouverture) && !B.modeTest(),
  });
};
