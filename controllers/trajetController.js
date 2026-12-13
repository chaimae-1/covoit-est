const Trajet = require("../models/Trajet");
const Reservation = require("../models/Reservation");
const normaliser = require("../models/normaliser");
const erreurHttp = require("../middlewares/erreurHttp");

// Champs que le client a le droit d'envoyer
const CHAMPS = ["conducteur", "villeDepart", "villeArrivee", "dateHeure", "placesDisponibles", "prix"];

const filtrerChamps = (body = {}) =>
  Object.fromEntries(Object.entries(body).filter(([cle]) => CHAMPS.includes(cle)));

const verifierDateFuture = (dateHeure) => {
  if (dateHeure !== undefined && new Date(dateHeure) <= new Date()) {
    throw erreurHttp(400, "La date du trajet doit être dans le futur");
  }
};

const echapper = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /trajets?depart=temara&arrivee=sale&date=2027-01-15
async function lister(req, res) {
  const { depart, arrivee, date } = req.query;
  const filtre = { dateHeure: { $gt: new Date() } };

  if (depart) filtre.departRecherche = new RegExp(echapper(normaliser(depart)));
  if (arrivee) filtre.arriveeRecherche = new RegExp(echapper(normaliser(arrivee)));
  if (date) {
    const debut = new Date(`${date}T00:00:00`);
    if (Number.isNaN(debut.getTime())) throw erreurHttp(400, "Date invalide (AAAA-MM-JJ)");
    const fin = new Date(debut);
    fin.setDate(fin.getDate() + 1);
    filtre.dateHeure = { $gt: new Date(Math.max(debut, Date.now())), $lt: fin };
  }

  res.json(await Trajet.find(filtre).sort({ dateHeure: 1 }));
}

async function consulter(req, res) {
  const trajet = await Trajet.findById(req.params.id);
  if (!trajet) throw erreurHttp(404, "Trajet introuvable");
  res.json(trajet);
}

async function publier(req, res) {
  const donnees = filtrerChamps(req.body);
  verifierDateFuture(donnees.dateHeure);
  const trajet = await Trajet.create(donnees);
  const { departRecherche, arriveeRecherche, ...public_ } = trajet.toObject();
  res.status(201).json(public_);
}

async function modifier(req, res) {
  const donnees = filtrerChamps(req.body);
  if (Object.keys(donnees).length === 0) throw erreurHttp(400, "Aucun champ à modifier");
  verifierDateFuture(donnees.dateHeure);

  const trajet = await Trajet.findById(req.params.id);
  if (!trajet) throw erreurHttp(404, "Trajet introuvable");
  trajet.set(donnees);
  await trajet.save(); // save() relance toutes les validations
  res.json(await Trajet.findById(trajet._id));
}

async function supprimer(req, res) {
  const trajet = await Trajet.findByIdAndDelete(req.params.id);
  if (!trajet) throw erreurHttp(404, "Trajet introuvable");
  await Reservation.deleteMany({ trajetId: trajet._id });
  res.sendStatus(204);
}

module.exports = { lister, consulter, publier, modifier, supprimer };
