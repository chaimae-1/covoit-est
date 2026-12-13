// Toutes les requêtes HTTP passent par cette fonction
export async function api(url, { method = "GET", body, cle } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (cle) headers["x-api-key"] = cle;

  const reponse = await fetch(url, { method, headers, body: body && JSON.stringify(body) });
  if (reponse.status === 204) return null;

  const data = await reponse.json();
  if (!reponse.ok) throw new Error(data.erreur);
  return data;
}
