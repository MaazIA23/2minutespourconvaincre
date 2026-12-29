(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var navToggle = document.getElementById("nav-toggle");
  var mainNav = document.getElementById("main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll(".has-dropdown > a").forEach(function (link) {
    var caret = link.querySelector(".dropdown-caret");
    if (!caret) return;
    caret.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      link.parentElement.classList.toggle("is-open");
    });
  });

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 80px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
    // Safety net for genuine edge cases only (e.g. a browser/automation quirk
    // where the observer misses a fast jump) — long enough to never fire
    // during normal scrolling, so it doesn't defeat the progressive reveal.
    window.setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }, 15000);
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Titre du hero qui tourne entre plusieurs accroches */
  (function () {
    var rotator = document.getElementById("hero-rotator");
    if (!rotator) return;
    var phrases = Array.prototype.slice.call(rotator.querySelectorAll(".hero-rotator-phrase"));
    if (phrases.length < 2) return;
    var index = 0;
    window.setInterval(function () {
      var current = phrases[index];
      current.classList.add("is-fading");
      window.setTimeout(function () {
        current.classList.remove("is-active", "is-fading");
        index = (index + 1) % phrases.length;
        phrases[index].classList.add("is-active");
      }, 350);
    }, 3800);
  })();

  /* Countdown vers la date de l'évènement (hero accueil) */
  (function () {
    var el = document.getElementById("hero-countdown");
    if (!el || !el.dataset.target) return;
    var target = new Date(el.dataset.target).getTime();
    if (isNaN(target)) return;
    var daysEl = el.querySelector('[data-unit="days"]');
    var hoursEl = el.querySelector('[data-unit="hours"]');
    var minutesEl = el.querySelector('[data-unit="minutes"]');
    var secondsEl = el.querySelector('[data-unit="seconds"]');
    function pad(n) { return String(n).padStart(2, "0"); }
    function tick() {
      var diff = Math.max(0, target - Date.now());
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var minutes = Math.floor((diff % 3600000) / 60000);
      var seconds = Math.floor((diff % 60000) / 1000);
      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minutesEl) minutesEl.textContent = pad(minutes);
      if (secondsEl) secondsEl.textContent = pad(seconds);
    }
    tick();
    window.setInterval(tick, 1000);
  })();

  /* Animation de comptage pour les chiffres clés (.stat-value) au scroll */
  (function () {
    var statEls = document.querySelectorAll(".stat-value");
    if (!statEls.length) return;

    function parseStat(text) {
      var i = 0;
      while (i < text.length && !/\d/.test(text[i])) i++;
      var prefix = text.slice(0, i);
      var j = i;
      while (j < text.length) {
        var ch = text[j];
        if (/\d/.test(ch)) { j++; continue; }
        if ((ch === "." || ch === "," || ch === " ") && /\d/.test(text[j + 1] || "")) { j++; continue; }
        break;
      }
      var core = text.slice(i, j);
      var suffix = text.slice(j);
      var digitsOnly = core.replace(/[^\d]/g, "");
      var sep = null;
      for (var k = 0; k < core.length; k++) {
        if (!/\d/.test(core[k])) { sep = core[k]; break; }
      }
      return { prefix: prefix, suffix: suffix, target: parseInt(digitsOnly, 10) || 0, sep: sep, padLen: digitsOnly.length };
    }

    function formatNumber(value, sep, padLen) {
      var s = String(value);
      if (padLen && s.length < padLen) s = "0".repeat(padLen - s.length) + s;
      if (!sep) return s;
      var out = "", count = 0;
      for (var i = s.length - 1; i >= 0; i--) {
        out = s[i] + out;
        count++;
        if (count % 3 === 0 && i !== 0) out = sep + out;
      }
      return out;
    }

    function animateStat(el) {
      var data = parseStat(el.textContent.trim());
      if (!data.target) return;
      var duration = 1400, start = null;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = data.prefix + formatNumber(Math.round(data.target * eased), data.sep, data.padLen) + data.suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if ("IntersectionObserver" in window) {
      var statObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateStat(entry.target);
              statObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      statEls.forEach(function (el) { statObserver.observe(el); });
    }
  })();

  /* Lightbox for gallery-style images (galerie, événements associés) */
  (function () {
    var groups = [];
    var containerGroupIndex = [];
    document.querySelectorAll(".galerie-grid, .associated-photos, .candidature-photos").forEach(function (container) {
      var imgs = Array.prototype.slice.call(container.querySelectorAll("img"));
      if (!imgs.length) return;
      var group = imgs.map(function (img) { return { src: img.currentSrc || img.src, alt: img.alt || "" }; });
      groups.push(group);
      var groupIndex = groups.length - 1;
      containerGroupIndex.push({ container: container, groupIndex: groupIndex });
      imgs.forEach(function (img, i) {
        img.classList.add("lightbox-trigger");
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", "Agrandir la photo");
        function open() { openLightbox(groupIndex, i); }
        img.addEventListener("click", open);
        img.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
        });
      });
    });

    if (!groups.length) return;

    var overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.innerHTML =
      '<button class="lightbox-close" aria-label="Fermer">✕</button>' +
      '<button class="lightbox-prev" aria-label="Photo précédente">‹</button>' +
      '<figure class="lightbox-figure"><img alt=""><figcaption></figcaption></figure>' +
      '<button class="lightbox-next" aria-label="Photo suivante">›</button>';
    document.body.appendChild(overlay);

    var imgEl = overlay.querySelector("img");
    var captionEl = overlay.querySelector("figcaption");
    var current = { group: 0, index: 0 };

    function render() {
      var item = groups[current.group][current.index];
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      captionEl.textContent = item.alt;
    }
    function openLightbox(g, i) {
      current.group = g;
      current.index = i;
      render();
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }
    function closeLightbox() {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    containerGroupIndex.forEach(function (entry) {
      var moreBtn = entry.container.nextElementSibling;
      if (!moreBtn || !moreBtn.classList.contains("associated-photos-more")) return;
      moreBtn.addEventListener("click", function () { openLightbox(entry.groupIndex, 0); });
    });
    function step(delta) {
      var group = groups[current.group];
      current.index = (current.index + delta + group.length) % group.length;
      render();
    }

    overlay.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    overlay.querySelector(".lightbox-prev").addEventListener("click", function () { step(-1); });
    overlay.querySelector(".lightbox-next").addEventListener("click", function () { step(1); });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!overlay.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  })();

  /* Carrousel témoignages : défile tout seul, mais reste swipable/glissable
     à la souris ou au doigt — l'utilisateur reprend la main dès qu'il
     touche le carrousel, l'auto-scroll reprend après une pause. */
  document.querySelectorAll(".temoignages-marquee").forEach(function (container) {
    var track = container.querySelector(".temoignages-marquee-track");
    if (!track) return;

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var paused = false;
    var resumeTimer = null;
    var half = track.scrollWidth / 2;
    window.addEventListener("resize", function () { half = track.scrollWidth / 2; });

    function pause() {
      paused = true;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    }
    function scheduleResume() {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(function () { paused = false; }, 2500);
    }

    container.addEventListener("mouseenter", pause);
    container.addEventListener("mouseleave", function () { paused = false; });
    container.addEventListener("touchstart", pause, { passive: true });
    container.addEventListener("touchend", scheduleResume, { passive: true });
    container.addEventListener("pointerdown", pause);
    container.addEventListener("pointerup", scheduleResume);

    // Boucle infinie : le contenu est dupliqué une fois, on revient
    // discrètement au début dès qu'on atteint la moitié du parcours.
    container.addEventListener("scroll", function () {
      if (half > 0 && container.scrollLeft >= half) {
        container.scrollLeft -= half;
      }
    });

    if (reduceMotion || !half) return;

    function step() {
      if (!paused) container.scrollLeft += 0.6;
      window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  });

  /* Accordéon FAQ */
  document.querySelectorAll(".faq-question").forEach(function (btn) {
    var item = btn.closest(".faq-item");
    var answer = item.querySelector(".faq-answer");
    btn.addEventListener("click", function () {
      var isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
      answer.style.maxHeight = isOpen ? answer.scrollHeight + "px" : null;
    });
  });

  /* "Lire la suite" pour les témoignages trop longs (déséquilibre visuel entre cartes) */
  document.querySelectorAll(".temoignage-readmore").forEach(function (btn) {
    var quote = btn.previousElementSibling;
    if (!quote || quote.tagName !== "BLOCKQUOTE") return;
    btn.addEventListener("click", function () {
      var expanded = quote.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", String(expanded));
      btn.textContent = expanded ? "Voir moins ↑" : "Lire la suite →";
    });
  });

  /* "Lire la suite" pour les récits de finalistes (palmarès) */
  document.querySelectorAll(".palmares-readmore").forEach(function (btn) {
    var recit = btn.previousElementSibling;
    if (!recit || !recit.classList.contains("palmares-recit")) return;
    btn.addEventListener("click", function () {
      var expanded = recit.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", String(expanded));
      btn.textContent = expanded ? "Voir moins ↑" : "Lire la suite →";
    });
  });

  /* Cartes jury : au tactile (pas de survol), un tap révèle le nom/titre, un tap ailleurs le masque */
  (function () {
    var cards = document.querySelectorAll(".jury-card");
    if (!cards.length) return;
    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        var wasActive = card.classList.contains("is-active");
        cards.forEach(function (c) {
          c.classList.remove("is-active");
        });
        if (!wasActive) card.classList.add("is-active");
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".jury-card")) {
        cards.forEach(function (c) {
          c.classList.remove("is-active");
        });
      }
    });
  })();

  /* Formulaire de soutien (page /soutenir/) : 1. choix de ce qu'on soutient, 2. nombre ou montant, 3. coordonnées ; total en direct, paiement FedaPay */
  (function () {
    var form = document.getElementById("don-form");
    var cfgEl = document.getElementById("soutien-config");
    if (!form || !cfgEl) return;
    var cfg = JSON.parse(cfgEl.textContent);
    var note = document.getElementById("don-note");
    var submitBtn = document.getElementById("don-submit");
    var totalEl = document.getElementById("don-total");
    var phraseEl = document.getElementById("don-phrase");
    var montantLibre = document.getElementById("don-montant");
    var suite = document.getElementById("soutien-suite");
    var coordonnees = document.getElementById("soutien-coordonnees");
    var type = null;
    var quantite = 0;
    var fmt = function (n) { return n.toLocaleString("fr-FR").replace(/ |\s/g, " "); };

    function montant() {
      if (!type) return 0;
      if (cfg[type].prix) return quantite > 0 ? quantite * cfg[type].prix : 0;
      var m = montantLibre ? parseInt(montantLibre.value, 10) : 0;
      return m >= cfg.min ? m : 0;
    }
    function maj() {
      var m = montant();
      totalEl.textContent = m ? fmt(m) : "—";
      var phrase = "";
      if (type && cfg[type].prix) {
        var o = cfg[type];
        phrase = quantite ? o.phrase.replace("{n}", "<strong>" + quantite + " " + (quantite > 1 ? o.unites : o.unite) + "</strong>") : "Choisissez un nombre.";
      } else if (type) {
        phrase = m ? cfg[type].phrase : "Indiquez un montant d'au moins " + fmt(cfg.min) + " FCFA.";
      }
      phraseEl.innerHTML = phrase;
      submitBtn.textContent = m ? cfg.cta + " · " + fmt(m) + " FCFA" : cfg.cta;
      coordonnees.hidden = !m;
    }
    function remiseAZero(detail) {
      detail.querySelectorAll(".soutien-q").forEach(function (b) { b.classList.remove("is-active"); });
      detail.querySelectorAll("input").forEach(function (i) { i.value = ""; });
    }
    function choisir(nouveau) {
      type = nouveau;
      quantite = 0;
      note.textContent = "";
      form.querySelectorAll(".soutien-choix").forEach(function (c) {
        c.classList.toggle("is-active", c.getAttribute("data-option") === type);
      });
      form.querySelectorAll(".soutien-detail").forEach(function (d) {
        var actif = d.getAttribute("data-detail") === type;
        d.hidden = !actif;
        remiseAZero(d);
      });
      suite.hidden = false;
      maj();
      var champ = form.querySelector('.soutien-detail[data-detail="' + type + '"] input#don-montant');
      if (champ) champ.focus({ preventScroll: true });
    }

    form.querySelectorAll('input[name="soutien-type"]').forEach(function (r) {
      r.addEventListener("change", function () { if (r.checked) choisir(r.value); });
    });
    form.querySelectorAll(".soutien-detail").forEach(function (detail) {
      var cle = detail.getAttribute("data-detail");
      detail.querySelectorAll(".soutien-q").forEach(function (btn) {
        btn.addEventListener("click", function () {
          quantite = parseInt(btn.getAttribute("data-q"), 10);
          detail.querySelectorAll(".soutien-q").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
          var autre = detail.querySelector("[data-autre]");
          if (autre) autre.value = "";
          maj();
        });
      });
      var autre = detail.querySelector("[data-autre]");
      if (autre) {
        autre.addEventListener("input", function () {
          var v = parseInt(autre.value, 10);
          quantite = v > 0 ? Math.min(v, cfg[cle].max) : 0;
          detail.querySelectorAll(".soutien-q").forEach(function (b) { b.classList.remove("is-active"); });
          maj();
        });
      }
    });
    if (montantLibre) montantLibre.addEventListener("input", maj);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var m = montant();
      if (!m) {
        note.textContent = !type ? "Merci de choisir ce que vous souhaitez soutenir." : cfg[type].prix ? "Merci de choisir un nombre." : "Merci d'indiquer un montant d'au moins " + fmt(cfg.min) + " FCFA.";
        return;
      }
      if (!form.checkValidity()) {
        note.textContent = "Merci d'indiquer votre prénom, votre nom et une adresse e-mail valide.";
        return;
      }
      submitBtn.disabled = true;
      note.textContent = "Redirection vers le paiement sécurisé…";
      fetch("/.netlify/functions/create-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: type,
          quantite: cfg[type].prix ? quantite : null,
          amount: cfg[type].prix ? null : m,
          prenom: document.getElementById("don-prenom").value,
          nom: document.getElementById("don-nom").value,
          email: document.getElementById("don-email").value,
          organisation: document.getElementById("don-organisation").value,
        }),
      })
        .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
        .then(function (result) {
          if (result.ok && result.data.url) {
            window.location.href = result.data.url;
          } else {
            note.textContent = (result.data && result.data.error) || "Une erreur est survenue. Merci de réessayer.";
            submitBtn.disabled = false;
          }
        })
        .catch(function () {
          note.textContent = "Impossible de contacter le service de paiement. Merci de réessayer.";
          submitBtn.disabled = false;
        });
    });
  })();

  /* Page de remerciement du don : personnalise le titre si un prénom est fourni */
  (function () {
    var title = document.getElementById("merci-title");
    if (!title) return;
    var params = new URLSearchParams(window.location.search);
    var prenom = params.get("prenom");
    if (prenom) title.textContent = "Merci " + prenom + " !";
  })();

  /* Bouton "remonter en haut" qui apparaît après un certain scroll */
  (function () {
    var btn = document.getElementById("back-to-top");
    if (!btn) return;
    function toggle() {
      btn.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6);
    }
    toggle();
    window.addEventListener("scroll", toggle, { passive: true });
    btn.addEventListener("click", function () {
      var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  })();

  ["contact-form", "notify-form"].forEach(function (id) {
    var form = document.getElementById(id);
    var note = document.getElementById("form-note");
    if (form && note) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          note.textContent = "Merci de renseigner les champs obligatoires avec une adresse e-mail valide.";
          return;
        }
        note.textContent = "Merci ! Votre demande a bien été enregistrée, nous revenons vers vous rapidement.";
        form.reset();
      });
    }
  });

  /* Candidature : liste d'attente avant l'ouverture, puis étape 1 (le pass) et étape 2 (le formulaire,
     prérempli à partir du pass reçu dans l'adresse ?pass=…), puis clôture. */
  (function () {
    var gate = document.getElementById("formulaire");
    var before = document.getElementById("candidature-avant-ouverture");
    var etape1 = document.getElementById("candidature-etape1");
    var etape2 = document.getElementById("candidature-formulaire-ouvert");
    var close = document.getElementById("candidature-close");
    if (!gate || !before || !etape1 || !etape2 || !close) return;
    var pass = new URLSearchParams(location.search).get("pass") || "";
    var maintenant = new Date();
    if (/^[0-9a-f]{24}$/.test(pass)) { before.hidden = true; etape2.hidden = false; chargerPass(pass); return; }
    if (maintenant < new Date(gate.dataset.openDate)) {
      // Mode test de la billetterie (« candidats ») : la page s'ouvre comme pendant l'avant-première.
      fetch("/.netlify/functions/billetterie-infos").then(function (res) { return res.json(); }).then(function (d) {
        if (!d || !d.test || d.periode !== "candidats") return;
        before.hidden = true; etape1.hidden = false;
        document.getElementById("candidature-test").hidden = false;
      }).catch(function () {});
      return;
    }
    before.hidden = true;
    if (maintenant > new Date(gate.dataset.closeDate)) close.hidden = false; else etape1.hidden = false;

    function chargerPass(id) {
      var texte = document.getElementById("candidature-pass-texte");
      var form = document.getElementById("candidature-form");
      var note = document.getElementById("form-note");
      var bouton = document.getElementById("cand-envoyer");
      var api = "/.netlify/functions/candidature";
      // Bouton vers le groupe WhatsApp des candidats (lien fourni par le serveur, réservé aux détenteurs du pass).
      function lienGroupe(url) {
        if (!url || !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(url) || document.getElementById("candidature-groupe")) return;
        var p = document.createElement("p");
        p.id = "candidature-groupe"; p.className = "billetterie-actions"; p.style.marginTop = "1rem";
        p.innerHTML = 'Rejoignez le groupe WhatsApp des candidats : toutes les informations de l\'édition y sont partagées en priorité.<br><a class="btn btn-primary" style="margin-top:.6rem" target="_blank" rel="noopener" href="' + url + '">Rejoindre le groupe WhatsApp</a>';
        texte.insertAdjacentElement("afterend", p);
      }
      var groupe = null;
      fetch(api + "?pass=" + id).then(function (res) { return res.json().then(function (d) { d._ok = res.ok; return d; }); }).then(function (d) {
        if (!d._ok) { texte.innerHTML = (d.error || "Pass introuvable.") + " Si vous venez de payer, patientez quelques instants puis rechargez la page, ou écrivez-nous à <a href=\"mailto:contact@2minpourconvaincre.com\">contact@2minpourconvaincre.com</a>."; return; }
        if (d.statut === "deposee") { texte.textContent = "Votre candidature a bien été déposée, merci " + d.prenom + " ! Un e-mail de confirmation vous a été envoyé à " + d.email + "."; lienGroupe(d.groupe); return; }
        if (!d.ouverte) { texte.textContent = "Les candidatures sont closes depuis le " + d.fermeture + ". Votre pass reste valable pour la grande finale."; return; }
        texte.textContent = "Votre pass " + d.categorie + " est confirmé, merci " + d.prenom + " ! Vérifiez vos informations, puis ajoutez le lien de votre vidéo.";
        groupe = d.groupe;
        document.getElementById("cand-nom").value = d.nom;
        document.getElementById("cand-prenom").value = d.prenom;
        document.getElementById("cand-email").value = d.email;
        document.getElementById("cand-phone").value = d.whatsapp;
        document.getElementById("cand-fonction").value = d.fonction || "";
        form.hidden = false;
      }).catch(function () { texte.textContent = "Connexion impossible. Vérifiez votre réseau, puis rechargez la page."; });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { note.textContent = "Merci d'indiquer votre âge (de 18 à 30 ans), votre pays de résidence, votre fonction, le lien complet de votre vidéo (https://…) et d'accepter les conditions d'utilisation."; return; }
        bouton.disabled = true;
        note.textContent = "Envoi de votre candidature…";
        fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          pass: id, age: document.getElementById("cand-age").value, fonction: document.getElementById("cand-fonction").value, pays: document.getElementById("cand-pays").value, videoUrl: document.getElementById("cand-video").value,
        }) }).then(function (res) { return res.json().then(function (d) { d._ok = res.ok; return d; }); }).then(function (d) {
          if (!d._ok) { note.textContent = d.error || "Votre envoi n'a pas pu aboutir. Merci de réessayer dans quelques instants."; bouton.disabled = false; return; }
          form.hidden = true;
          texte.textContent = "Merci " + d.prenom + ", votre candidature est bien envoyée ! Un e-mail de confirmation vous attend à " + d.email + ". Nous reviendrons vers vous à l'issue de la présélection.";
          lienGroupe(d.groupe || groupe);
          texte.scrollIntoView({ behavior: "smooth", block: "center" });
        }).catch(function () { note.textContent = "Connexion impossible. Vérifiez votre réseau, puis réessayez."; bouton.disabled = false; });
      });
    }
  })();

  /* Formulaires branchés sur Netlify Forms : soumission réelle (visible dans
     l'onglet Forms du dashboard Netlify, avec notification email possible). */
  /* Liste d'attente : on garde en mémoire, sur cet appareil, les adresses déjà
     inscrites pour afficher un message clair si la personne se réinscrit. */
  var CLE_LISTE_ATTENTE = "2mpc-liste-attente";
  function adressesInscrites() {
    try { return JSON.parse(localStorage.getItem(CLE_LISTE_ATTENTE)) || []; } catch (err) { return []; }
  }
  function memoriserAdresse(email) {
    try {
      var liste = adressesInscrites();
      if (liste.indexOf(email) === -1) liste.push(email);
      localStorage.setItem(CLE_LISTE_ATTENTE, JSON.stringify(liste));
    } catch (err) {}
  }

  function wireNetlifyForm(formId, noteId, successMessage) {
    var form = document.getElementById(formId);
    var note = document.getElementById(noteId);
    if (!form || !note) return;
    var listeAttente = form.getAttribute("name") === "liste-attente-candidature";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        note.textContent = "Merci de vérifier les champs obligatoires : une adresse e-mail valide et, si demandé, un numéro avec l'indicatif du pays (ex. +229), et les cases à cocher.";
        return;
      }
      var champEmail = form.querySelector('input[name="email"]');
      var email = champEmail ? champEmail.value.trim().toLowerCase() : "";
      if (listeAttente && email && adressesInscrites().indexOf(email) !== -1) {
        note.textContent = "Vous êtes déjà inscrit(e) sur la liste d'attente avec cette adresse e-mail. Nous vous préviendrons dès l'ouverture des candidatures.";
        return;
      }
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          if (listeAttente && email) memoriserAdresse(email);
          note.textContent = successMessage;
          form.reset();
        })
        .catch(function () {
          note.textContent = listeAttente
            ? "Votre inscription n'a pas pu être enregistrée. Si vous vous êtes déjà inscrit(e) avec cette adresse e-mail, votre place est bien réservée : inutile de recommencer. Sinon, merci de réessayer dans quelques instants ou de nous écrire à contact@2minpourconvaincre.com."
            : "Votre envoi n'a pas pu aboutir. Merci de réessayer dans quelques instants ou de nous écrire à contact@2minpourconvaincre.com.";
        });
    });
  }

  wireNetlifyForm("waitlist-form-e3", "waitlist-e3-note", "Merci ! Vous êtes inscrit(e). Un e-mail de confirmation vient de vous être envoyé, et nous vous préviendrons le jour de l'ouverture.");
  wireNetlifyForm("waitlist-form-accueil", "waitlist-accueil-note", "Merci ! Vous êtes inscrit(e). Un e-mail de confirmation vient de vous être envoyé, et nous vous préviendrons le jour de l'ouverture.");
  wireNetlifyForm("waitlist-form", "waitlist-form-note", "Merci ! Vous êtes inscrit(e) sur la liste d'attente, nous vous préviendrons dès l'ouverture des candidatures.");
  wireNetlifyForm("partenaire-form", "form-note", "Merci ! Votre demande a bien été enregistrée, nous revenons vers vous rapidement.");
  wireNetlifyForm("temoignage-form", "temoignage-note", "Merci pour votre témoignage ! Il sera publié après validation par l'équipe.");
})();

/* Accueil : sur téléphone, le bouton WhatsApp flottant apparaît une fois le bandeau d'accueil dépassé. */
(function () {
  var hero = document.querySelector(".hero-split");
  if (!hero) return;
  document.body.classList.add("has-hero-split");
  function maj() { document.body.classList.toggle("is-past-hero", window.scrollY > hero.offsetHeight * 0.5); }
  window.addEventListener("scroll", maj, { passive: true });
  maj();
})();

/* Accueil : la liste d'attente et le compte à rebours disparaissent une fois les candidatures ouvertes. */
(function () {
  document.querySelectorAll("[data-masquer-apres]").forEach(function (bloc) {
    var date = new Date(bloc.getAttribute("data-masquer-apres") + "+01:00");
    if (!isNaN(date) && Date.now() >= date.getTime()) bloc.hidden = true;
  });
})();

/* Apparitions douces au défilement, fil doré, compteurs et en-tête (accueil). */
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  // Les anciens blocs « .reveal » adoptent les nouvelles apparitions, échelonnées entre voisins.
  document.querySelectorAll(".reveal").forEach(function (el) {
    el.classList.remove("reveal");
    el.setAttribute("data-reveal", "");
    var rang = 0, prec = el.previousElementSibling;
    while (prec && rang < 4) { if (prec.hasAttribute("data-reveal")) rang++; prec = prec.previousElementSibling; }
    if (rang && !el.style.getPropertyValue("--delai")) el.style.setProperty("--delai", (rang * 0.1).toFixed(2) + "s");
  });
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cibles = document.querySelectorAll("[data-reveal], .acc-fil");
  if (reduit || !("IntersectionObserver" in window)) {
    cibles.forEach(function (el) { el.classList.add("est-visible"); });
  } else {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("est-visible"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    cibles.forEach(function (el) { io.observe(el); });
    window.addEventListener("beforeprint", function () { cibles.forEach(function (el) { el.classList.add("est-visible"); }); });
  }

  // Compteurs : « 24 », « 300 », « +10M » comptent depuis zéro.
  var compteurs = document.querySelectorAll("[data-compteur]");
  if (!reduit && "IntersectionObserver" in window) {
    var ioc = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        ioc.unobserve(e.target);
        var el = e.target, final = el.textContent, m = final.match(/^(\D*)(\d+)(\D*)$/);
        if (!m) return;
        var cible = +m[2], debut = performance.now(), duree = 1500;
        (function pas(t) {
          var k = Math.min(1, (t - debut) / duree), v = Math.round(cible * (1 - Math.pow(1 - k, 3)));
          el.textContent = m[1] + v + m[3];
          if (k < 1) requestAnimationFrame(pas); else el.textContent = final;
        })(debut);
      });
    }, { threshold: 0.6 });
    compteurs.forEach(function (el) { ioc.observe(el); });
  }

  // En-tête : ombre légère dès qu'on défile.
  var entete = document.getElementById("site-header");
  function surDefilement() { if (entete) entete.classList.toggle("est-defile", window.scrollY > 8); }
  surDefilement();
  window.addEventListener("scroll", surDefilement, { passive: true });

})();

/* Bandeau cookies (RGPD) : rien d'autre que l'essentiel avant le choix de l'internaute.
   Choix par catégorie (mesure d'audience, vidéos), gardé six mois dans le navigateur,
   modifiable à tout moment par « Gérer les cookies » (pied de page). */
(function () {
  var bandeau = document.getElementById("cookies");
  if (!bandeau) return;
  var CLE = "2mpc-consentement";
  var choixBloc = document.getElementById("cookies-choix");
  var caseMesure = document.getElementById("cookies-mesure");
  var caseVideos = document.getElementById("cookies-videos");
  var btnPerso = document.getElementById("cookies-personnaliser");
  var btnEnregistrer = document.getElementById("cookies-enregistrer");
  try { localStorage.removeItem("2mpc-cookies"); } catch (e) {}
  function lire() { return window.lireConsentement ? window.lireConsentement() : null; }
  function effacerCookiesMesure() {
    document.cookie.split(";").forEach(function (c) {
      var nom = c.split("=")[0].trim();
      if (/^_ga/.test(nom)) {
        var domaine = location.hostname.replace(/^www\./, "");
        ["", "; domain=" + domaine, "; domain=." + domaine].forEach(function (d) {
          document.cookie = nom + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
        });
      }
    });
  }
  function personnaliser(ouvert) {
    choixBloc.hidden = !ouvert;
    btnPerso.hidden = ouvert;
    btnEnregistrer.hidden = !ouvert;
  }
  function montrer() {
    var c = lire();
    caseMesure.checked = !!(c && c.mesure);
    caseVideos.checked = !!(c && c.videos);
    personnaliser(false);
    bandeau.hidden = false;
    requestAnimationFrame(function () { bandeau.classList.add("est-visible"); });
  }
  function cacher() { bandeau.classList.remove("est-visible"); bandeau.hidden = true; }
  function enregistrer(mesure, videos) {
    var avant = lire();
    try { localStorage.setItem(CLE, JSON.stringify({ mesure: mesure, videos: videos, date: Date.now() })); } catch (e) {}
    cacher();
    if (mesure && window.chargerMesureAudience) window.chargerMesureAudience();
    if (videos) chargerVideos();
    var retrait = avant && ((avant.mesure && !mesure) || (avant.videos && !videos));
    if (!mesure) effacerCookiesMesure();
    if (retrait) location.reload();
  }
  bandeau.querySelectorAll("[data-cookies]").forEach(function (b) {
    b.addEventListener("click", function () {
      var tout = b.getAttribute("data-cookies") === "tout";
      enregistrer(tout, tout);
    });
  });
  btnPerso.addEventListener("click", function () { personnaliser(true); caseMesure.focus(); });
  btnEnregistrer.addEventListener("click", function () { enregistrer(caseMesure.checked, caseVideos.checked); });
  document.querySelectorAll("#gerer-cookies, [data-ouvrir-cookies]").forEach(function (b) { b.addEventListener("click", montrer); });

  /* Vidéos YouTube : chargées seulement avec l'accord « Vidéos », ou au clic sur « Regarder la vidéo ». */
  function chargerVideo(bloc, lecture) {
    if (!bloc.classList.contains("video-attente")) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + bloc.getAttribute("data-youtube") + (lecture ? "?autoplay=1" : "");
    f.title = bloc.getAttribute("data-titre") || "Vidéo";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    bloc.innerHTML = "";
    bloc.appendChild(f);
    bloc.classList.remove("video-attente");
  }
  function chargerVideos() { document.querySelectorAll(".video-attente").forEach(function (b) { chargerVideo(b, false); }); }
  document.querySelectorAll(".video-attente [data-video-lancer]").forEach(function (b) {
    b.addEventListener("click", function () { chargerVideo(b.closest(".video-attente"), true); });
  });

  var c = lire();
  if (!c) montrer();
  else if (c.videos) chargerVideos();
})();

/* Qui sommes-nous : flèches de l'équipe qui défile (ordinateur et tablette) */
(function () {
  document.querySelectorAll(".equipe-defile").forEach(function (bloc) {
    var piste = bloc.querySelector(".equipe-piste");
    var prec = bloc.querySelector(".equipe-prec"), suiv = bloc.querySelector(".equipe-suiv");
    if (!piste || !prec || !suiv) return;
    function maj() {
      prec.disabled = piste.scrollLeft <= 2;
      suiv.disabled = piste.scrollLeft + piste.clientWidth >= piste.scrollWidth - 2;
    }
    bloc.querySelectorAll("[data-defile]").forEach(function (b) {
      b.addEventListener("click", function () {
        var carte = piste.querySelector(".people-card");
        var pas = carte ? carte.getBoundingClientRect().width + 20 : piste.clientWidth / 2;
        piste.scrollBy({ left: pas * Number(b.getAttribute("data-defile")), behavior: "smooth" });
      });
    });
    piste.addEventListener("scroll", maj, { passive: true });
    window.addEventListener("resize", maj);
    maj();
  });

  /* Sélecteur de langue FR / EN : traduction automatique de Google, chargée uniquement
     quand le visiteur choisit l'anglais (le choix est mémorisé par le cookie « googtrans »). */
  (function () {
    var boutons = document.querySelectorAll("[data-lang]");
    if (!boutons.length) return;
    var actuelle = /(^|;\s*)googtrans=\/fr\/en/.test(document.cookie) ? "en" : "fr";
    function ecrire(valeur) {
      var hote = location.hostname.replace(/^www\./, "");
      var fin = valeur ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      ["", "; domain=" + hote, "; domain=." + hote].forEach(function (dom) {
        document.cookie = "googtrans=" + (valeur || "") + "; path=/" + dom + fin;
      });
    }
    Array.prototype.forEach.call(boutons, function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === actuelle));
      b.addEventListener("click", function () {
        var choix = b.getAttribute("data-lang");
        if (choix === actuelle) return;
        ecrire(choix === "en" ? "/fr/en" : null);
        location.reload();
      });
    });
    if (actuelle !== "en") return;
    window.lancerTraduction = function () {
      new window.google.translate.TranslateElement({ pageLanguage: "fr", includedLanguages: "en", autoDisplay: false }, "traduction-google");
    };
    var zone = document.createElement("div");
    zone.id = "traduction-google";
    zone.hidden = true;
    document.body.appendChild(zone);
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=lancerTraduction";
    s.async = true;
    document.head.appendChild(s);
  })();
})();

// ---------- Assistant du site (content/chatbot.json) ----------
// Réponses fixes : le visiteur choisit une question, la réponse s'affiche avec un lien vers la bonne page.
(function () {
  var racine = document.getElementById("assistant");
  var donnees = document.getElementById("assistant-donnees");
  if (!racine || !donnees) return;
  var cb;
  try { cb = JSON.parse(donnees.textContent); } catch (e) { return; }
  var bulle = document.getElementById("assistant-bulle");
  var panneau = document.getElementById("assistant-panneau");
  var fil = document.getElementById("assistant-fil");
  var fermer = document.getElementById("assistant-fermer");
  var demarre = false;

  function message(texte, qui) {
    var p = document.createElement("div");
    p.className = "assistant-msg assistant-msg-" + qui;
    p.textContent = texte;
    fil.appendChild(p);
    return p;
  }
  function choix(titre) {
    var bloc = document.createElement("div");
    bloc.className = "assistant-choix";
    if (titre) { var t = document.createElement("p"); t.className = "assistant-choix-titre"; t.textContent = titre; bloc.appendChild(t); }
    cb.questions.forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "assistant-puce"; b.textContent = q.question;
      b.addEventListener("click", function () { repondre(q, bloc); });
      bloc.appendChild(b);
    });
    fil.appendChild(bloc);
  }
  function defiler() { fil.scrollTop = fil.scrollHeight; }
  function repondre(q, bloc) {
    bloc.remove();
    message(q.question, "visiteur");
    var attente = message("…", "assistant");
    attente.classList.add("assistant-attente");
    defiler();
    setTimeout(function () {
      attente.remove();
      var r = message(q.reponse, "assistant");
      if (q.lien) {
        var a = document.createElement("a");
        a.href = q.lien; a.className = "assistant-lien"; a.textContent = (q.lienTexte || "En savoir plus") + " →";
        r.appendChild(a);
      }
      choix(cb.relance);
      fil.scrollTop = r.offsetTop - fil.offsetTop - 8;
    }, 450);
  }
  function ouvrir() {
    panneau.hidden = false; racine.classList.add("est-ouvert"); bulle.setAttribute("aria-expanded", "true");
    if (!demarre) { demarre = true; message(cb.accueil, "assistant"); choix(""); }
    var premier = panneau.querySelector(".assistant-puce"); if (premier) premier.focus({ preventScroll: true });
  }
  function clore() {
    panneau.hidden = true; racine.classList.remove("est-ouvert"); bulle.setAttribute("aria-expanded", "false"); bulle.focus();
  }
  bulle.addEventListener("click", function () { panneau.hidden ? ouvrir() : clore(); });
  fermer.addEventListener("click", clore);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panneau.hidden) clore(); });
})();
