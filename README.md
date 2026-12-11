# StudyPilot AI

A single-user study planner built with React, Vite, Express, MongoDB, and Gemini through LangChain. Students can track goals, manage manual plans, generate a day-by-day AI plan, and ask the stateless study assistant questions.

## Requirements

- Node.js 20 or later
- A MongoDB connection string
- A Gemini API key

## Setup

1. Copy `server/.env.example` to `server/.env` and fill in `MONGO_URI` and `GEMINI_API_KEY`. Keep the real `.env` file private.
2. In one terminal, run `cd server`, `npm install`, then `npm run dev`.
3. In another terminal, run `cd client`, `npm install`, then `npm run dev`.
4. Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8006`.

Optional server settings are `PORT`, `CLIENT_ORIGIN`, and `GEMINI_MODEL`. The default model is `gemini-2.5-flash`.

## Features

- Dashboard counts, progress, and upcoming deadlines
- Create, edit, complete, reopen, and delete study goals
- Create and manage manual plans and their tasks
- Generate a saved AI study plan for a goal with a deadline up to 30 days away
- Chat with a stateless academic study assistant
- Prevent deletion of goals that still have associated plans

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET, POST | `/api/goals` | List and create goals |
| PATCH, DELETE | `/api/goals/:id` | Update or delete a goal |
| GET, POST | `/api/plans` | List and create plans |
| GET, PATCH, DELETE | `/api/plans/:id` | Read, update, or delete a plan |
| POST | `/api/plans/generate` | Generate and save a plan; body: `{ "goalId": "..." }` |
| POST | `/api/ai/chat` | Ask the assistant; body: `{ "prompt": "..." }` |

Successful chat responses contain `{ "response": "..." }`. Invalid input returns HTTP 400, a missing goal returns 404, and failed or empty AI responses return 502.

## Notes

Chat is stateless: each request contains only its current prompt. No conversation memory, retrieval, tools, or LangGraph is included. The application has no authentication, so run it locally with a private database; do not deploy it as a shared public service without adding access controls.
