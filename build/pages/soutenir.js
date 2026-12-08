// Page « Soutenir » : trois façons de soutenir (300 Voix, Pass Essentiel offerts, don libre), montant calculé en direct.
// Les prix viennent de content/pages/soutenir.json ; la fonction create-transaction les recalcule côté serveur.
const fcfa = (n) => Number(n).toLocaleString("fr-FR").replace(/ |\s/g, " ");

function render(data) {
  const { soutenir } = data;
  const o = soutenir.options;
  const choixQuantite = (cle, opt) => `
        <div class="soutien-quantites" role="group" aria-label="Nombre de ${opt.unites}">
          ${opt.quantites.map((q, i) => `<button type="button" class="soutien-q${cle === "voix" && q === 5 ? " is-active" : ""}" data-q="${q}">${q} ${q > 1 ? opt.unites : opt.unite}</button>`).join("")}
          <label class="soutien-autre">Autre nombre <input type="number" min="1" max="${opt.max}" step="1" inputmode="numeric" data-autre="${cle}"></label>
        </div>`;
  const carte = (cle, opt, contenu, coche) => `
      <label class="soutien-option${coche ? " is-active" : ""}" data-option="${cle}">
        <input type="radio" name="soutien-type" value="${cle}"${coche ? " checked" : ""}>
        <span class="soutien-option-titre">${opt.titre}</span>
        <span class="soutien-option-texte">${opt.texte}</span>
        ${contenu}
      </label>`;

  return `
<section class="page-hero">
  <div class="container">
    <p class="eyebrow">Soutenir</p>
    <h1>${soutenir.titre}</h1>
    <p class="page-hero-lead">${soutenir.sousTitre}</p>
  </div>
</section>

<section class="section" id="don">
  <div class="container">
    <script type="application/json" id="soutien-config">${JSON.stringify({ min: soutenir.montantMinimum, cta: soutenir.ctaLabel, voix: { prix: o.voix.prixUnitaire, unite: o.voix.unite, unites: o.voix.unites, phrase: o.voix.phrase, max: o.voix.max }, pass: { prix: o.pass.prixUnitaire, unite: o.pass.unite, unites: o.pass.unites, phrase: o.pass.phrase, max: o.pass.max }, libre: { phrase: o.libre.phrase } }).replace(/</g, "\\u003c")}</script>
    <form class="soutien-form reveal" id="don-form" novalidate>
      <h2 class="soutien-etape">1. Comment souhaitez-vous soutenir&nbsp;?</h2>
      <div class="soutien-options">
        ${carte("voix", o.voix, `<span class="soutien-prix">${fcfa(o.voix.prixUnitaire)}&nbsp;FCFA ${o.voix.libellePrix}</span>${choixQuantite("voix", o.voix)}`, true)}
        ${carte("pass", o.pass, `<span class="soutien-prix">${fcfa(o.pass.prixUnitaire)}&nbsp;FCFA ${o.pass.libellePrix}</span>${choixQuantite("pass", o.pass)}`, false)}
        ${carte("libre", o.libre, `<span class="soutien-libre"><input type="number" id="don-montant" min="${soutenir.montantMinimum}" step="500" inputmode="numeric" placeholder="Montant en FCFA (dès ${fcfa(soutenir.montantMinimum)})"></span>`, false)}
      </div>

      <div class="soutien-bas">
        <div class="contact-form soutien-coordonnees">
          <h2 class="soutien-etape">2. Vos coordonnées</h2>
          <div class="form-row-pair">
            <div class="form-row"><label for="don-prenom">Prénom</label><input type="text" id="don-prenom" name="prenom" autocomplete="given-name" maxlength="60" required></div>
            <div class="form-row"><label for="don-nom">Nom</label><input type="text" id="don-nom" name="nom" autocomplete="family-name" maxlength="60" required></div>
          </div>
          <div class="form-row">
            <label for="don-email">Adresse e-mail</label>
            <input type="email" id="don-email" name="email" autocomplete="email" maxlength="120" required>
            <small class="form-hint">Pour vous adresser votre reçu et nos remerciements.</small>
          </div>
          <div class="form-row">
            <label for="don-organisation">Entreprise ou organisation (facultatif)</label>
            <input type="text" id="don-organisation" name="organisation" autocomplete="organization" maxlength="80">
          </div>
        </div>
        <div class="soutien-recap" aria-live="polite">
          <p class="soutien-recap-label">Votre soutien</p>
          <p class="soutien-total"><span id="don-total">—</span> <small>FCFA</small></p>
          <p class="soutien-phrase" id="don-phrase"></p>
          <button type="submit" class="btn btn-primary btn-lg btn-block" id="don-submit">${soutenir.ctaLabel}</button>
          <p class="soutien-securite">Paiement sécurisé par Mobile Money ou carte</p>
          <p class="form-note" id="don-note" role="status"></p>
        </div>
      </div>
    </form>
  </div>
</section>
`;
}

module.exports = { render };
