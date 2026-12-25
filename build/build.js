const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content");
const ASSETS_DIR = path.join(ROOT, "assets");
const PUBLIC_DIR = path.join(ROOT, "public");

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), "utf8"));
}

function loadData() {
  return {
    site: readJson("site.json"),
    nav: readJson("nav.json"),
    jury: readJson("jury.json"),
    marraine: readJson("marraine.json"),
    intervenants: readJson("intervenants.json"),
    gagnants: readJson("gagnants.json"),
    partenaires: readJson("partenaires.json"),
    sponsoring: readJson("pages/sponsoring.json"),
    galerie: readJson("galerie.json"),
    editionsIndex: readJson("editions-index.json"),
    actualites: readJson("actualites.json"),
    accueil: readJson("pages/accueil.json"),
    aPropos: readJson("pages/a-propos.json"),
    programme: readJson("pages/programme.json"),
    quiSommesNous: readJson("pages/qui-sommes-nous.json"),
    candidature: readJson("pages/candidature.json"),
    edition1: readJson("pages/edition-1.json"),
    edition2: readJson("pages/edition-2.json"),
    edition3: readJson("pages/edition-3.json"),
    impact: readJson("pages/impact.json"),
    faq: readJson("faq.json"),
    legalPages: readJson("pages/legal.json"),
    soutenir: readJson("pages/soutenir.json"),
    vote: readJson("vote.json"),
    billetterie: readJson("billetterie.json"),
    chatbot: readJson("chatbot.json"),
  };
}

const SITE_URL = "https://2minpourconvaincre.com";
const pagesEcrites = [];

function writePage(slug, html) {
  html = require("./pause").transformer(html, slug);
  const url = `${SITE_URL}/${slug ? slug.replace(/\/$/, "") + "/" : ""}`;
  html = html.split("__URL_PAGE__").join(url);
  // Titres : espace insécable avant « ? ! : ; » et après « (la ponctuation ne passe jamais seule à la ligne).
  html = html.replace(/(<h[1-3][^>]*>)([\s\S]*?)(<\/h[1-3]>)/g, (m, a, b, c) => a + b.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0") + c);
  if (!/^(soutenir\/merci|billetterie|billet|espace-billetterie|controle)(\/|$)/.test(slug)) pagesEcrites.push(url);
  const dir = slug === "" ? PUBLIC_DIR : path.join(PUBLIC_DIR, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
  console.log(`  ✓ /${slug}/`.replace("//", "/"));
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// Données structurées pour Google : l'organisation, et la fiche « Événement » une fois la date confirmée.
function donneesStructurees(data) {
  const site = data.site, b = data.billetterie, url = "https://2minpourconvaincre.com";
  const organisation = {
    "@context": "https://schema.org", "@type": "Organization", name: "Deux Minutes Pour Convaincre", alternateName: "2MPC", url,
    logo: `${url}/assets/img/logo-640.png`, email: "contact@2minpourconvaincre.com",
    sameAs: (site.contact.reseauxSociaux.plateformes || []).map((p) => p.url).filter(Boolean),
    parentOrganization: { "@type": "Organization", name: site.organisation.agence, url: site.organisation.siteAgence },
  };
  if (!b.ficheGoogleActive) return { organisation, evenement: null };
  const evenement = {
    "@context": "https://schema.org", "@type": "Event",
    name: "Deux Minutes Pour Convaincre · Grande finale de la 3ème édition", startDate: b.evenement.dateISO,
    eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: `${b.evenement.lieu} (${b.evenement.salle})`, address: { "@type": "PostalAddress", addressLocality: "Cotonou", addressCountry: "BJ" } },
    image: [`${url}/assets/img/partage-2mpc-v2.jpg`],
    description: "La grande finale du plus grand concours d'improvisation oratoire du Bénin.",
    organizer: { "@type": "Organization", name: site.organisation.agence, url: site.organisation.siteAgence },
    offers: { "@type": "Offer", url: `${url}/billetterie/`, priceCurrency: "XOF", availability: "https://schema.org/InStock", validFrom: b.ouverture },
  };
  return { organisation, evenement };
}

function main() {
  console.log("Building Deux Minutes Pour Convaincre...");
  const data = loadData();
  const { renderLayout } = require("./layout.js");

  fs.rmSync(PUBLIC_DIR, { recursive: true, force: true });

  const { organisation, evenement } = donneesStructurees(data);
  const accueil = require("./pages/accueil.js");
  const aPropos = require("./pages/a-propos.js");
  const partenaires = require("./pages/partenaires.js");
  const sponsoring = require("./pages/sponsoring.js");
  const quiSommesNous = require("./pages/qui-sommes-nous.js");
  const candidature = require("./pages/candidature.js");
  const legal = require("./pages/legal.js");
  const editionsIndex = require("./pages/editions-index.js");
  const edition1 = require("./pages/edition-1.js");
  const edition2 = require("./pages/edition-2.js");
  const edition3 = require("./pages/edition-3.js");
  const impact = require("./pages/impact.js");
  const actualites = require("./pages/actualites.js");
  const faq = require("./pages/faq.js");
  const soutenir = require("./pages/soutenir.js");
  const soutenirMerci = require("./pages/soutenir-merci.js");
  const temoignage = require("./pages/temoignage.js");

  writePage(
    "",
    renderLayout(data, {
      title: "Concours d'éloquence au Bénin, 3ème édition",
      description: `Deux Minutes Pour Convaincre, le plus grand concours d'improvisation oratoire du Bénin. 3ème édition en ${data.edition3.date.toLowerCase()} : candidatures en vidéo, Grand Prix de la Francophonie.`,
      jsonLd: [organisation, evenement].filter(Boolean),
      activeSlug: "",
      bodyHtml: accueil.render(data),
    })
  );

  writePage(
    "a-propos",
    renderLayout(data, {
      title: "À propos",
      description: data.aPropos.sousTitre,
      activeSlug: "a-propos",
      bodyHtml: aPropos.render(data),
    })
  );

  writePage(
    "editions",
    renderLayout(data, {
      title: "Éditions",
      description: data.editionsIndex.intro,
      activeSlug: "editions",
      bodyHtml: editionsIndex.render(data),
    })
  );

  writePage(
    "editions/1ere-edition",
    renderLayout(data, {
      title: "1ère édition (2025)",
      description: data.edition1.sousTitre,
      activeSlug: "editions/1ere-edition",
      bodyHtml: edition1.render(data),
    })
  );

  writePage(
    "editions/2eme-edition",
    renderLayout(data, {
      title: "2ème édition (2026)",
      description: "Le palmarès, le jury et le déroulé de la 2ème édition, 08 août 2026.",
      activeSlug: "editions/2eme-edition",
      bodyHtml: edition2.render(data),
    })
  );

  writePage(
    "editions/3eme-edition",
    renderLayout(data, {
      title: "3ème édition (mars 2027)",
      description: data.edition3.teaser.accroche,
      activeSlug: "editions/3eme-edition",
      bodyHtml: edition3.render(data),
    })
  );

  writePage(
    "candidature",
    renderLayout(data, {
      title: "Candidature",
      description: data.candidature.sousTitre,
      activeSlug: "candidature",
      bodyHtml: candidature.render(data),
    })
  );

  writePage(
    "partenaires",
    renderLayout(data, {
      title: "Partenaires",
      description: "Les entreprises et institutions qui soutiennent Deux Minutes Pour Convaincre, et comment devenir partenaire de la 3ème édition.",
      activeSlug: "partenaires",
      bodyHtml: partenaires.render(data),
    })
  );

  writePage(
    "partenaires/sponsoring",
    renderLayout(data, {
      title: "Nos offres de sponsoring",
      description: data.sponsoring.sousTitre,
      activeSlug: "partenaires",
      bodyHtml: sponsoring.render(data),
    })
  );

  writePage(
    "temoignage",
    renderLayout(data, {
      title: "Laisser un témoignage",
      description: "Candidat, finaliste, spectateur ou partenaire : partagez votre expérience de Deux Minutes Pour Convaincre.",
      activeSlug: "impact",
      bodyHtml: temoignage.render(data),
    })
  );

  writePage(
    "impact",
    renderLayout(data, {
      title: "Notre impact",
      description: data.impact.hero.sousTitre,
      activeSlug: "impact",
      bodyHtml: impact.render(data),
    })
  );

  writePage(
    "actualites",
    renderLayout(data, {
      title: "Actualités",
      description: data.actualites.intro,
      activeSlug: "actualites",
      bodyHtml: actualites.render(data),
    })
  );

  writePage(
    "qui-sommes-nous",
    renderLayout(data, {
      title: "Qui sommes-nous ?",
      description: data.quiSommesNous.intro,
      activeSlug: "qui-sommes-nous",
      bodyHtml: quiSommesNous.render(data),
    })
  );

  writePage(
    "faq",
    renderLayout(data, {
      title: "Questions fréquentes",
      description: data.faq.sousTitre,
      activeSlug: "faq",
      bodyHtml: faq.render(data),
    })
  );

  writePage(
    "soutenir",
    renderLayout(data, {
      title: "Soutenir l'événement",
      description: data.soutenir.sousTitre,
      activeSlug: "soutenir",
      bodyHtml: soutenir.render(data),
    })
  );

  writePage(
    "soutenir/merci",
    renderLayout(data, {
      title: "Merci pour votre soutien",
      description: "Merci pour votre don en soutien à Deux Minutes Pour Convaincre.",
      robots: "noindex, nofollow",
      activeSlug: "soutenir",
      bodyHtml: soutenirMerci.render(),
    })
  );

  // Vote « Coup de cœur du public » : absent du menu ; indexé seulement une fois les finalistes annoncés.
  // Pendant la pause de la 3ème édition, la page affiche un simple avis (aucune date) et sort du plan du site.
  const vote = require("./pages/vote.js");
  const voteEnPause = require("./pause").actif();
  const voteVisible = data.vote.finalistes.length && !voteEnPause;
  writePage(
    "vote",
    renderLayout(data, {
      title: "Vote Coup de cœur du public",
      activeSlug: "vote",
      description: voteEnPause ? "Le vote Coup de cœur du public de Deux Minutes Pour Convaincre." : `Votez gratuitement pour votre finaliste préféré de Deux Minutes Pour Convaincre, une voix par jour jusqu'au ${data.vote.fermetureTexte}.`,
      robots: voteVisible ? "" : "noindex, nofollow",
      styles: voteEnPause ? [] : ["/assets/css/vote.css"],
      scripts: voteEnPause ? [] : ["/assets/js/vote.js"],
      bodyHtml: voteEnPause
        ? `<section class="page-hero"><div class="container"><p class="eyebrow">Coup de cœur du public</p><h1>Le vote du public</h1><p class="page-hero-lead">Le vote Coup de cœur du public ouvrira lors de la 3ème édition, une fois les finalistes annoncés. Suivez-nous sur nos réseaux pour ne pas le manquer.</p><p><a class="btn btn-primary" href="/editions/3eme-edition/">Découvrir la 3ème édition</a></p></div></section>`
        : vote.render(data),
    })
  );
  if (!voteVisible) pagesEcrites.pop(); // pas dans le plan du site avant l'annonce des finalistes (ni pendant la pause)

  // Billetterie : pages en noindex, absentes du menu et du plan du site.
  const billetterie = require("./pages/billetterie.js");
  const outil = { activeSlug: "billetterie", robots: "noindex, nofollow", styles: ["/assets/css/billetterie.css"], scripts: ["/assets/js/billetterie.js"] };
  writePage("billetterie", renderLayout(data, { ...outil, jsonLd: evenement ? [evenement] : [], title: "Billetterie", description: `Billetterie de la grande finale, ${data.billetterie.evenement.date}.`, bodyHtml: billetterie.vente(data) }));
  writePage("billetterie/merci", renderLayout(data, { ...outil, title: "Vos billets", description: "Confirmation de votre achat de billets.", bodyHtml: billetterie.merci() }));
  writePage("billetterie/retrouver", renderLayout(data, { ...outil, title: "Retrouver mes billets", description: "Recevez à nouveau vos billets par e-mail.", bodyHtml: billetterie.retrouver() }));
  writePage("billet", renderLayout(data, { ...outil, title: "Votre billet", description: "Votre billet pour la grande finale.", bodyHtml: billetterie.billet() }));
  writePage("espace-billetterie", renderLayout(data, { ...outil, bare: true, title: "Espace billetterie", description: "Espace billetterie.", bodyHtml: billetterie.espace(data) }));
  writePage("controle", renderLayout(data, { ...outil, bare: true, scripts: ["/assets/js/vendor/jsQR.js", ...outil.scripts], title: "Contrôle des billets", description: "Contrôle des billets.", bodyHtml: billetterie.controle() }));

  for (const [slug, title] of [
    ["mentions-legales", "Mentions légales"],
    ["confidentialite", "Politique de confidentialité"],
    ["cgu", "Conditions générales d'utilisation"],
    ["conditions-de-vente", "Conditions générales de vente"],
  ]) {
    const pageContent = data.legalPages[slug];
    writePage(
      slug,
      renderLayout(data, {
        title,
        description: {
          "mentions-legales": "Mentions légales du site Deux Minutes Pour Convaincre : éditeur, directrice de la publication, hébergeur et propriété intellectuelle.",
          confidentialite: "Comment La Muse Éloquente collecte, utilise et protège vos données sur le site Deux Minutes Pour Convaincre, et comment exercer vos droits.",
          cgu: "Conditions générales d'utilisation du site Deux Minutes Pour Convaincre : accès, candidature, contenus transmis et responsabilité.",
          "conditions-de-vente": "Conditions générales de vente des billets de la grande finale de Deux Minutes Pour Convaincre : paiement, billets nominatifs, remboursement, accès.",
        }[slug] || title,
        activeSlug: slug,
        bodyHtml: pageContent
          ? legal.renderLegalContent(title, pageContent)
          : legal.renderLegalPage(title),
      })
    );
  }

  // Page d'erreur 404 (servie par Netlify pour toute adresse inexistante), hors plan du site.
  fs.writeFileSync(path.join(PUBLIC_DIR, "404.html"), renderLayout(data, {
    title: "Page introuvable",
    description: "Cette page n'existe pas ou a été déplacée.",
    robots: "noindex",
    bodyHtml: `
<section class="page-hero page-erreur">
  <div class="container">
    <p class="eyebrow">Erreur 404</p>
    <h1>Cette page est restée sans voix.</h1>
    <p class="page-hero-lead">L'adresse que vous avez suivie n'existe pas ou a été déplacée. Reprenons la parole là où tout se joue.</p>
    <div class="page-erreur-actions">
      <a href="/" class="btn btn-primary btn-lg">Retour à l'accueil</a>
      <a href="/editions/3eme-edition/" class="btn btn-outline btn-lg">La 3ème édition</a>
      <a href="/candidature/" class="btn btn-outline btn-lg">Candidater</a>
    </div>
  </div>
</section>`,
  }).split("__URL_PAGE__").join(`${SITE_URL}/404.html`).replace(/[\s\S]*/, (h) => require("./pause").transformer(h, "404")), "utf8");
  console.log("  ✓ 404.html");

  copyDir(ASSETS_DIR, path.join(PUBLIC_DIR, "assets"));
  console.log("  ✓ assets/");

  // Plan du site et consignes pour les moteurs de recherche
  const jour = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pagesEcrites.map((u) => `  <url><loc>${u}</loc><lastmod>${jour}</lastmod></url>`).join("\n") + `\n</urlset>\n`);
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /billet/\nDisallow: /billetterie/merci/\nDisallow: /espace-billetterie/\nDisallow: /controle/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  fs.copyFileSync(path.join(ASSETS_DIR, "img/icones/favicon.ico"), path.join(PUBLIC_DIR, "favicon.ico"));
  console.log("  ✓ sitemap.xml, robots.txt, favicon.ico");
  console.log("Build complete → public/");
}

main();
