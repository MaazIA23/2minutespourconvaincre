// Page « Soutenir » : on choisit d'abord quoi soutenir, puis le nombre (ou le montant), puis ses coordonnées.
// Les options (300 Voix, Pass Essentiel offerts, don libre) viennent de content/pages/soutenir.json ;
// "actif": false masque une option (et la fonction create-transaction la refuse). Les prix sont recalculés côté serveur.
const fcfa = (n) => Number(n).toLocaleString("fr-FR").replace(/ |\s/g, " ");

function render(data) {
  const { soutenir } = data;
  const actives = Object.entries(soutenir.options).filter(([, opt]) => opt.actif !== false);

  const config = { min: soutenir.montantMinimum, cta: soutenir.ctaLabel };
  actives.forEach(([cle, opt]) => {
    config[cle] = opt.prixUnitaire
      ? { prix: opt.prixUnitaire, unite: opt.unite, unites: opt.unites, phrase: opt.phrase, max: opt.max }
      : { phrase: opt.phrase };
  });

  const choix = ([cle, opt]) => `
        <label class="soutien-choix" data-option="${cle}">
          <input type="radio" name="soutien-type" value="${cle}">
          <span class="soutien-choix-titre">${opt.titre}</span>
          <span class="soutien-choix-texte">${opt.texte}</span>
          <span class="soutien-prix">${opt.prixUnitaire ? `${fcfa(opt.prixUnitaire)}&nbsp;FCFA ${opt.libellePrix}` : opt.libellePrix}</span>
        </label>`;

  const detail = ([cle, opt]) => opt.prixUnitaire
    ? `
        <div class="soutien-detail" data-detail="${cle}" hidden>
          <h2 class="soutien-etape">2. ${opt.question}</h2>
          <div class="soutien-quantites" role="group" aria-label="Nombre de ${opt.unites}">
            ${opt.quantites.map((q) => `<button type="button" class="soutien-q" data-q="${q}">${q} ${q > 1 ? opt.unites : opt.unite}</button>`).join("")}
            <label class="soutien-autre">ou <input type="number" min="1" max="${opt.max}" step="1" inputmode="numeric" placeholder="autre nombre" data-autre="${cle}"></label>
          </div>
        </div>`
    : `
        <div class="soutien-detail" data-detail="${cle}" hidden>
          <h2 class="soutien-etape">2. ${opt.question}</h2>
          <div class="soutien-libre"><input type="number" id="don-montant" min="${soutenir.montantMinimum}" step="500" inputmode="numeric" placeholder="Montant en FCFA (dès ${fcfa(soutenir.montantMinimum)})" aria-label="Montant en FCFA"></div>
        </div>`;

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
    <script type="application/json" id="soutien-config">${JSON.stringify(config).replace(/</g, "\\u003c")}</script>
    <form class="soutien-form" id="don-form" novalidate>
      <div class="soutien-bloc">
        <h2 class="soutien-etape">1. Que souhaitez-vous soutenir&nbsp;?</h2>
        <div class="soutien-choix-liste">${actives.map(choix).join("")}
        </div>
      </div>

      <div class="soutien-bloc" id="soutien-suite" hidden>
        ${actives.map(detail).join("")}
        <p class="soutien-resume" aria-live="polite"><span class="soutien-total"><span id="don-total">—</span>&nbsp;<small>FCFA</small></span><span class="soutien-phrase" id="don-phrase"></span></p>
      </div>

      <div class="soutien-bloc contact-form soutien-coordonnees" id="soutien-coordonnees" hidden>
        <h2 class="soutien-etape">3. Vos coordonnées</h2>
        <div class="form-row-pair">
          <div class="form-row"><label for="don-prenom">Prénom</label><input type="text" id="don-prenom" name="prenom" autocomplete="given-name" maxlength="60" required></div>
          <div class="form-row"><label for="don-nom">Nom</label><input type="text" id="don-nom" name="nom" autocomplete="family-name" maxlength="60" required></div>
        </div>
        <div class="form-row">
          <label for="don-email">Adresse e-mail <small>(pour votre reçu)</small></label>
          <input type="email" id="don-email" name="email" autocomplete="email" maxlength="120" required>
        </div>
        <div class="form-row">
          <label for="don-organisation">Entreprise ou organisation (facultatif)</label>
          <input type="text" id="don-organisation" name="organisation" autocomplete="organization" maxlength="80">
        </div>
        <button type="submit" class="btn btn-primary btn-lg btn-block" id="don-submit">${soutenir.ctaLabel}</button>
        <p class="soutien-securite">Paiement sécurisé par Mobile Money</p>
        <p class="form-note" id="don-note" role="status"></p>
      </div>
    </form>
    ${soutenir.dossier300 ? `<p class="soutien-paypal">${soutenir.dossier300.texte} <a href="${soutenir.dossier300.lien}" target="_blank" rel="noopener" download>${soutenir.dossier300.label}</a></p>` : ""}
    ${soutenir.paypal ? `<p class="soutien-paypal">${soutenir.paypal.texte} <a href="${soutenir.paypal.url}" target="_blank" rel="noopener">${soutenir.paypal.lien}</a>.</p>` : ""}
  </div>
</section>
`;
}

module.exports = { render };
