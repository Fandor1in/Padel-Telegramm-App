# Padel League Mini App

This project contains a fully working Telegram mini‑application for managing a padel league.  It includes both the client (the mini‑app that runs inside Telegram’s web view) and a server with a Telegram bot for notifications and Airtable integration.

## Features

- **Onboarding flow** – New users see a **Join the League** button.  Pressing it creates a new player record in Airtable using the user’s Telegram ID and username, and then takes them to the home screen.
- **League home** – Displays the league rules.  From here users can navigate to other sections via tabs.
- **Standings & statistics** – Pages for overall standings, individual ratings and stats, pair ratings, and a player list.  Users can create pairs, invite new players, and browse existing players.
- **Match reporting** – A form lets users pick their pair, choose the opposing pair (or create one), enter set scores, and submit.  The opponent receives a Telegram message via the bot to confirm or dispute the result.  Once confirmed, the match and set scores are persisted in Airtable.
- **Airtable integration** – All data is stored in Airtable tables (`Players`, `Pairs`, `Matches`, `SetScores`).  The server communicates with Airtable via the REST API and never exposes the API key to the client.
- **Bot notifications** – A Telegram bot notifies players when a match result awaits their confirmation.  Confirmation happens via inline keyboard buttons.
- **Deployment** – The repository includes a Docker‑based deployment stack using Caddy as a reverse proxy.  This makes it easy to run on services like DigitalOcean.

## Project structure

The top‑level repository uses a conventional two‑folder split:

- `frontend/` – contains the mini‑app built with React, TypeScript and Vite.  It interacts with the backend via fetch calls and authenticates requests using the `initData` provided by Telegram WebApp.
- `backend/` – contains the Express server, Airtable repositories, and the Telegram bot based on grammY.  It exposes a JSON API used by the client and handles bot webhook events.
- `infra/` – contains infrastructure files such as a `docker-compose.yml` and Caddy configuration for easy deployment.
- `.env.example` – sample environment variables used by the backend and Docker Compose.  Copy this to `.env` and fill in your own secrets.

## Getting started

### Prerequisites

- **Node.js** (≥ 18) and **npm** for development.
- An **Airtable base** with the tables `Players`, `Pairs`, `Matches` and `SetScores` set up according to the schema described in the project brief.
- A **Telegram bot token** obtained via [@BotFather](https://t.me/BotFather) and a **Telegram WebApp** menu button pointing at your deployed client.
- A publicly reachable HTTPS URL for the bot webhook; during local development you can use a tunnelling service.

### Setup

1. **Clone the repository** and install dependencies for both frontend and backend:

   ```bash
   git clone <your-repo>
   cd padel-league-app
   cd frontend && npm install
   cd ../backend && npm install
   ```

2. **Create a `.env` file** at the root by copying `.env.example` and filling in your Airtable API key, base ID, table names, Telegram bot token and other secrets.

3. **Run the backend** in development mode (from `backend/`):

   ```bash
   npm run dev
   ```

4. **Run the frontend** (from `frontend/`):

   ```bash
   npm run dev
   ```

5. Expose your local services via a tunnel or deploy using Docker Compose.  Once deployed, register the bot webhook:

   ```bash
   curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
     -d "url=https://your-domain.example/bot/webhook" \
     -d "secret_token=<YOUR_WEBHOOK_SECRET>"
   ```

## Environment variables

The server and deployment use the following environment variables (see `.env.example`):

| Variable | Description |
|---|---|
| `PORT` | Port for the backend server (default 8080) |
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather for your bot |
| `TELEGRAM_WEBHOOK_SECRET` | Random string used to verify Telegram webhook requests |
| `AIRTABLE_API_KEY` | Airtable Personal Access Token |
| `AIRTABLE_BASE_ID` | ID of your Airtable base |
| `AIRTABLE_TABLE_PLAYERS` | Name or ID of the `Players` table |
| `AIRTABLE_TABLE_PAIRS` | Name or ID of the `Pairs` table |
| `AIRTABLE_TABLE_MATCHES` | Name or ID of the `Matches` table |
| `AIRTABLE_TABLE_SET_SCORES` | Name or ID of the `SetScores` table |

You can add additional variables as needed.  Never commit a `.env` file containing secrets to version control.

## Testing the stack

After you’ve filled out `.env` and installed dependencies, you can verify that the server starts without errors:

```bash
cd backend
npm run dev

# in a separate terminal
curl -H "x-telegram-init-data: fake" http://localhost:8080/health
```

You should see `{ "ok": true }`.  Since the backend validates the `x-telegram-init-data` header on protected routes, the above health check does not require a valid Telegram signature.

For client development you can serve the frontend on its own (via `npm run dev` in `frontend/`) and point it at a locally running backend by setting `VITE_API_BASE` in `frontend/.env`.

## Deployment

To deploy with Docker Compose, copy your `.env` into the root of the repository and run:

```bash
docker compose -f infra/docker-compose.yml up -d --build
```

Caddy will automatically obtain TLS certificates for your domain and proxy requests to the frontend (`/`) and backend (`/api` and `/bot`) services.

## Contributing

This project is provided as a starter kit.  Feel free to extend it with additional features such as standings calculations, admin dashboards, authentication layers, caching, or support for other databases.  Pull requests are welcome!