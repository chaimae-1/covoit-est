const express = require("express");
const trajets = require("../controllers/trajetController");
const reservations = require("../controllers/reservationController");
const auth = require("../middlewares/auth");
const validerId = require("../middlewares/validerId");

const router = express.Router();

router.param("id", validerId);

router.route("/")
  .get(trajets.lister)
  .post(trajets.publier);

router.route("/:id")
  .get(trajets.consulter)
  .patch(auth, trajets.modifier)
  .delete(auth, trajets.supprimer);

router.route("/:id/reservations")
  .get(auth, reservations.passagers) // protégé : contient des téléphones
  .post(reservations.reserver);

module.exports = router;
