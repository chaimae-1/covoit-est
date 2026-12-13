const Trajet = require("../models/Trajet");
const Reservation = require("../models/Reservation");
const erreurHttp = require("../middlewares/erreurHttp");

// POST /trajets/:id/reservations
async function reserver(req, res) {
  const { nomPassager, telephone } = req.body || {};
  const trajetId = req.params.id;

  const trajet = await Trajet.findById(trajetId);
  if (!trajet) throw erreurHttp(404, "Trajet introuvable");
  if (trajet.dateHeure <= new Date()) throw erreurHttp(400, "Ce trajet est déjà passé");

  // On valide les données avant de toucher au nombre de places
  const reservation = new Reservation({ trajetId, nomPassager, telephone });
  await reservation.validate();

  if (await Reservation.exists({ trajetId, telephone: reservation.telephone, statut: "confirmée" })) {
    throw erreurHttp(400, "Ce téléphone a déjà réservé ce trajet");
  }

  // Opération atomique : deux étudiants ne peuvent pas prendre la même dernière place
  const misAJour = await Trajet.findOneAndUpdate(
    { _id: trajetId, placesDisponibles: { $gt: 0 } },
    { $inc: { placesDisponibles: -1 } },
    { returnDocument: "after" }
  );
  if (!misAJour) throw erreurHttp(400, "Trajet complet");

  try {
    await reservation.save();
  } catch (err) {
    // L'enregistrement a échoué : on rend la place
    await Trajet.updateOne({ _id: trajetId }, { $inc: { placesDisponibles: 1 } });
    throw err;
  }
  res.status(201).json(reservation);
}

// GET /trajets/:id/reservations
async function passagers(req, res) {
  if (!(await Trajet.exists({ _id: req.params.id }))) throw erreurHttp(404, "Trajet introuvable");
  res.json(await Reservation.find({ trajetId: req.params.id, statut: "confirmée" }));
}

// DELETE /reservations/:id
async function annuler(req, res) {
  // Le filtre sur le statut empêche de rendre deux fois la même place
  const reservation = await Reservation.findOneAndUpdate(
    { _id: req.params.id, statut: "confirmée" },
    { statut: "annulée" }
  );
  if (!reservation) throw erreurHttp(404, "Réservation introuvable ou déjà annulée");
  await Trajet.updateOne({ _id: reservation.trajetId }, { $inc: { placesDisponibles: 1 } });
  res.sendStatus(204);
}

module.exports = { reserver, passagers, annuler };
