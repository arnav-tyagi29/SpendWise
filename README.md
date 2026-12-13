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

The API uses MongoDB-backed accounts. Registration requires a valid email and a password of at least 10 characters. Each account can only access its own expenses. Session cookies are HTTP-only, same-site, and expire after seven days; password hashes use Node's built-in scrypt. The browser never stores session tokens in local storage.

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

Authentication routes are under `/api/auth`:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account and sign in |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Revoke the current session |
| `GET` | `/api/auth/me` | Get the signed-in account |

Expense routes require a signed-in account and are scoped to that account. New expenses require a description, a positive amount, and one of these categories: `Milk`, `Paneer`, `Bisleri`, `Rickshaw`, `Groceries`, `Stationery`, `Medical`, `Cosmetics`, `Monthly`, `Eatout`, or `Others`. The date defaults to today, and notes are optional.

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
  "category": "Eatout"
}
```

Invalid fields return `400`, missing expenses return `404`, and database outages return `503` with a JSON message.

The dashboard supports description/note search, category selection, and an inclusive date range. Select a month to see a date-by-category matrix with a row for every date, expenses listed in their category cells, category totals, and bold column dividers. Add or edit expenses inline in a matrix cell. Older expenses saved with the previous category names are grouped under `Others` until recategorized. Summary cards show total spending, selected-month spending, and transaction count; the category panel highlights the selected month's categories.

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

The container expects a hosted MongoDB URI through `MONGODB_URI`. Production cookies are marked `Secure` and require HTTPS.

### Render + MongoDB Atlas

The repository includes a Render Blueprint for a free Docker web service in Singapore. `/api/health` remains available for the hosting health check. The free service can sleep after idle time, so its first request may take about a minute to wake.

1. Create a MongoDB Atlas free cluster in Singapore and a database user for SpendWise with `readWrite` access to the `spendwise` database.
2. Connect the GitHub repository to Render and create a Blueprint from `render.yaml`.
3. Set the prompted `MONGODB_URI` in Render. Database credentials are kept in the Render environment, not in GitHub.
4. After Render creates the service, copy its outbound IP ranges from the service's Connect panel into the Atlas Network Access list. Avoid opening Atlas to all IPs.

Users create an account or sign in through the app. Protect the account email and password; HTTPS protects the session cookie in transit. Use the Atlas IP access list to restrict database connections to trusted addresses.

Expenses created before account ownership was added do not appear in any account automatically. Assign legacy records deliberately before using them with the multi-account version.

Atlas free clusters have storage and usage limits and can pause after prolonged inactivity. Render's free web service may sleep when idle. This setup is for a hobby deployment; review both providers' current limits before relying on it for important data.

## Milestones

1. **Project setup** — Complete. React and Express run locally; `/api/health` reports backend and database status.
2. **Backend development** — Complete. MongoDB connection, expense model, validation, and CRUD endpoints.
3. **Frontend development** — Complete. Expense form, list, dashboard summaries, and category breakdown.
4. **Integration** — Complete. The interface uses the API and handles loading and errors.
5. **Polish and deployment** — Complete. Responsive layout, input validation, category/date filters, tests, documentation, and Render/Docker deployment files.
