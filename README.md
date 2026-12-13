# CovoitEST

Mini-projet du module Développement Web Avancé : covoiturage entre étudiants.
Technologies : Node.js, Express 5, MongoDB, Mongoose, HTML/CSS et JavaScript (modules ES, fetch, async/await).

## Lancer le projet

Il faut Node.js (version 20.19 ou plus) et MongoDB (Community Server démarré, ou un cluster Atlas).

```bash
npm install
npm start
```

Ouvrir http://localhost:3000

Avec MongoDB Atlas (PowerShell) :

```powershell
$env:MONGODB_URI="votre-uri-atlas"
npm start
```

Variables optionnelles : `PORT` (3000), `MONGODB_URI` (`mongodb://127.0.0.1:27017/covoit_est`), `API_KEY` (`secret123`).

## Structure

| Dossier / fichier | Rôle |
|---|---|
| `app.js` | Configuration, montage des routers, démarrage |
| `models/` | Schémas Mongoose `Trajet` et `Reservation` |
| `routes/` | Correspondance méthode + chemin |
| `controllers/` | Logique métier |
| `middlewares/` | Logger, clé API, identifiants, erreurs |
| `public/` | Interface web |

## API

Les routes marquées 🔒 demandent l'en-tête `x-api-key: secret123`.

| Méthode | Route | Rôle | Codes |
|---|---|---|---|
| GET | `/trajets?depart=&arrivee=&date=` | Rechercher les trajets à venir | 200, 400 |
| POST | `/trajets` | Publier | 201, 400 |
| GET | `/trajets/:id` | Consulter | 200, 400, 404 |
| PATCH 🔒 | `/trajets/:id` | Modifier | 200, 400, 401, 404 |
| DELETE 🔒 | `/trajets/:id` | Annuler un trajet | 204, 401, 404 |
| POST | `/trajets/:id/reservations` | Réserver une place | 201, 400, 404 |
| GET 🔒 | `/trajets/:id/reservations` | Voir les passagers | 200, 401, 404 |
| DELETE 🔒 | `/reservations/:id` | Annuler une réservation | 204, 401, 404 |

Exemple pour `POST /trajets` :

```json
{
  "conducteur": "Sara",
  "villeDepart": "Témara",
  "villeArrivee": "Salé",
  "dateHeure": "2027-01-15T08:00:00",
  "placesDisponibles": 3,
  "prix": 15
}
```

## Règles métier

- La date d'un trajet doit être dans le futur.
- On ne peut pas réserver un trajet complet.
- Un même téléphone ne réserve qu'une fois le même trajet.
- Annuler une réservation libère la place.

## Scénario de démonstration

1. Publier un trajet avec 1 place.
2. Réserver : le trajet devient « Complet ».
3. Ouvrir l'espace administrateur, saisir la clé, afficher les passagers.
4. Annuler la réservation : la place revient.
5. Redémarrer le serveur : les données sont toujours là.

## Limites

La clé API est partagée et sert d'exemple pédagogique. Amélioration possible : comptes utilisateurs avec JWT.
