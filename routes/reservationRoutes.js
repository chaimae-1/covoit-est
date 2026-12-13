const express = require("express");
const { annuler } = require("../controllers/reservationController");
const auth = require("../middlewares/auth");
const validerId = require("../middlewares/validerId");

const router = express.Router();

router.param("id", validerId);
router.delete("/:id", auth, annuler);

module.exports = router;
