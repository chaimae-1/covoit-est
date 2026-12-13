// Fabrique une erreur avec un code HTTP
module.exports = (status, message) => Object.assign(new Error(message), { status });
