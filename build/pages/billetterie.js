// Pages de la billetterie (toutes en noindex, hors plan du site) : vente, confirmation, billet, espace billetterie et contrôle.
// Les prix ne sont jamais écrits dans le HTML : la page les reçoit de la fonction billetterie-infos quand la vente est ouverte.

const coche = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

function vente(data) {
  const b = data.billetterie;
  const ev = b.evenement;
  // Passes du public comparés ligne à ligne ; le Pass Candidat (vendu seul, pendant les candidatures) liste ses propres avantages.
  const publics = Object.keys(b.categories).filter((c) => !(b.categories[c].periodes || []).includes("candidats"));
  const tous = [...new Set(publics.flatMap((c) => b.categories[c].avantages))];
  const formule = (cle) => {
    const c = b.categories[cle];
    const candidat = !publics.includes(cle);
    const inclus = new Set(c.avantages);
    const lignes = candidat ? c.avantages : tous;
    return `<label class="formule${cle === "vip" ? " formule-vip" : ""}">
      <input type="radio" name="categorie" value="${cle}" required>
      <span class="formule-carte">
        <span class="formule-nom">${candidat ? c.nom : `Pass ${c.nom}`}</span>
        <span class="formule-prix" data-prix="${cle}" hidden></span>
        <span class="formule-restantes" data-restantes="${cle}" hidden></span>
        <ul class="formule-avantages">
          ${lignes.map((a) => `<li class="${inclus.has(a) ? "" : "absent"}">${inclus.has(a) ? coche : "<span aria-hidden=\"true\">–</span>"} ${a}</li>`).join("\n          ")}
        </ul>
        <span class="formule-choix">Choisir ${candidat ? "ce pass" : `le Pass ${c.nom}`}</span>
      </span>
    </label>`;
  };
  const options = Array.from({ length: b.maxParCommande }, (_, i) => `<option value="${i + 1}">${i + 1} billet${i ? "s" : ""}</option>`).join("");

  return `
<section class="page-hero">
  <div class="container">
    <p class="eyebrow">${ev.nom} · 3ème édition</p>
    <h1>Billetterie</h1>
    <p class="page-hero-lead">${ev.date} · ${ev.lieu} (${ev.salle}). Réservez votre place pour assister à la grande finale de Deux Minutes Pour Convaincre.</p>
  </div>
</section>

<section class="section billetterie">
  <div class="container">
    <p class="billetterie-test" id="billetterie-test" hidden>Mode test : les billets émis portent la mention TEST et ne sont pas valables le jour J.</p>
    <div class="billetterie-etat" id="billetterie-chargement"><p>Chargement de la billetterie…</p></div>
    <div class="billetterie-etat" id="billetterie-avant" hidden>
      <p class="eyebrow">Bientôt</p>
      <h2>La billetterie ouvre au public le ${b.ouvertureTexte}.</h2>
      <p>Une prévente à tarif réduit aura lieu jusqu'au ${b.finPreventeTexte}. Suivez-nous sur nos réseaux pour ne pas manquer l'ouverture.</p>
      <p id="billetterie-avant-candidats" hidden>Vous souhaitez candidater&nbsp;? Les candidats obtiennent leur pass en avant-première, du ${b.candidats.ouvertureTexte} au ${b.candidats.fermetureTexte}, depuis la page <a href="/candidature/">Candidature</a>.</p>
    </div>
    <div class="billetterie-etat" id="billetterie-fermee" hidden>
      <h2>La billetterie est fermée.</h2>
      <p>Merci à toutes celles et ceux qui ont réservé leur place. Rendez-vous le ${ev.date.toLowerCase()} !</p>
    </div>

    <div class="billetterie-candidats" id="billetterie-candidats" hidden>
      <p class="eyebrow">Avant-première candidats</p>
      <h2>Étape 1 sur 2&nbsp;: votre pass</h2>
      <p>Pour candidater, obtenez votre Pass Candidat&nbsp;: il comprend l'étude de votre candidature par le jury et votre place à la grande finale, que vous soyez sélectionné(e) ou non. Dès votre paiement confirmé, vous recevez votre pass par e-mail et vous êtes redirigé(e) vers votre formulaire de candidature, où vous ajoutez le lien de votre vidéo.</p>
      <p class="billetterie-candidats-public">Jusqu'au ${b.candidats.fermetureTexte}, la billetterie est réservée aux candidats. Elle ouvrira au public le ${b.ouvertureTexte}.</p>
    </div>

    <form id="billetterie-form" class="billetterie-form" novalidate hidden>
      <p class="billetterie-prevente" id="billetterie-prevente" hidden>Prévente : tarif réduit jusqu'au ${b.finPreventeTexte}.</p>
      <fieldset class="formules">
        <legend class="sr-only">Choisissez votre formule</legend>
        ${Object.keys(b.categories).map(formule).join("\n        ")}
      </fieldset>

      <div class="contact-form billetterie-coordonnees">
        <h2 id="billetterie-coordonnees-titre">Vos billets</h2>
        <div class="form-row" id="billetterie-quantite-ligne">
          <label for="billet-quantite">Nombre de billets</label>
          <select id="billet-quantite" name="quantite">${options}</select>
        </div>
        <div class="form-row-pair">
          <div class="form-row"><label for="acheteur-prenom">Prénom</label><input type="text" id="acheteur-prenom" name="prenom" autocomplete="given-name" maxlength="60" required></div>
          <div class="form-row"><label for="acheteur-nom">Nom</label><input type="text" id="acheteur-nom" name="nom" autocomplete="family-name" maxlength="60" required></div>
        </div>
        <div class="form-row">
          <label for="acheteur-email">Adresse e-mail</label>
          <input type="email" id="acheteur-email" name="email" autocomplete="email" maxlength="120" required>
          <small class="form-hint" id="billetterie-email-aide">Vos billets y seront envoyés dès le paiement confirmé.</small>
        </div>
        <div class="form-row">
          <label for="acheteur-whatsapp">Numéro WhatsApp</label>
          <input type="tel" id="acheteur-whatsapp" name="whatsapp" autocomplete="tel" placeholder="+229 01 23 45 67 89" pattern="\\+[0-9][0-9 ]{6,18}" required>
          <small class="form-hint">Avec l'indicatif du pays, par exemple +229 pour le Bénin.</small>
        </div>
        <div class="form-row">
          <label for="acheteur-fonction">Fonction ou profession</label>
          <input type="text" id="acheteur-fonction" name="fonction" autocomplete="organization-title" maxlength="80" placeholder="Par exemple : juriste, étudiant(e)" required>
        </div>
        <div id="billetterie-invites"></div>
        <label class="billetterie-cgv" id="billetterie-eligibilite" hidden><input type="checkbox" id="acheteur-eligible"> Je certifie avoir entre 18 et 30 ans et résider au Bénin.</label>
        <label class="billetterie-cgv"><input type="checkbox" id="acheteur-cgv" required> <span id="billetterie-cgv-texte">J'ai lu et j'accepte les <a href="/conditions-de-vente/" target="_blank" rel="noopener">conditions générales de vente</a> : billets nominatifs, non remboursables sauf annulation de l'événement.</span></label>
        <p class="billetterie-total" id="billetterie-total"></p>
        <button type="submit" class="btn btn-primary btn-lg btn-block" id="billetterie-payer">Payer</button>
        <button type="button" class="btn btn-outline btn-block billetterie-essai" id="billetterie-essai" hidden>Essai sans paiement (visible par l'équipe uniquement)</button>
        <p class="form-note" id="billetterie-note" role="status" aria-live="polite"></p>
        <p class="billetterie-rassurance">Paiement sécurisé par FedaPay, par Mobile Money. Chaque billet est nominatif, valable pour une personne et une seule entrée.</p>
      </div>
    </form>
    <p class="billetterie-retrouver-lien">Vous avez déjà vos billets et ne les retrouvez plus ? <a href="/billetterie/retrouver/">Retrouver mes billets</a></p>
  </div>
</section>
`;
}

function merci() {
  return `
<section class="page-hero">
  <div class="container">
    <p class="eyebrow">Billetterie</p>
    <h1 id="merci-billets-titre">Confirmation de votre paiement…</h1>
    <p class="page-hero-lead" id="merci-billets-texte">Nous vérifions votre paiement auprès de FedaPay. Cela prend généralement quelques secondes.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="billets-liste" id="merci-billets"></div>
    <p class="billetterie-actions"><a href="/billetterie/" class="btn btn-outline" id="merci-retour" hidden>Retour à la billetterie</a></p>
  </div>
</section>
`;
}

function retrouver() {
  return `
<section class="page-hero">
  <div class="container">
    <p class="eyebrow">Billetterie</p>
    <h1>Retrouver mes billets</h1>
    <p class="page-hero-lead">Indiquez l'adresse e-mail utilisée lors de l'achat ou de l'invitation : nous vous renvoyons aussitôt tous vos billets.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <form class="contact-form billetterie-coordonnees" id="retrouver-form" novalidate>
      <div class="form-row">
        <label for="retrouver-email">Adresse e-mail</label>
        <input type="email" id="retrouver-email" autocomplete="email" maxlength="120" required>
      </div>
      <button type="submit" class="btn btn-primary btn-lg btn-block" id="retrouver-envoyer">Recevoir mes billets</button>
      <p class="form-note" id="retrouver-note" role="status" aria-live="polite"></p>
      <p class="billetterie-rassurance">Pour protéger vos billets, ils sont envoyés uniquement à cette adresse, jamais affichés sur cette page. Toujours rien ? Écrivez-nous à contact@2minpourconvaincre.com.</p>
    </form>
  </div>
</section>
`;
}

function billet() {
  return `
<section class="section billet-page">
  <div class="container">
    <p class="billet-statut" id="billet-statut">Chargement de votre billet…</p>
    <figure class="billet-image" id="billet-figure" hidden><img id="billet-img" alt=""></figure>
    <div class="billet-actions" id="billet-actions" hidden>
      <a class="btn btn-primary" id="billet-telecharger" download>Télécharger le billet</a>
      <button type="button" class="btn btn-outline" id="billet-partager" hidden>Partager</button>
      <button type="button" class="btn btn-outline" id="billet-imprimer">Imprimer</button>
    </div>
    <div class="billet-qr" id="billet-qr" hidden>
      <img id="billet-qr-img" alt="QR code du billet" width="260" height="260">
      <p><strong>À présenter à l'accueil.</strong> Augmentez la luminosité de votre écran pour faciliter le scan.</p>
    </div>
  </div>
</section>
`;
}

function espace(data) {
  return `
<section class="outil">
  <div class="outil-tete"><img src="/assets/img/logo-640.png" alt="Deux Minutes Pour Convaincre"><span>Espace billetterie</span></div>

  <form class="outil-connexion" id="espace-connexion">
    <label for="espace-mdp">Mot de passe</label>
    <input type="password" id="espace-mdp" autocomplete="current-password" required>
    <button type="submit" class="btn btn-primary">Entrer</button>
    <p class="form-note" id="espace-connexion-note" role="status"></p>
  </form>

  <div id="espace" hidden>
    <nav class="outil-onglets" aria-label="Sections">
      <button type="button" data-onglet="tableau" class="actif">Tableau de bord</button>
      <button type="button" data-onglet="billets">Billets</button>
      <button type="button" data-onglet="candidatures">Candidatures</button>
      <button type="button" data-onglet="vote">Vote</button>
      <button type="button" data-onglet="entrees">Entrées</button>
      <button type="button" data-onglet="inviter">Inviter</button>
      <a class="outil-essai" href="/candidature/">Tester le parcours candidat sans payer →</a>
    </nav>
    <p class="outil-alerte" id="espace-alertes" hidden></p>

    <div class="outil-panneau" data-panneau="tableau">
      <div class="outil-cartes" id="espace-cartes"></div>
      <p class="outil-maj" id="espace-maj"></p>
    </div>

    <div class="outil-panneau" data-panneau="billets" hidden>
      <div class="outil-barre">
        <input type="search" id="espace-recherche" placeholder="Rechercher un nom, un e-mail, un numéro…">
        <button type="button" class="btn btn-outline" id="espace-export">Télécharger en Excel (CSV)</button>
        <button type="button" class="btn btn-outline" id="espace-imprimer">Liste imprimable de secours</button>
      </div>
      <div class="outil-tableau"><table><thead><tr><th>Billet</th><th>Titulaire</th><th>Catégorie</th><th>Tarif</th><th>Contact et fonction</th><th>Entrée</th><th></th></tr></thead><tbody id="espace-billets"></tbody></table></div>
    </div>

    <div class="outil-panneau" data-panneau="vote" hidden>
      <p class="outil-maj" id="espace-vote-etat"></p>
      <div class="outil-cartes" id="espace-cartes-vote"></div>
      <div class="outil-barre">
        <button type="button" class="btn btn-outline" id="espace-export-vote">Télécharger les voix en Excel (CSV)</button>
        <button type="button" class="btn btn-outline" id="espace-effacer-votes-essai">Effacer les voix d'essai (TEST)</button>
        <a class="btn btn-outline" href="/vote/" target="_blank" rel="noopener">Voir la page du vote</a>
      </div>
      <div class="outil-tableau"><table><thead><tr><th>Rang</th><th>Finaliste</th><th>Voix</th><th>Part</th></tr></thead><tbody id="espace-vote-finalistes"></tbody></table></div>
      <div class="outil-tableau"><table><thead><tr><th>Pays</th><th>Voix</th><th>Votants</th></tr></thead><tbody id="espace-vote-pays"></tbody></table></div>
      <div class="outil-tableau"><table><thead><tr><th>Jour</th><th>Voix</th></tr></thead><tbody id="espace-vote-jours"></tbody></table></div>
    </div>

    <div class="outil-panneau" data-panneau="candidatures" hidden>
      <div class="outil-cartes" id="espace-cartes-candidatures"></div>
      <div class="outil-barre">
        <input type="search" id="espace-recherche-candidatures" placeholder="Rechercher un nom, un e-mail, un numéro…">
        <button type="button" class="btn btn-outline" id="espace-export-candidatures">Télécharger en Excel (CSV)</button>
        <button type="button" class="btn btn-outline" id="espace-effacer-essais">Effacer les essais (TEST)</button>
        <button type="button" class="btn btn-outline" id="espace-tout-effacer">Tout remettre à zéro</button>
      </div>
      <div class="outil-tableau"><table><thead><tr><th>Candidat</th><th>Contact et fonction</th><th>Pass</th><th>Statut</th><th>Vidéo</th><th></th></tr></thead><tbody id="espace-candidatures"></tbody></table></div>
    </div>

    <div class="outil-panneau" data-panneau="entrees" hidden>
      <div class="outil-cartes" id="espace-cartes-entrees"></div>
      <h3>Entrées validées</h3>
      <div class="outil-tableau"><table><thead><tr><th>Heure</th><th>Porte</th><th>Billet</th><th>Titulaire</th><th>Catégorie</th></tr></thead><tbody id="espace-entrees"></tbody></table></div>
      <h3>Pas encore arrivés</h3>
      <div class="outil-tableau"><table><thead><tr><th>Billet</th><th>Titulaire</th><th>Catégorie</th><th>WhatsApp</th></tr></thead><tbody id="espace-absents"></tbody></table></div>
      <h3>Tentatives refusées</h3>
      <div class="outil-tableau"><table><thead><tr><th>Heure</th><th>Porte</th><th>Motif</th><th>Billet</th><th>Titulaire</th></tr></thead><tbody id="espace-refus"></tbody></table></div>
    </div>

    <div class="outil-panneau" data-panneau="inviter" hidden>
      <form class="outil-formulaire" id="espace-inviter">
        <p>L'invité reçoit son invitation nominative par e-mail, avec son QR code. Sans e-mail, copiez le lien et envoyez-le par WhatsApp.</p>
        <label>Catégorie
          <select name="categorie">${Object.keys(data.billetterie.categories).filter((c) => c !== "candidat").map((c) => `<option value="${c}"${c === "vip" ? " selected" : ""}>Invitation · Pass ${data.billetterie.categories[c].nom}</option>`).join("")}</select></label>
        <label>Prénom <input name="prenom" required maxlength="60"></label>
        <label>Nom <input name="nom" required maxlength="60"></label>
        <label>E-mail (facultatif) <input name="email" type="email" maxlength="120"></label>
        <label>WhatsApp (facultatif) <input name="whatsapp" type="tel" maxlength="30" placeholder="+229…"></label>
        <label>Fonction (facultatif) <input name="fonction" maxlength="80" placeholder="Par exemple : directrice de la communication"></label>
        <button type="submit" class="btn btn-primary">Créer l'invitation</button>
        <p class="form-note" id="espace-inviter-note" role="status"></p>
      </form>
    </div>
  </div>
</section>
`;
}

function controle() {
  return `
<section class="outil outil-controle">
  <div class="outil-tete"><img src="/assets/img/logo-640.png" alt="Deux Minutes Pour Convaincre"><span>Contrôle des billets</span></div>

  <form class="outil-connexion" id="controle-connexion">
    <label for="controle-code">Code d'accueil</label>
    <input type="password" id="controle-code" inputmode="numeric" autocomplete="off" required>
    <label for="controle-porte">Votre poste</label>
    <select id="controle-porte">
      <option value="dediee">Entrée dédiée (Premium et VIP)</option>
      <option value="principale">Entrée principale (Candidats et Essentiel)</option>
      <option value="">Accueil unique (tous les passes)</option>
    </select>
    <button type="submit" class="btn btn-primary">Commencer</button>
    <p class="form-note" id="controle-connexion-note" role="status"></p>
  </form>

  <div id="controle" hidden>
    <p class="controle-poste"><span id="controle-poste"></span> · <span id="controle-compteur"></span> <button type="button" id="controle-quitter">Changer</button></p>
    <div class="controle-resultat" id="controle-resultat" data-etat="attente">
      <strong id="controle-message">Scannez un billet</strong>
      <span id="controle-detail"></span>
    </div>
    <div class="controle-camera"><video id="controle-video" playsinline muted></video><canvas id="controle-canvas" hidden></canvas></div>
    <button type="button" class="btn btn-primary btn-block" id="controle-camera-btn">Activer la caméra</button>
    <form class="controle-recherche" id="controle-recherche">
      <label for="controle-q">Billet illisible ? Recherchez par nom ou numéro</label>
      <div><input type="search" id="controle-q" placeholder="Nom ou numéro de billet"><button type="submit" class="btn btn-outline">Chercher</button></div>
      <ul id="controle-resultats"></ul>
    </form>
  </div>
</section>
`;
}

module.exports = { vente, merci, retrouver, billet, espace, controle };
