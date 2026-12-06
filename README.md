# SpendWise

A personal finance tracker built with React, Vite, Node.js, Express, MongoDB, and Mongoose.

## Prerequisites

- Node.js 20.19 or newer (or 22.12 or newer)
- npm

## Run the app locally

Install the dependencies in each folder once:

```powershell
cd server
npm install
cd ../client
npm install
```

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

Open the local URL printed by Vite (usually <http://localhost:5173>). The Express health endpoint is <http://localhost:5000/api/health>. Vite forwards requests beginning with `/api` to the backend.

To run the backend without file watching, use `npm start` from the `server` folder.

## Project structure

```text
SpendWise/
├── client/               # React app powered by Vite
│   ├── src/               # App component and styles
│   └── vite.config.js     # Local /api proxy to Express
├── server/               # Express API
│   ├── server.js          # Server entry point and health endpoint
│   └── .env.example       # Example backend environment settings
└── README.md
```

## Milestones

1. **Project setup** — React and Express apps run locally; `/api/health` confirms the backend is available.
2. **Backend development** — Connect MongoDB, define the expense model, and add CRUD endpoints.
3. **Frontend development** — Build the expense form, list, and dashboard.
4. **Integration** — Connect the interface to the expense API and handle loading and errors.
5. **Polish and deployment** — Add validation, responsive refinements, documentation, and deployment.
