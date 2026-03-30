# WaScheduler 📨

> Schedule and automate WhatsApp messages with ease.

<!-- Add a project thumbnail/screenshot here -->
<p align="center">
  <img src="thumbnail/WaScheduler.png" alt="WaScheduler Screenshot" width="800" />
</p>

---

## What is this?

WaScheduler is a self-hosted WhatsApp message scheduler. It lets you schedule messages and create events to individuals and groups, with full logs of every delivery. Built on a NestJS backend with a React frontend, powered by [`@open-wa/wa-automate`](https://github.com/open-wa/wa-automate-nodejs) under the hood.

**Features:**
- Schedule one-time messages at a specific date and time
- Set up recurring messages using cron expressions
- Send to multiple contacts or groups in a single mission
- View per-mission delivery logs
- Persistent WhatsApp session (no re-scanning QR on restart)

---

## Prerequisites

Before running WaScheduler, make sure you have the following installed:

**For local development (pnpm):**
- [Node.js](https://nodejs.org/) v20+
- [pnpm](https://pnpm.io/) v10+ (@10.24.0 Recommended).
- A Chromium-compatible browser (used by the WhatsApp client)
- SQLite

**For Docker:**
- [Docker](https://www.docker.com/) with the Compose plugin

> WaScheduler uses WhatsApp Web under the hood. You will need to scan a QR code on first run to link your WhatsApp account.

---

## Setup & Running

### Option 1 — pnpm (development)

```bash
# 1. Clone the repo
git clone https://github.com/your-username/WaScheduler.git
cd WaScheduler

# 2. Install dependencies
pnpm install

# 3. Start the app (builds React, then starts Nest in dev mode)
pnpm dev
```

The app will be available at `http://localhost:4000`.

On first run, navigate to the app and scan the QR code with your WhatsApp mobile app.

---

### Option 2 — Docker (production)

```bash
# 1. Clone the repo
git clone https://github.com/your-username/WaScheduler.git
cd WaScheduler

# 2. Create the data directories
mkdir -p apps/sqlite session_data

# 3. Build and start
docker compose up --build -d
```

The app will be available at `http://localhost:4000`.

**Volumes:**

| Host path | Container path | Purpose |
|---|---|---|
| `./apps/sqlite` | `/app/apps/sqlite` | SQLite database persistence |
| `./session_data` | `/app/session_data` | WhatsApp session tokens |

> Without these volumes, your database and WhatsApp session will be lost on container restart.

**Stopping:**

```bash
docker compose down
```

**Viewing logs:**

```bash
docker compose logs -f scheduler-app
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Port the server listens on |
| `NODE_ENV` | `production` | Environment mode |
| `DATABASE_PATH` | `/app/apps/sqlite/database.sqlite` | Path to the SQLite database file |
| `PUPPETEER_EXECUTABLE_PATH` | `/usr/bin/chromium` | Path to the Chromium binary |

---

## Contributing

Contributions are welcome! Here's how to get started:

```bash
# Fork the repo and clone your fork
git clone https://github.com/your-username/WaScheduler.git
cd WaScheduler

# Install dependencies
pnpm install

# Create a feature branch
git checkout -b feat/your-feature-name

# Start the dev server
pnpm dev
```

**Project structure:**

```
apps/
  nest/       # NestJS backend (API, scheduler, WhatsApp service)
  react/      # React frontend
packages/
  types/      # Shared TypeScript types
  schemas/    # Shared Zod schemas
```

Once you're happy with your changes, open a pull request against `main`. Please make sure your code builds without errors (`pnpm build`) before submitting.

---

## License

MIT