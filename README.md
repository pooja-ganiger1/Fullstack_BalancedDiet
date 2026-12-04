# NutriBalance — Balanced Diet Planner

A responsive React and Express application for personalized 7-day Indian meal plans, meal and calorie logging, water tracking, and weight trends. The frontend works without the API using browser local storage; run the backend and MongoDB for persistent, account-specific data.

## Requirements

- Node.js 20 or newer and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Install

From the project root:

```powershell
npm install
npm install --prefix backend
npm install --prefix frontend
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Set `MONGODB_URI` and a unique random `JWT_SECRET` of at least 32 characters in `backend\.env`. Generate one in PowerShell with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. The example URI uses a local MongoDB database at `mongodb://127.0.0.1:27017/nutribalance`. For Atlas, replace it with your cluster connection string and ensure your IP is allowed in the Atlas network access settings. Do not commit `.env` files.

The backend creates the demo user on first successful startup:

- Email: `demo@gmail.com`
- Password: `123456`

## Run

Start MongoDB, then from the project root:

```powershell
npm run dev
```

The React app runs at `http://localhost:5173` and the API at `http://localhost:5000`. Alternatively, start each in its own terminal with `npm run dev --prefix backend` and `npm run dev --prefix frontend`. Set `VITE_API_URL` in `frontend\.env` if the API is hosted elsewhere.

Without a reachable API, the frontend automatically uses local storage for demo login, registration, profile setup, meal plans, and trackers. Offline data is local to that browser and is not synced to MongoDB.

## API

Protected routes require `Authorization: Bearer <JWT>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register, hash password, return JWT |
| POST | `/api/auth/login` | Authenticate and return JWT |
| GET | `/api/auth/me` | Get the authenticated user's profile |
| PATCH | `/api/auth/profile` | Validate and update the user's diet profile |
| GET | `/api/diet/foods` | List the Indian food catalog |
| POST | `/api/diet/generate` | Calculate BMI, BMR and calorie guide; create 7-day plan |
| GET | `/api/diet/my-plan` | Get the authenticated user's plan |
| POST | `/api/tracker/food` | Add a food entry for today |
| GET | `/api/tracker/today` | Get today's food, totals, catalog and water |
| POST | `/api/tracker/water` | Add a glass to today's water record |
| POST | `/api/tracker/weight` | Record or update today's weight |
| GET | `/api/tracker/weights` | Get the authenticated user's past 7 days of weigh-ins |
| GET | `/api/health` | Check API availability |

## Checks

```powershell
npm test
npm run build
```

The backend tests cover nutrition calculations and meal-plan generation. The frontend production build verifies the app compiles. To run the persistent API, MongoDB must be available and the backend environment variables configured.

Run the app from the project root with `npm run dev`. For separate terminals, use `npm run dev --prefix backend` and `npm run dev --prefix frontend`.

## Notes

Calorie and BMI values are general estimates, not medical advice. Food nutrition is approximate and can vary by recipe and portion size. Consult a qualified health professional for medical or dietary needs.
