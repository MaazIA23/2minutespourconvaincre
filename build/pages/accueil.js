const { listeChiffres } = require("../chiffres");
// Accueil : mise en page aérée, apparitions douces au défilement (data-reveal), peu de cadres.
function render(data) {
  const { edition3, partenaires, editionsIndex, accueil, actualites, candidature, impact, quiSommesNous } = data;
  // Accueil : les 4 premiers membres ; le reste de l'équipe est sur Qui sommes-nous.
  const equipe = quiSommesNous.equipe.membres.slice(0, 4);
  const temoins = ["José Pascaël Agbo", "Maître Huguette Bokpè Gnacadja"].map((n) => impact.temoignages.liste.find((t) => t.nom === n)).filter(Boolean);
  const presentation = (accueil.sections || []).find((s) => s.id === "presentation");
  const voix = edition3.programme300Voix;
  const delai = (i, pas = 0.12) => `style="--delai:${(i * pas).toFixed(2)}s"`;

  return `
<section class="hero hero-split" id="top">
  <div class="hero-motif" aria-hidden="true"></div>
  <div class="container hero-inner">
    <figure class="hero-visual" data-reveal>
      <img src="/assets/img/galerie/2eme-edition/concours-orateur.jpg" alt="Un orateur sur la scène de Deux Minutes Pour Convaincre" fetchpriority="high">
      <figcaption class="hero-badge"><span class="hero-badge-icon" aria-hidden="true">✈️</span><span><strong>Grand Prix de la Francophonie</strong>Une semaine d'immersion francophone pour le lauréat</span></figcaption>
    </figure>
    <div class="hero-copy">
      <p class="hero-kicker" data-reveal ${delai(1)}><span>3ème édition</span> Mars 2027 · Journée de la Francophonie</p>
      <h1 class="hero-rotator" id="hero-rotator" data-reveal ${delai(2)}>${(edition3.accrochesRotatives || [edition3.accroche])
        .map((phrase, i) => `<span class="hero-rotator-phrase${i === 0 ? " is-active" : ""}">${phrase.replace("improvisation", '<span class="or-texte">improvisation</span>')}</span>`)
        .join("")}</h1>

    </div>
  </div>
</section>

${
  presentation
    ? `<section class="acc-section acc-manifeste" id="quest-ce-que">
  <div class="container">
    <p class="acc-surtitre" data-reveal>Qu'est-ce que Deux Minutes Pour Convaincre ?</p>
    <div class="acc-manifeste-grille">
      <h2 class="acc-grand acc-manifeste-titre" data-reveal ${delai(1)}>Deux minutes.<br>Une même thématique.<br><em>Deux thèses opposées.</em></h2>
      <figure class="acc-manifeste-photo" data-reveal ${delai(2)}><img src="/assets/img/palmares/2eme-edition/audrey-bonnialy.jpg" alt="Audrey Bonnialy, finaliste, au micro sur la scène de la 2ème édition de Deux Minutes Pour Convaincre" loading="lazy"></figure>
      <div class="acc-manifeste-texte" data-reveal ${delai(2)}>
        <p class="acc-chapo">${presentation.titre}</p>
        ${presentation.paragraphes.map((p) => `<p>${p}</p>`).join("\n        ")}
        <a href="${presentation.cta.lien}/" class="acc-lien">${presentation.cta.label} <span aria-hidden="true">→</span></a>
      </div>
    </div>
    ${
      accueil.videoPresentation
        ? `<figure class="acc-video" id="video" data-reveal>
      <div class="video-embed video-attente" data-youtube="${accueil.videoPresentation.youtubeId}" data-titre="${accueil.videoPresentation.titre}">
        <img src="/assets/img/hero/accueil.jpg" alt="" loading="lazy">
        <div class="video-consent">
          <button type="button" class="btn btn-primary" data-video-lancer><span aria-hidden="true">▶</span> Regarder la vidéo</button>
          <p>La lecture charge YouTube, qui peut déposer des cookies. <button type="button" class="lien-cookies" data-ouvrir-cookies>Gérer les cookies</button></p>
        </div>
      </div>
      <figcaption><span aria-hidden="true">▶</span> ${accueil.videoPresentation.titre}</figcaption>
    </figure>`
        : ""
    }
  </div>
</section>`
    : ""
}

${
  accueil.chiffresCles
    ? `<section class="acc-chiffres" id="chiffres">
  <div class="container">
    <p class="acc-surtitre acc-surtitre-centre" data-reveal>${accueil.chiffresCles.eyebrow}</p>
    ${listeChiffres(accueil.chiffresCles.chiffres)}
  </div>
</section>`
    : ""
}

<section class="acc-section acc-equipe" id="equipe">
  <div class="container">
    <p class="acc-surtitre acc-surtitre-centre" data-reveal>L'équipe</p>
    <h2 data-reveal ${delai(1)}>Une équipe engagée derrière le concours</h2>
    <ul class="acc-equipe-liste">
      ${equipe.map((m, i) => `<li data-reveal ${delai(i % 4, 0.08)}><img src="${m.photo}" alt="${m.nom}" loading="lazy"><strong>${m.nom}</strong><span>${m.role}</span></li>`).join("\n      ")}
    </ul>
    <p class="acc-equipe-lien" data-reveal><a href="/qui-sommes-nous/#equipe" class="acc-lien">Découvrir toute l'équipe <span aria-hidden="true">→</span></a></p>
  </div>
</section>

<section class="acc-rebours" id="compte-a-rebours" data-masquer-apres="${candidature.dateOuvertureCandidaturesISO}">
  <div class="container">
    <p class="acc-surtitre acc-surtitre-centre" data-reveal>Candidatures 2027</p>
    <h2 data-reveal ${delai(1)}>Ouverture des candidatures dans</h2>
    <div class="rebours" id="hero-countdown" data-target="${candidature.dateOuvertureCandidaturesISO}+01:00" role="timer" aria-label="Temps restant avant l'ouverture des candidatures, le ${candidature.dateOuvertureCandidatures}" data-reveal ${delai(2)}>
      ${[["days", "jours"], ["hours", "heures"], ["minutes", "min"], ["seconds", "sec"]]
        .map(([u, l]) => `<div class="rebours-case"><span class="rebours-valeur" data-unit="${u}">00</span><span class="rebours-unite">${l}</span></div>`)
        .join("")}
    </div>
    <p class="rebours-date" data-reveal ${delai(3)}>Le ${candidature.dateOuvertureCandidatures} · <a href="#liste-attente">Être prévenu(e) à l'ouverture</a></p>
  </div>
</section>

<section class="acc-section acc-nouveautes" id="nouveautes">
  <div class="container acc-nouveautes-grille">
    <div class="acc-nouveautes-tete">
      <p class="acc-surtitre" data-reveal>Cap sur 2027</p>
      <h2 data-reveal ${delai(1)}>${edition3.nouvelleAmbition.titre}</h2>
      <p class="acc-chapo" data-reveal ${delai(2)}>${edition3.nouvelleAmbition.resumeCourt}</p>
      <figure class="acc-nouveautes-photo" data-reveal ${delai(3)}><img src="/assets/img/galerie/2eme-edition/orateur-scene-2e.jpg" alt="Un orateur au micro sur la scène de la 2ème édition de Deux Minutes Pour Convaincre" loading="lazy"></figure>
    </div>
    <ol class="acc-nouveautes-liste">
      ${edition3.nouveautes
        .map((n, i) => `<li data-reveal ${delai(i, 0.08)}>
        <span class="acc-num">${n.numero}</span>
        <div><h3>${n.titre}</h3><p>${n.description}</p></div>
      </li>`)
        .join("\n      ")}
    </ol>
  </div>
</section>

<section class="acc-pleine acc-voix" id="trois-cents-voix">
  <img src="${voix.photo}" alt="Une jeune femme prend la parole devant ses camarades" loading="lazy" class="acc-pleine-photo">
  <div class="container acc-pleine-texte" data-reveal>
    <p class="acc-surtitre acc-surtitre-or">${voix.eyebrow}</p>
    <h2>${voix.titre}</h2>
    <p class="acc-chapo">${voix.accroche}</p>
    <a href="/editions/3eme-edition/#nouveautes" class="btn btn-primary btn-lg">Découvrir 300 Voix</a>
  </div>
</section>

<section class="acc-section acc-prix" id="grand-prix">
  <div class="container acc-prix-grille">
    <figure class="acc-prix-photo" data-reveal><img src="/assets/img/candidature/espace-francophone.jpg" alt="Carte de l'espace francophone, du Bénin à l'Europe" loading="lazy"><figcaption class="acc-prix-badge"><span>Destination</span>Espace francophone</figcaption></figure>
    <div class="acc-prix-texte">
      <p class="acc-surtitre" data-reveal>La récompense</p>
      <h2 data-reveal ${delai(1)}>Le Grand Prix<br><em>de la Francophonie</em></h2>
      <p class="acc-chapo" data-reveal ${delai(2)}>Parce qu'une victoire doit ouvrir une porte&nbsp;: le lauréat de la 3ème édition remporte une semaine d'immersion dans l'espace francophone.</p>
      <a href="/candidature/" class="acc-lien" data-reveal ${delai(3)}>Tout savoir sur la candidature <span aria-hidden="true">→</span></a>
    </div>
  </div>
</section>

<section class="acc-section acc-editions" id="editions">
  <div class="container">
    <div class="acc-tete-ligne">
      <div>
        <p class="acc-surtitre" data-reveal>Depuis 2025</p>
        <h2 data-reveal ${delai(1)}>${editionsIndex.titre}</h2>
      </div>
      <a href="/editions/" class="acc-lien" data-reveal ${delai(2)}>Toutes les éditions <span aria-hidden="true">→</span></a>
    </div>
    <div class="acc-editions-liste">
      ${editionsIndex.editions
        .map((e, i) => `<a class="acc-edition" href="/editions/${e.slug}/" data-reveal ${delai(i)}>
        <span class="acc-edition-photo"><img src="${e.photo}" alt="${e.label}" loading="lazy"></span>
        <span class="acc-edition-meta">${e.statut === "a-venir" ? "À venir" : "Édition passée"} · ${e.annee}</span>
        <span class="acc-edition-titre">${e.label}</span>
        <span class="acc-edition-resume">${e.resume}</span>
      </a>`)
        .join("\n      ")}
    </div>
  </div>
</section>

${
  temoins.length
    ? `<section class="acc-section acc-temoins" id="temoignages">
  <div class="container">
    <p class="acc-surtitre" data-reveal>${impact.temoignages.eyebrow}</p>
    <div class="acc-temoins-liste">
      ${temoins.map((t, i) => `<figure class="acc-temoin" data-reveal ${delai(i + 1)}>
        <blockquote><p>« ${t.citationAccueil || t.citation} »</p></blockquote>
        <figcaption><img src="${t.photo}" alt="" loading="lazy"><span><strong>${t.nom}</strong>${t.statut}, ${t.edition}</span></figcaption>
      </figure>`).join("\n      ")}
    </div>
    <a href="/impact/#temoignages" class="acc-lien" data-reveal>Tous les témoignages <span aria-hidden="true">→</span></a>
    <a href="/temoignage/" class="acc-lien" data-reveal style="margin-left:32px">Laisser un témoignage <span aria-hidden="true">→</span></a>
  </div>
</section>`
    : ""
}

<section class="acc-section alerte-candidature" id="liste-attente" data-masquer-apres="${candidature.dateOuvertureCandidaturesISO}">
  <div class="container alerte-inner">
    <div class="alerte-copy">
      <p class="acc-surtitre" data-reveal>Candidatures 2027</p>
      <h2 data-reveal ${delai(1)}>Ouverture le ${candidature.dateOuvertureCandidatures}</h2>
      <p data-reveal ${delai(2)}>Laissez votre e-mail : vous recevrez une confirmation tout de suite, puis une alerte le jour de l'ouverture des candidatures.</p>
    </div>
    <form class="alerte-form" data-reveal ${delai(2)} id="waitlist-form-accueil" data-netlify="true" name="liste-attente-candidature" netlify-honeypot="societe" novalidate>
      <input type="hidden" name="form-name" value="liste-attente-candidature">
      <p class="form-row" style="position:absolute; left:-9999px;" aria-hidden="true">
        <label for="acc-societe">Ne pas remplir</label>
        <input type="text" id="acc-societe" name="societe" tabindex="-1" autocomplete="off">
      </p>
      <div class="form-row-pair">
        <div class="form-row"><label for="acc-prenom">Prénom</label><input type="text" id="acc-prenom" name="prenom" autocomplete="given-name" required></div>
        <div class="form-row"><label for="acc-nom">Nom</label><input type="text" id="acc-nom" name="nom" autocomplete="family-name" required></div>
      </div>
      <div class="form-row"><label for="acc-email">Adresse e-mail</label><input type="email" id="acc-email" name="email" autocomplete="email" required></div>
      <div class="form-row"><label for="acc-whatsapp">Numéro WhatsApp</label><input type="tel" id="acc-whatsapp" name="whatsapp" autocomplete="tel" inputmode="tel" placeholder="+229 01 23 45 67 89" pattern="\\+[0-9][0-9 ]{6,18}" required><small class="form-hint">Avec l'indicatif du pays, par exemple +229 pour le Bénin.</small></div>
      <button type="submit" class="btn btn-primary btn-lg btn-block">Prévenez-moi à l'ouverture</button>
      <p class="form-note" id="waitlist-accueil-note" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>

<section class="acc-section acc-partenaires partenaires-teaser">
  <div class="container">
    <p class="acc-surtitre acc-surtitre-centre" data-reveal>Ils nous soutiennent</p>
    <div class="partner-marquee" data-reveal ${delai(1)}>
      <div class="partner-marquee-track">
        ${partenaires.liste.map((p) => `<img src="${p.logo}" alt="${p.nom}" loading="lazy">`).join("\n        ")}
        ${partenaires.liste.map((p) => `<img src="${p.logo}" alt="" aria-hidden="true" loading="lazy">`).join("\n        ")}
      </div>
    </div>
    <div class="acc-devenir" data-reveal ${delai(2)}>
      <h2>Associez votre marque à la 3ème édition</h2>
      <p>Visibilité, engagement jeunesse et impact mesurable : six niveaux de partenariat, de 200 000 à 7 500 000 FCFA.</p>
      <div class="acc-devenir-actions">
        <a href="/partenaires/#devenir-partenaire" class="btn btn-primary btn-lg">Devenir partenaire</a>
        <a href="/assets/documents/dossier-sponsoring-2mpc-2027.pdf" class="acc-lien" download>Télécharger le dossier de sponsoring <span aria-hidden="true">↓</span></a>
        <a href="/assets/documents/dossier-sponsoring-2mpc-2027-essentiel.pdf" class="acc-lien" download>Version essentielle (8 pages) <span aria-hidden="true">↓</span></a>
      </div>
    </div>
  </div>
</section>

${
  actualites.liste.length
    ? `<section class="acc-section acc-actus" id="actualites">
  <div class="container">
    <div class="acc-tete-ligne">
      <div>
        <p class="acc-surtitre" data-reveal>Actualités</p>
        <h2 data-reveal ${delai(1)}>Les dernières nouvelles</h2>
      </div>
      <a href="/actualites/" class="acc-lien" data-reveal ${delai(2)}>Toutes les actualités <span aria-hidden="true">→</span></a>
    </div>
    <div class="acc-actus-liste">
      ${actualites.liste
        .slice()
        .sort((a, b) => (a.dateISO < b.dateISO ? 1 : -1))
        .slice(0, 3)
        .map((a, i) => `<article class="acc-actu" data-reveal ${delai(i)}>
        <span class="acc-actu-photo"><img src="${a.image}" alt="${a.alt}" loading="lazy"></span>
        <p class="acc-actu-meta">${a.categorie} · ${a.date}</p>
        <h3>${a.titre}</h3>
        <p>${a.resume}</p>
      </article>`)
        .join("\n      ")}
    </div>
  </div>
</section>`
    : ""
}

<section class="acc-final" id="candidature-cta">
  <div class="container acc-final-in">
    <p class="acc-surtitre acc-surtitre-or acc-surtitre-centre" data-reveal>La 3ème édition se construit maintenant</p>
    <h2 data-reveal ${delai(1)}>Prêt(e) à monter<br>sur scène en 2027 ?</h2>
    <p data-reveal ${delai(2)}>Pour cette 3ème édition, la candidature se fait en vidéo : deux minutes, sur un thème de votre choix, pour nous convaincre.</p>
    <div class="acc-final-actions" data-reveal ${delai(3)}>
      <a href="/candidature/" class="btn btn-primary btn-lg">Candidater</a>
      <a href="/partenaires/#devenir-partenaire" class="btn btn-outline btn-lg">Devenir partenaire</a>
    </div>
  </div>
</section>


`;
}

module.exports = { render };
