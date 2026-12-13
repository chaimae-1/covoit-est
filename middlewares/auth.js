// Exemple pédagogique : en production, on utiliserait JWT
const CLE = process.env.API_KEY || "secret123";

module.exports = (req, res, next) => {
  if (req.headers["x-api-key"] !== CLE) {
    return res.status(401).json({ erreur: "Accès non autorisé" });
  }
  next();
};
