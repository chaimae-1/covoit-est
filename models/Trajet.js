const mongoose = require("mongoose");
const normaliser = require("./normaliser");

const trajetSchema = new mongoose.Schema({
  conducteur: { type: String, required: [true, "Le conducteur est obligatoire"], trim: true },
  villeDepart: { type: String, required: [true, "La ville de départ est obligatoire"], trim: true },
  villeArrivee: { type: String, required: [true, "La ville d'arrivée est obligatoire"], trim: true },
  dateHeure: { type: Date, required: [true, "La date est obligatoire"] },
  placesDisponibles: {
    type: Number,
    required: [true, "Le nombre de places est obligatoire"],
    min: [0, "Les places ne peuvent pas être négatives"],
    max: [8, "8 places au maximum"],
    validate: { validator: Number.isInteger, message: "Le nombre de places doit être entier" }
  },
  prix: { type: Number, required: [true, "Le prix est obligatoire"], min: [0, "Le prix doit être positif"] },
  // Copies sans accents ni majuscules, pour la recherche : « temara » trouve « Témara »
  departRecherche: { type: String, select: false },
  arriveeRecherche: { type: String, select: false }
}, { timestamps: true });

trajetSchema.pre("validate", function () {
  this.departRecherche = normaliser(this.villeDepart);
  this.arriveeRecherche = normaliser(this.villeArrivee);
});

module.exports = mongoose.model("Trajet", trajetSchema);
