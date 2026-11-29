function renderHeader(data, activeSlug) {
  const links = data.nav.menuPrincipal
    .map((item) => {
      const slug = item.lien === "/" ? "" : item.lien.replace(/^\//, "").replace(/\/$/, "");
      const isActive = slug === activeSlug || (item.enfants && activeSlug.startsWith(slug + "/"));
      const active = isActive ? ' class="active"' : "";
      if (item.enfants) {
        const children = item.enfants
          .map((c) => `<li><a href="${c.lien}">${c.label}</a></li>`)
          .join("");
        return `<li class="has-dropdown">
          <a href="${item.lien}"${active}>${item.label} <span class="dropdown-caret">▾</span></a>
          <ul class="dropdown-menu">${children}</ul>
        </li>`;
      }
      return `<li><a href="${item.lien === "/" ? "/" : "/" + slug + "/"}"${active}>${item.label}</a></li>`;
    })
    .join("\n        ");

  return `
<header class="site-header" id="site-header">
  <div class="container header-inner">
    <a href="/" class="logo notranslate" translate="no" aria-label="${data.site.nomSite}, accueil">
      <img src="/assets/img/logo-640.png" alt="${data.site.nomSite}" class="logo-img">
    </a>
    <nav class="main-nav" id="main-nav" aria-label="Navigation principale">
      <ul>
        ${links}
      </ul>
    </nav>
    <div class="header-actions">
      <div class="langue notranslate" translate="no" role="group" aria-label="Langue · Language"><button type="button" data-lang="fr" lang="fr">FR</button><button type="button" data-lang="en" lang="en">EN</button></div>
      <a href="/soutenir/" class="btn btn-header-support"><span aria-hidden="true">❤️</span> <span class="header-support-label">Soutenir</span></a>
      <a href="/candidature/" class="btn btn-primary btn-header-cta">Candidater</a>
      <button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Ouvrir le menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>`;
}

function renderFooter(data) {
  const legalLinks = data.nav.footer.liensLegaux
    .map((l) => `<li><a href="${l.lien}/">${l.label}</a></li>`)
    .join("\n      ");

  const footerShortcuts = [
    { label: "Accueil", lien: "/" },
    { label: "Candidature", lien: "/candidature/" },
    { label: "Partenaires", lien: "/partenaires/" },
    { label: "Impact", lien: "/impact/" },
    { label: "Qui sommes-nous ?", lien: "/qui-sommes-nous/" },
    { label: "Laisser un témoignage", lien: "/temoignage/" },
  ];
  const navLinks = footerShortcuts
    .map((item) => `<li><a href="${item.lien}">${item.label}</a></li>`)
    .join("\n        ");

  const socialIcons = {
    Facebook:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V9c0-.9.2-1.5 1.6-1.5h1.7V4.7C15.9 4.6 14.9 4.5 13.8 4.5c-2.5 0-4.2 1.5-4.2 4.3v2.1H7v3.1h2.6V22h3.9z"/></svg>',
    TikTok:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M16.5 3c.3 1.9 1.6 3.4 3.5 3.7v2.9c-1.3 0-2.5-.4-3.5-1.1v6.6c0 3.3-2.7 5.9-5.9 5.9S4.7 18.3 4.7 15c0-3.1 2.4-5.6 5.4-5.9v3c-1.3.3-2.4 1.5-2.4 2.9 0 1.6 1.3 3 3 3s3-1.3 3-3V3h2.8z"/></svg>',
    Instagram:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none"/></svg>',
    LinkedIn:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1-.02 5 2.5 2.5 0 0 1 .02-5zM3 9h4v12H3zM9 9h3.6v1.7h.05c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.6V21h-4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21H9z"/></svg>',
    YouTube:
      '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><rect x="2" y="5.5" width="20" height="13" rx="4" fill="currentColor"/><path d="M10 9.5v5l5-2.5z" fill="var(--navy-950)"/></svg>',
  };
  const socials = (data.site.contact.reseauxSociaux.plateformes || [])
    .map(
      (p) =>
        `<li><a href="${p.url}" target="_blank" rel="noopener" aria-label="${p.nom}">${socialIcons[p.nom] || p.nom.slice(0, 2)}</a></li>`
    )
    .join("\n        ");

  return `
<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <a href="/" class="logo">
        <img src="/assets/img/logo-640.png" alt="${data.site.nomSite}" class="logo-img">
      </a>
      <p>Le plus grand concours d'improvisation oratoire du Bénin, organisé par <a href="${data.site.organisation.siteAgence}" target="_blank" rel="noopener">${data.site.organisation.agence}</a>.</p>
      <a href="/soutenir/" class="btn btn-primary footer-support-cta">❤️ Soutenir l'événement</a>
      <ul class="social-links" aria-label="Réseaux sociaux">
        ${socials}
      </ul>
    </div>
    <div class="footer-col">
      <h4>Navigation</h4>
      <ul>
        ${navLinks}
      </ul>
    </div>
    <div class="footer-col">
      <h4>Contact</h4>
      <ul>
        <li><a href="tel:${data.site.contact.telephoneWhatsapp.replace(/\s/g, "")}">${data.site.contact.telephoneWhatsapp}</a></li>
        <li><a href="https://wa.me/${data.site.contact.telephoneWhatsapp.replace(/[^\d]/g, "")}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li>${data.site.evenement.lieu}</li>
      </ul>
    </div>
    <div class="footer-col footer-legal">
      <h4>Légal</h4>
      <ul>
        ${legalLinks}
        <li><button type="button" class="lien-cookies" id="gerer-cookies">Gérer les cookies</button></li>
      </ul>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>© <span id="year"></span> ${data.site.nomSite}. Tous droits réservés.</p>
    <p class="footer-signature">Une création de <a href="${data.site.organisation.siteAgence}" target="_blank" rel="noopener">${data.site.organisation.agence}</a>.</p>
  </div>
</footer>`;
}

function renderWhatsappFloat(data) {
  const phoneDigits = data.site.contact.telephoneWhatsapp.replace(/[^\d]/g, "");
  const message = encodeURIComponent("Bonjour, j'ai une question à propos de Deux Minutes Pour Convaincre.");
  return `
<a href="https://wa.me/${phoneDigits}?text=${message}" target="_blank" rel="noopener" class="whatsapp-float" id="whatsapp-float" aria-label="Contactez-nous sur WhatsApp">
  <span class="whatsapp-float-tooltip">Une question ? 👋</span>
  <svg class="whatsapp-float-icon" viewBox="0 0 32 32" width="30" height="30" fill="#fff" aria-hidden="true">
    <path d="M16.04 3C9.373 3 3.98 8.394 3.98 15.06c0 2.65.87 5.1 2.35 7.1L3.5 29l7-1.79a11.98 11.98 0 0 0 5.54 1.35h.005c6.667 0 12.06-5.394 12.06-12.06C28.1 8.394 22.706 3 16.04 3zm0 21.86h-.004a9.9 9.9 0 0 1-5.05-1.39l-.362-.215-3.75.96 1-3.653-.236-.375a9.86 9.86 0 0 1-1.51-5.23c0-5.46 4.446-9.9 9.917-9.9 2.65 0 5.14 1.033 7.01 2.905a9.84 9.84 0 0 1 2.9 6.997c0 5.46-4.447 9.9-9.916 9.9zm5.43-7.41c-.297-.148-1.758-.868-2.03-.967-.272-.099-.47-.148-.668.148-.198.297-.767.967-.94 1.166-.173.198-.347.223-.644.075-.297-.148-1.254-.462-2.388-1.472-.883-.787-1.48-1.76-1.653-2.058-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.099-.198.05-.372-.025-.52-.074-.148-.668-1.61-.915-2.205-.24-.577-.485-.5-.668-.51l-.57-.01c-.198 0-.52.075-.792.372-.272.298-1.04 1.017-1.04 2.48s1.065 2.876 1.213 3.074c.148.198 2.096 3.2 5.08 4.487.71.306 1.263.489 1.694.626.712.227 1.36.195 1.873.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.288.173-1.412-.074-.124-.272-.198-.57-.347z"/>
  </svg>
</a>`;
}

// Toutes les pages suivent la charte v2 « écran de scène » : Poppins + Kalam auto-hébergées, feuille charte-v2.css après style.css.
// Options des pages de billetterie : robots (noindex), feuilles et scripts en plus, bare (sans en-tête ni pied de page, pour les outils internes).
function renderLayout(data, { title, description, activeSlug = "", bodyHtml, robots = "", styles = [], scripts = [], bare = false, jsonLd = [] }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title} | ${data.site.nomSite}</title>
<meta name="description" content="${description}">
${robots ? `<meta name="robots" content="${robots}">\n` : ""}<link rel="canonical" href="__URL_PAGE__">
<meta name="theme-color" content="#071487">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${data.site.nomSite}">
<meta property="og:title" content="${title} | ${data.site.nomSite}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="__URL_PAGE__">
<meta property="og:image" content="${data.site.contact.site}/assets/img/partage-2mpc-v2.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Deux Minutes Pour Convaincre, 3ème édition, mars 2027">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/icones/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/icones/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/icones/favicon-192.png">
<link rel="apple-touch-icon" href="/assets/img/icones/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/poppins-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
${jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>\n`).join("")}<link rel="stylesheet" href="/assets/css/style.css">
<link rel="stylesheet" href="/assets/css/charte-v2.css">${styles.map((f) => `\n<link rel="stylesheet" href="${f}">`).join("")}
<script>
  // Google Analytics ne se charge qu'après accord de l'internaute (bandeau cookies, voir assets/js/main.js).
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  window.chargerMesureAudience = function () {
    if (window.mesureAudienceChargee) return;
    window.mesureAudienceChargee = true;
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=G-F9NTNXR5N3"; document.head.appendChild(s);
    gtag('js', new Date()); gtag('config', 'G-F9NTNXR5N3');
  };
  // Choix enregistré par le bandeau : { mesure, videos, date }, valable six mois.
  window.lireConsentement = function () {
    try {
      var c = JSON.parse(localStorage.getItem("2mpc-consentement"));
      if (c && Date.now() - c.date < 182 * 864e5) return c;
    } catch (e) {}
    return null;
  };
  var consentement = window.lireConsentement();
  if (consentement && consentement.mesure) window.chargerMesureAudience();
</script>
</head>
<body class="charte-v2${bare ? " page-outil" : ""}">
<a class="skip-link" href="#main">Aller au contenu</a>
${bare ? "" : renderHeader(data, activeSlug)}
<main id="main">
${bodyHtml}
</main>
${bare ? "" : renderFooter(data)}
<div class="cookies" id="cookies" role="dialog" aria-labelledby="cookies-titre" aria-describedby="cookies-texte" hidden>
  <div class="cookies-tete">
    <p class="cookies-titre" id="cookies-titre">Vos données personnelles</p>
    <button type="button" class="cookies-continuer" data-cookies="essentiels">Continuer sans accepter</button>
  </div>
  <p id="cookies-texte">Ce site collecte certaines informations, notamment lorsque vous remplissez un formulaire (candidature, billetterie, liste d'attente, témoignage), et utilise des cookies techniques nécessaires à son fonctionnement. Avec votre accord, il utilise aussi Google Analytics pour mesurer l'audience et YouTube pour afficher nos vidéos. Ces traitements respectent le Code du numérique en République du Bénin (loi n°&nbsp;2017-20 du 20&nbsp;avril&nbsp;2018). Acceptez-vous la collecte et le traitement de vos données dans ces conditions ? Vous pourrez changer d'avis à tout moment avec « Gérer les cookies », en bas de chaque page.</p>
  <p class="cookies-liens"><a href="/confidentialite/#cookies">Politique de confidentialité</a> · <a href="/mentions-legales/">Mentions légales</a> · <a href="/cgu/">CGU</a> · <a href="/conditions-de-vente/">CGV</a></p>
  <div class="cookies-choix" id="cookies-choix" hidden>
    <label class="cookies-cat"><input type="checkbox" checked disabled><span><b>Essentiels</b>Toujours actifs. Nécessaires au fonctionnement du site.</span></label>
    <label class="cookies-cat"><input type="checkbox" id="cookies-mesure"><span><b>Mesure d'audience</b>Google Analytics : statistiques de visite pour améliorer le site.</span></label>
    <label class="cookies-cat"><input type="checkbox" id="cookies-videos"><span><b>Vidéos</b>YouTube : lecture des vidéos intégrées au site.</span></label>
  </div>
  <div class="cookies-actions">
    <button type="button" class="btn btn-outline" data-cookies="essentiels">Je refuse</button>
    <button type="button" class="btn btn-outline" id="cookies-personnaliser">Personnaliser</button>
    <button type="button" class="btn btn-outline" id="cookies-enregistrer" hidden>Enregistrer mes choix</button>
    <button type="button" class="btn btn-primary" data-cookies="tout">J'accepte</button>
  </div>
</div>
${bare ? "" : renderWhatsappFloat(data)}
<button type="button" id="back-to-top" class="back-to-top" aria-label="Remonter en haut de la page">↑</button>
<script src="/assets/js/main.js"></script>${scripts.map((f) => `\n<script src="${f}"></script>`).join("")}
</body>
</html>
`;
}

module.exports = { renderLayout, renderHeader, renderFooter, renderWhatsappFloat };
