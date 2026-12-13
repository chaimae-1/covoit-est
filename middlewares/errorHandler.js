// Express 5 transmet automatiquement ici les erreurs des fonctions async
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) =>
      e.name === "CastError" ? `Valeur invalide pour « ${e.path} »` : e.message
    ).join(", ");
    return res.status(400).json({ erreur: message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ erreur: "Ce téléphone a déjà réservé ce trajet" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erreur: "JSON mal formé" });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ erreur: status === 500 ? "Erreur interne" : err.message });
};
