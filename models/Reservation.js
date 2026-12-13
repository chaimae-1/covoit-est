const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
  trajetId: { type: mongoose.Schema.Types.ObjectId, ref: "Trajet", required: true },
  nomPassager: { type: String, required: [true, "Le nom est obligatoire"], trim: true },
  telephone: {
    type: String,
    required: [true, "Le téléphone est obligatoire"],
    match: [/^0[5-7]\d{8}$/, "Téléphone invalide (exemple : 0612345678)"]
  },
  statut: { type: String, enum: ["confirmée", "annulée"], default: "confirmée" }
}, { timestamps: true });

// Un seul billet actif par téléphone et par trajet
reservationSchema.index(
  { trajetId: 1, telephone: 1 },
  { unique: true, partialFilterExpression: { statut: "confirmée" } }
);

module.exports = mongoose.model("Reservation", reservationSchema);
