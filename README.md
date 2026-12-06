# SpendWise

A personal finance tracker built with React, Vite, Node.js, Express, MongoDB, and Mongoose.

## Prerequisites

- Node.js 20.19 or newer (or 22.12 or newer)
- npm
- MongoDB running locally, or a MongoDB connection URI

## Run the app locally

Install the dependencies in each folder once and create the backend environment file:

```powershell
cd server
npm install
Copy-Item .env.example .env
cd ../client
npm install
```

The example backend URI connects to `mongodb://127.0.0.1:27017/spendwise`. Change `MONGODB_URI` in `server/.env` if your MongoDB instance uses another address.

Start the backend in one terminal:

```powershell
cd server
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd client
npm run dev
```

Open the local URL printed by Vite (usually <http://localhost:5173>). The health endpoint is <http://localhost:5000/api/health>; it reports whether MongoDB is connected. Vite forwards requests beginning with `/api` to the backend.

To run the backend without file watching, use `npm start` from the `server` folder.

## Project structure

```text
SpendWise/
├── client/               # React app powered by Vite
│   ├── src/               # App component and styles
│   └── vite.config.js     # Local /api proxy to Express
├── server/               # Express API
│   ├── config/             # MongoDB connection
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Expense API routes
│   ├── server.js           # Server entry point and health endpoint
│   └── .env.example        # Example backend environment settings
└── README.md
```

## Expense API

All expense routes use the `/api/expenses` path. New expenses require a description, a positive amount, and one of these categories: `Food`, `Travel`, `Shopping`, `Bills`, `Health`, `Entertainment`, `Education`, or `Other`. The date defaults to today, and notes are optional.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/expenses` | List expenses, newest first |
| `GET` | `/api/expenses/:id` | Get one expense |
| `POST` | `/api/expenses` | Create an expense |
| `PUT` | `/api/expenses/:id` | Update one or more expense fields |
| `DELETE` | `/api/expenses/:id` | Delete an expense |

Example create request body:

```json
{
  "description": "Lunch",
  "amount": 280,
  "category": "Food"
}
```

Invalid fields return `400`, missing expenses return `404`, and database outages return `503` with a JSON message.

## Milestones

1. **Project setup** — React and Express apps run locally; `/api/health` reports backend and database status.
2. **Backend development** — MongoDB connection, expense model, validation, and CRUD endpoints.
3. **Frontend development** — Build the expense form, list, and dashboard.
4. **Integration** — Connect the interface to the expense API and handle loading and errors.
5. **Polish and deployment** — Add validation, responsive refinements, documentation, and deployment.
