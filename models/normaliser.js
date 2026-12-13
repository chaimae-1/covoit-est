// « Témara » -> « temara »
module.exports = (texte) =>
  String(texte || "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
