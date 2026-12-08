// Paiement d'un soutien (page /soutenir/). Le montant est recalculé ici à partir de content/pages/soutenir.json :
// le navigateur n'envoie que le type de soutien et la quantité (ou le montant, pour un don libre).
const config = require("../../content/pages/soutenir.json");
const MIN_AMOUNT = config.montantMinimum;

function apiBase() {
  return (process.env.FEDAPAY_ENV || "live") === "sandbox"
    ? "https://sandbox-api.fedapay.com"
    : "https://api.fedapay.com";
}

async function fedapayRequest(path, method, secretKey, body) {
  const res = await fetch(`${apiBase()}/v1${path}`, {
    method: method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data && data.message) || `Erreur FedaPay (HTTP ${res.status})`;
    throw new Error(message);
  }
  return data;
}

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Méthode non autorisée" }) };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: "Requête invalide" }) };
  }

  const propre = (v, max) => String(v || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  const type = payload.type;
  const prenom = propre(payload.prenom, 60);
  const nom = propre(payload.nom, 60);
  const email = propre(payload.email, 120);
  const organisation = propre(payload.organisation, 80);
  const erreur = (message) => ({ statusCode: 400, body: JSON.stringify({ error: message }) });

  if (!prenom || !nom || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return erreur("Merci d'indiquer votre prénom, votre nom et une adresse e-mail valide.");
  }

  let amount;
  let description;
  if (config.options[type] && config.options[type].actif === false) {
    return erreur("Cette façon de soutenir n'est pas encore ouverte.");
  }
  if (type === "voix" || type === "pass") {
    const opt = config.options[type];
    const quantite = Number(payload.quantite);
    if (!Number.isInteger(quantite) || quantite < 1 || quantite > opt.max) {
      return erreur(`Merci de choisir un nombre entre 1 et ${opt.max}.`);
    }
    amount = quantite * opt.prixUnitaire;
    description = opt.description.replace("{q}", String(quantite));
  } else if (type === "libre") {
    amount = Math.round(Number(payload.amount));
    if (!Number.isFinite(amount) || amount < MIN_AMOUNT) {
      return erreur(`Le montant minimum est de ${MIN_AMOUNT} FCFA.`);
    }
    description = config.options.libre.description;
  } else {
    return erreur("Merci de choisir une façon de soutenir.");
  }
  if (organisation) description += ` · ${organisation}`;

  const secretKey = process.env.FEDAPAY_SECRET_KEY;
  if (!secretKey) {
    console.error("FEDAPAY_SECRET_KEY manquante dans les variables d'environnement.");
    return { statusCode: 500, body: JSON.stringify({ error: "Configuration de paiement manquante." }) };
  }

  const siteUrl = process.env.URL || `https://${event.headers.host}`;
  const transactionBody = {
    description: description,
    amount: amount,
    currency: { iso: "XOF" },
    callback_url: `${siteUrl}/soutenir/merci/?prenom=${encodeURIComponent(prenom)}`,
    customer: { firstname: prenom, lastname: nom, email: email },
  };

  try {
    const createData = await fedapayRequest("/transactions", "POST", secretKey, transactionBody);
    const transactionId = createData["v1/transaction"] && createData["v1/transaction"].id;
    if (!transactionId) {
      throw new Error("Réponse FedaPay inattendue lors de la création de la transaction.");
    }

    const tokenData = await fedapayRequest(`/transactions/${transactionId}/token`, "POST", secretKey);
    if (!tokenData.url) {
      throw new Error("Réponse FedaPay inattendue lors de la génération du lien de paiement.");
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: tokenData.url }),
    };
  } catch (err) {
    console.error("Erreur FedaPay:", err.message);
    return {
      statusCode: 502,
      body: JSON.stringify({ error: "Impossible de créer la transaction. Merci de réessayer." }),
    };
  }
};
