// Page « Laisser un témoignage » : formulaire Netlify (nom du formulaire : temoignage).
// Pas d'onglet dans le menu : la page est reliée depuis les témoignages (accueil, impact) et le pied de page.
// Les témoignages reçus se lisent dans l'onglet Forms de Netlify ; ils ne sont publiés qu'après validation.
function render(data) {
  const editions = (data.site.edition.historique || []).filter((e) => e.numero < data.site.edition.numero);
  const ordinal = (n) => (n === 1 ? "1re" : `${n}e`);
  const qualites = [
    "Candidat ou candidate",
    "Finaliste ou lauréat(e)",
    "Spectateur ou spectatrice",
    "Partenaire ou sponsor",
    "Membre du jury ou intervenant(e)",
    "Membre de l'équipe ou bénévole",
    "Autre",
  ];
  return `
<section class="page-hero">
  <div class="container">
    <p class="eyebrow">Témoignages</p>
    <h1>Laissez votre témoignage</h1>
    <p class="page-hero-lead">Vous avez participé au concours, assisté à une finale ou soutenu l'aventure ? Partagez votre expérience. Votre témoignage est publié après validation. Votre adresse e-mail n'est jamais publiée.</p>
  </div>
</section>

<section class="section" id="formulaire-temoignage">
  <div class="container">
    <form class="contact-form reveal" id="temoignage-form" data-netlify="true" name="temoignage" netlify-honeypot="societe" novalidate>
      <input type="hidden" name="form-name" value="temoignage">
      <p class="form-row" style="position:absolute; left:-9999px;" aria-hidden="true">
        <label for="tem-societe">Ne pas remplir</label>
        <input type="text" id="tem-societe" name="societe" tabindex="-1" autocomplete="off">
      </p>
      <div class="form-row-pair">
        <div class="form-row">
          <label for="tem-nom">Nom et prénoms *</label>
          <input type="text" id="tem-nom" name="nom" autocomplete="name" required>
        </div>
        <div class="form-row">
          <label for="tem-email">E-mail (non publié) *</label>
          <input type="email" id="tem-email" name="email" autocomplete="email" required>
        </div>
      </div>
      <div class="form-row-pair">
        <div class="form-row">
          <label for="tem-qualite">Vous êtes *</label>
          <select id="tem-qualite" name="qualite" required>
            <option value="" disabled selected>Sélectionnez une option</option>
            ${qualites.map((q) => `<option>${q}</option>`).join("\n            ")}
          </select>
        </div>
        <div class="form-row">
          <label for="tem-edition">Édition (facultatif)</label>
          <select id="tem-edition" name="edition">
            <option value="">Sélectionnez une édition</option>
            ${editions.map((e) => `<option>${ordinal(e.numero)} édition (${e.annee})</option>`).join("\n            ")}
          </select>
        </div>
      </div>
      <div class="form-row">
        <label for="tem-fonction">Fonction ou structure (facultatif)</label>
        <input type="text" id="tem-fonction" name="fonction" placeholder="Ex. : étudiante en droit, chargé de communication…">
      </div>
      <div class="form-row">
        <label for="tem-titre">Titre de votre témoignage (facultatif)</label>
        <input type="text" id="tem-titre" name="titre" maxlength="120">
      </div>
      <div class="form-row">
        <label for="tem-message">Votre témoignage *</label>
        <textarea id="tem-message" name="temoignage" rows="7" minlength="30" maxlength="2000" required placeholder="Ce que le concours vous a apporté, un moment marquant, ce que vous en retenez…"></textarea>
      </div>
      <label class="form-case"><input type="checkbox" name="consentement" value="oui" required> <span>J'accepte que mon témoignage soit publié sur le site et les réseaux de Deux Minutes Pour Convaincre, avec mon nom et ma fonction, après validation par l'équipe.</span></label>
      <button type="submit" class="btn btn-primary btn-lg btn-block">Envoyer mon témoignage</button>
      <p class="form-note" id="temoignage-note" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>
`;
}

module.exports = { render };
