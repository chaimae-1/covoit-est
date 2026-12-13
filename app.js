// Point d'entrée : configure l'application, monte les routes et démarre le serveur
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/errorHandler");
const trajetRoutes = require("./routes/trajetRoutes");
const reservationRoutes = require("./routes/reservationRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/covoit_est";

// 1. Middlewares globaux (l'ordre est important)
app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 2. Routers
app.use("/trajets", trajetRoutes);
app.use("/reservations", reservationRoutes);

// 3. Route inconnue
app.use((req, res) => {
  res.status(404).json({ erreur: "Route introuvable" });
});

// 4. Gestion centralisée des erreurs (toujours en dernier)
app.use(errorHandler);

// On se connecte à la base AVANT d'écouter les requêtes
async function demarrer() {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB connecté");
  app.listen(PORT, () => console.log(`CovoitEST : http://localhost:${PORT}`));
}

demarrer().catch((err) => {
  console.error("Démarrage impossible :", err.message);
  process.exit(1);
});
