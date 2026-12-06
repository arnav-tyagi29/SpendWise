# SpendWise

A personal finance tracker built with React, Vite, Node.js, Express, MongoDB, and Mongoose.

## Prerequisites

- Node.js 20.19 or newer (or 22.12 or newer)
- npm
- MongoDB running locally, or a MongoDB connection URI
- Docker Compose (optional, for the containerized run)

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
│   ├── test/               # CRUD and validation tests
│   ├── server.js           # Server entry point and health endpoint
│   └── .env.example        # Example backend environment settings
├── Dockerfile              # Builds the client and production API image
├── docker-compose.yml      # Runs the app and MongoDB locally in containers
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

The dashboard supports description/note search, category selection, and an inclusive date range. Summary cards show total spending, current-month spending, and transaction count; the category panel highlights the largest categories.

## Checks

The backend CRUD test uses a uniquely named `spendwise_test_*` database and removes it after the run. Start MongoDB first, then run:

```powershell
cd server
npm test
cd ../client
npm run lint
npm run build
```

## Run with Docker Compose

From the project root:

```powershell
docker compose up --build
```

The app is available at <http://127.0.0.1:5000>. Compose starts MongoDB with a persistent named volume and binds the app to localhost. Set `SPENDWISE_PORT` to choose another local port. The same Docker image serves the built React app and the Express API.

For a public deployment, provide a hosted MongoDB URI through `MONGODB_URI` and deploy the container behind HTTPS. This version has no sign-in or per-user access controls, so add authentication before making personal expense data publicly reachable.

## Milestones

1. **Project setup** — Complete. React and Express run locally; `/api/health` reports backend and database status.
2. **Backend development** — Complete. MongoDB connection, expense model, validation, and CRUD endpoints.
3. **Frontend development** — Complete. Expense form, list, dashboard summaries, and category breakdown.
4. **Integration** — Complete. The interface uses the API and handles loading and errors.
5. **Polish and deployment** — Complete. Responsive layout, input validation, category/date filters, tests, documentation, and Docker deployment files.
