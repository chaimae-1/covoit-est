import { api } from "./api.js";

const $ = (selecteur) => document.querySelector(selecteur);
const liste = $("#liste");
let filtres = "";

// textContent évite qu'un texte saisi par un utilisateur soit exécuté comme du HTML
function element(balise, texte, classe) {
  const el = document.createElement(balise);
  if (texte) el.textContent = texte;
  if (classe) el.className = classe;
  return el;
}

function bouton(texte, action, classe) {
  const b = element("button", texte, classe);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}

function afficherMessage(texte, erreur = false) {
  const zone = $("#message");
  zone.textContent = texte;
  zone.className = erreur ? "erreur" : "succes";
  zone.hidden = false;
}

// Exécute une action et affiche l'erreur éventuelle
async function essayer(action) {
  try {
    await action();
  } catch (err) {
    afficherMessage(err.message, true);
  }
}

const cleAdmin = () => $("#cle").value;

async function charger() {
  const trajets = await api(`/trajets${filtres}`);
  liste.replaceChildren(...trajets.map(carte));
  if (trajets.length === 0) liste.append(element("p", "Aucun trajet à venir."));
}

function carte(trajet) {
  const article = element("article");
  const date = new Date(trajet.dateHeure).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" });

  article.append(
    element("h3", `${trajet.villeDepart} → ${trajet.villeArrivee}`),
    element("p", date),
    element("p", `Conducteur : ${trajet.conducteur} · ${trajet.prix} DH`),
    element("p", trajet.placesDisponibles > 0 ? `${trajet.placesDisponibles} place(s) libre(s)` : "Complet", "places")
  );

  if (trajet.placesDisponibles > 0) {
    article.append(bouton("Réserver", () => ouvrirReservation(trajet)));
  }

  if (cleAdmin()) {
    const passagers = element("ul");
    article.append(
      bouton("Passagers", () => essayer(() => afficherPassagers(trajet, passagers)), "secondaire"),
      bouton("Modifier le prix", () => essayer(() => modifierPrix(trajet)), "secondaire"),
      bouton("Annuler le trajet", () => essayer(() => supprimerTrajet(trajet)), "danger"),
      passagers
    );
  }
  return article;
}

function ouvrirReservation(trajet) {
  $("#form-reservation").reset();
  $("#titre-reservation").textContent = `${trajet.villeDepart} → ${trajet.villeArrivee}`;
  $("#form-reservation").dataset.id = trajet._id;
  $("#erreur-reservation").textContent = "";
  $("#dialogue").showModal();
}

async function afficherPassagers(trajet, ul) {
  const reservations = await api(`/trajets/${trajet._id}/reservations`, { cle: cleAdmin() });
  ul.replaceChildren(...reservations.map((r) => {
    const li = element("li", `${r.nomPassager} (${r.telephone}) `);
    li.append(bouton("Annuler", () => essayer(async () => {
      await api(`/reservations/${r._id}`, { method: "DELETE", cle: cleAdmin() });
      afficherMessage("Réservation annulée");
      await charger();
    }), "danger"));
    return li;
  }));
  if (reservations.length === 0) ul.append(element("li", "Aucun passager"));
}

async function modifierPrix(trajet) {
  const prix = prompt("Nouveau prix (DH)", trajet.prix);
  if (prix === null || prix.trim() === "") return;
  await api(`/trajets/${trajet._id}`, { method: "PATCH", body: { prix: Number(prix) }, cle: cleAdmin() });
  afficherMessage("Prix modifié");
  await charger();
}

async function supprimerTrajet(trajet) {
  if (!confirm("Annuler ce trajet et ses réservations ?")) return;
  await api(`/trajets/${trajet._id}`, { method: "DELETE", cle: cleAdmin() });
  afficherMessage("Trajet annulé");
  await charger();
}

$("#form-recherche").addEventListener("submit", (e) => {
  e.preventDefault();
  const champs = [...new FormData(e.target)].filter(([, valeur]) => valeur);
  filtres = champs.length ? `?${new URLSearchParams(champs)}` : "";
  essayer(charger);
});

$("#form-trajet").addEventListener("submit", (e) => {
  e.preventDefault();
  essayer(async () => {
    const data = Object.fromEntries(new FormData(e.target));
    data.dateHeure = new Date(data.dateHeure).toISOString();
    data.placesDisponibles = Number(data.placesDisponibles);
    data.prix = Number(data.prix);
    await api("/trajets", { method: "POST", body: data });
    e.target.reset();
    afficherMessage("Trajet publié");
    await charger();
  });
});

$("#form-reservation").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const body = Object.fromEntries(new FormData(e.target));
    await api(`/trajets/${e.target.dataset.id}/reservations`, { method: "POST", body });
    $("#dialogue").close();
    afficherMessage("Place réservée");
    await charger();
  } catch (err) {
    $("#erreur-reservation").textContent = err.message;
  }
});

$("#fermer").addEventListener("click", () => $("#dialogue").close());
$("#cle").addEventListener("change", () => essayer(charger));

essayer(charger);
