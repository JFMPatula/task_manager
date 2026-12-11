# Task Management System — Dockerized Web Application

**IT 120 — Integrative Programming and Technologies 2 · Final Project**

A functional Task Management System built with **Node.js + Express + PostgreSQL**, fully
containerized with **Docker** and orchestrated with **Docker Compose**. The application
implements the **MVC** architecture and the **Strategy** design pattern.

---

## 1. Overview

The Task Management System lets a team create, view, update, and delete tasks, assign tasks to
members, set priorities and due dates, and move tasks through a workflow
(`To Do → In Progress → Done`). Tasks can be filtered by status and sorted with interchangeable
sorting strategies.

### Main features

- Create, read, update, and delete tasks (full CRUD)
- Assign a task to a team member
- Set priority (`Low`, `Medium`, `High`) and a due date
- Change status quickly from the board
- Filter tasks by status
- Sort tasks using **pluggable strategies** (due date, priority, status, title)
- Dashboard counters for total / To Do / In Progress / Done
- Overdue task highlighting
- Health endpoint at `/health` for container checks

---

## 2. Technologies Used

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 20 (Alpine image) |
| Web framework | Express.js |
| View engine | EJS |
| Database | PostgreSQL 16 (Alpine image) |
| DB driver | `pg` (node-postgres) |
| Configuration | `dotenv` + environment variables |
| Forms | `method-override` (PUT / DELETE via forms) |
| Containerization | Docker, Docker Compose |
| Architecture | MVC + Strategy design pattern |

---

## 3. Software Design Pattern

This project implements **two patterns**. The **primary** one for the project requirement is the
**Strategy Pattern** (the MVC structure is the application architecture).

- **MVC** — Models (`src/models`), Views (`src/views`), Controllers (`src/controllers`).
- **Strategy** — Interchangeable task-sorting algorithms in `src/patterns/strategy`:
  - `SortStrategy` interface (implicit contract: each strategy exposes `sort(tasks)`)
  - Concrete strategies: `DueDateSortStrategy`, `PrioritySortStrategy`,
    `StatusSortStrategy`, `TitleSortStrategy`
  - Context: `TaskSorter`, which holds a strategy and delegates `sort()`
  - Selection: `createSortStrategy(key)` chooses the strategy from the `?sort=` query parameter

The core implementation lives in `src/patterns/strategy`. The full explanation, code snippets,
and the pattern diagram are provided in the separate **project documentation (PDF)**.

---

## 4. Project Structure

```
.
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .dockerignore
├── .gitignore
├── package.json
├── README.md
├── scripts/
│   └── build-docs.js             # optional helper to regenerate documentation
├── sql/
│   └── init.sql                  # schema + seed data (runs on first DB start)
└── src/
│   ├── app.js                    # Express app configuration
│   ├── server.js                 # entry point: waits for DB, ensures schema, listens
│   ├── config/
│   │   └── db.js                 # PostgreSQL pool + connection retry + schema guard
│   ├── controllers/
│   │   └── taskController.js     # MVC Controller
│   ├── models/
│   │   └── taskRepository.js     # MVC Model / data access
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── patterns/
│   │   └── strategy/
│   │       ├── sortStrategies.js # concrete strategies
│   │       ├── TaskSorter.js     # context
│   │       └── index.js          # strategy registry / factory helper
│   ├── views/                    # EJS templates (MVC View)
│   │   ├── partials/
│   │   ├── index.ejs
│   │   ├── new.ejs
│   │   ├── edit.ejs
│   │   └── 404.ejs
│   └── public/
│       └── styles.css
```

---

## 5. Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- Ports `3000` free on your machine (web app)

You do **not** need Node.js or PostgreSQL installed to run the project with Docker.

Verify installation:

```bash
docker --version
docker compose version
```

---

## 6. Quick Start (Docker Compose)

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd "IT 120 Project"

# 2. Create your environment file (optional; defaults are built in)
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env

# 3. Build and start the app + database
docker compose up --build -d

# 4. Open the app
#    http://localhost:3000
```

Check that both services are running:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop everything (data is kept in the `db_data` volume):

```bash
docker compose down
```

Stop everything **and delete the database volume** (fresh start):

```bash
docker compose down -v
```

---

## 7. Environment Variables

Configuration is provided through environment variables. A template lives in `.env.example`.
Docker Compose reads `.env` automatically.

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Host port mapped to the web container |
| `DB_USER` | `taskuser` | PostgreSQL user |
| `DB_PASSWORD` | `taskpass` | PostgreSQL password (do **not** commit real secrets) |
| `DB_NAME` | `taskdb` | PostgreSQL database name |

Inside the Compose network the web container reaches the database at host `db`, port `5432`
(set in `docker-compose.yml`). The `.env` file is git-ignored.

---

## 8. Architecture

```
┌──────────────┐      HTTP :3000      ┌─────────────────────┐      SQL       ┌──────────────────┐
│  Web Browser │ ───────────────────▶ │  web container      │ ─────────────▶ │  db container     │
│  (host)      │                      │  Node.js + Express  │                │  PostgreSQL 16    │
└──────────────┘                      └─────────────────────┘                └──────────────────┘
                                               │                                      │
                                               │ depends_on (healthy)                 │
                                               ▼                                      ▼
                                        Docker network                    named volume db_data
                                       (Compose default)                  (/var/lib/postgresql/data)
```

- The browser reaches the app through the mapped port `3000:3000`.
- The web container talks to the database over the Compose network using the service name `db`.
- Database data is persisted in the named volume `db_data`.

---

## 9. Docker Implementation

### Dockerfile

The `Dockerfile` uses `node:20-alpine`, installs production dependencies, copies the source, and
starts the app with `node src/server.js`.

### Compose services

| Service | Image | Purpose |
|---------|-------|---------|
| `web` | built from `Dockerfile` (`task-manager:latest`) | Express application |
| `db` | `postgres:16-alpine` | PostgreSQL database |

### Useful lifecycle commands (for the demonstration video)

```bash
docker --version
docker compose version
docker build -t task-manager:latest .
docker images
docker run -d -p 3000:3000 --name standalone_web task-manager:latest
docker ps
docker ps -a
docker logs taskmanager_web
docker inspect taskmanager_web
docker stop taskmanager_web
docker start taskmanager_web
docker rm taskmanager_web

# Compose
docker compose up --build -d
docker compose ps
docker compose logs
docker compose down
```

> Note: `standalone_web` cannot reach the database on its own because it is not on the Compose
> network. Use `docker compose up` for the full multi-container system.

---

## 10. Data Persistence

The `db` service mounts the named volume `db_data` at `/var/lib/postgresql/data`. Data survives
`docker compose down` and container restarts. To prove it:

```bash
docker compose up -d
# create a task in the UI
docker compose down
docker compose up -d
# the task is still there
```

The volume is only removed with `docker compose down -v` or `docker volume rm`.

---

## 11. Local Development (optional, without Docker)

```bash
npm install
# Provide a running PostgreSQL and connection env vars (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
npm start
```

The app automatically creates the `tasks` table and seeds sample data if the table is empty.

---

## 12. Testing Checklist

- [x] Docker image builds successfully (`docker compose up --build`)
- [x] Both containers run and report healthy (`docker compose ps`)
- [x] App reachable at `http://localhost:3000`
- [x] Create / read / update / delete tasks works
- [x] Status change and filtering work
- [x] Sorting strategies work (`?sort=dueDate|priority|status|title`)
- [x] Database data persists after `down` / `up`
- [x] Environment variables drive the DB connection (no secrets in the repo)

---

## 13. Required Deliverables Checklist

This repository contains the **source code, `Dockerfile`, Docker Compose file, and README**.
The project documentation (PDF) and screenshots are submitted separately.

- [x] Source code
- [x] `Dockerfile`
- [x] `docker-compose.yml`
- [x] README with build/run instructions
- [ ] Documentation (PDF, submitted separately)
- [ ] Screenshots (submitted separately)
- [ ] GitHub repository link
- [ ] YouTube demonstration video link

---

## 14. License

For academic use (IT 120 final project).
