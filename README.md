# TicketFlow — IT Help Desk & Asset Management

![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat&logo=fastapi)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat&logo=docker)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat)

A full-stack IT Service Management (ITSM) platform designed for repair shops, MSPs, and internal IT teams. Combines a ticket system with a hardware/software asset inventory, SLA tracking, and role-based access in a single deployable stack.

Built from 15 years of real IT operations experience — the workflows here reflect how repairs and asset tracking actually work, not how textbooks say they do.

---

## Features

### Ticketing
- **Ticket lifecycle** — Open → In Progress → Pending Customer → Resolved → Closed
- **Priority levels** — P1 Critical / P2 High / P3 Medium / P4 Low with SLA timers
- **Assignment** — tickets assigned to individual technicians or a queue
- **SLA breach alerting** — auto-flags tickets approaching or breaching response/resolution SLA
- **Audit log** — every status change and assignment captured with timestamp + actor

### Asset Inventory
- **Hardware assets** — desktops, laptops, servers, phones, networking gear
- **Software licenses** — vendor, seat count, expiry date
- **Asset-to-ticket linking** — attach any asset to any ticket
- **Warranty tracking** — alerts when warranty expiry approaches

### Platform
- **RBAC** — Admin / Technician / End-User roles with enforced route-level permissions
- **JWT authentication** — access + refresh token flow, bcrypt password hashing
- **Audit trail** — append-only log of all mutations across tickets and assets
- **Docker Compose** — entire stack (API + DB + frontend) in one command
- **OpenAPI docs** — auto-generated at `/docs` via FastAPI

---

## Architecture

```mermaid
flowchart TD
    UI[React Frontend\nVite · TypeScript · Zustand · Tailwind] -->|REST\nJWT Bearer| API
    subgraph API [FastAPI Backend — Python 3.12]
        AUTH[Auth\nJWT + bcrypt]
        TKT[Tickets API]
        ASSET[Assets API]
        USERS[Users / RBAC]
        SLA[SLA Engine\nbackground asyncio task]
        AUDIT[Audit Logger\nappend-only]
    end
    API --> DB[(PostgreSQL 16\nSQLAlchemy async)]
```

---

## Tech Stack

| Layer       | Technology                                       |
|-------------|--------------------------------------------------|
| Backend     | Python 3.12 · FastAPI · Uvicorn                  |
| ORM         | SQLAlchemy 2.x · Alembic migrations              |
| Validation  | Pydantic v2                                      |
| Auth        | JWT (python-jose) · bcrypt (passlib)             |
| Database    | PostgreSQL 16                                    |
| Frontend    | React 19 · TypeScript · Vite · Zustand           |
| Styling     | Tailwind CSS                                     |
| Deployment  | Docker · Docker Compose                          |

---

## Quick Start

```bash
git clone https://github.com/mechaniel-coder/ticketflow.git
cd ticketflow
cp .env.example .env       # set passwords and JWT secret
docker compose up -d
```

API docs → [http://localhost:8000/docs](http://localhost:8000/docs)  
Dashboard → [http://localhost:3000](http://localhost:3000)

**Default admin account (change immediately):**
```
username: admin@ticketflow.local
password: ChangeMe123!
```

---

## Project Structure

```
ticketflow/
├── backend/
│   ├── main.py                     # FastAPI app init, middleware, router mount
│   ├── requirements.txt
│   ├── Dockerfile
│   └── app/
│       ├── api/
│       │   ├── auth.py             # /auth/login, /auth/refresh, /auth/me
│       │   ├── tickets.py          # Full ticket CRUD + status transitions
│       │   ├── assets.py           # Hardware + software asset CRUD
│       │   └── users.py            # User management (admin only)
│       ├── core/
│       │   ├── config.py           # Env-based config with boot-time validation
│       │   ├── security.py         # JWT creation/validation, bcrypt wrappers
│       │   └── database.py         # SQLAlchemy async engine + session factory
│       ├── models/
│       │   ├── ticket.py           # Ticket, TicketComment, TicketAuditLog
│       │   ├── asset.py            # Asset, SoftwareLicense
│       │   └── user.py             # User, Role
│       └── schemas/
│           ├── ticket.py           # Pydantic v2 request/response schemas
│           ├── asset.py
│           └── user.py
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── TicketCard.tsx      # Ticket summary card with priority badge
│   │   │   ├── AssetRow.tsx        # Single asset table row
│   │   │   └── StatusBadge.tsx     # Reusable color-coded status badge
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx       # KPI cards: open tickets, SLA breaches, assets
│   │   │   ├── Tickets.tsx         # Ticket list + filters + create form
│   │   │   ├── Assets.tsx          # Asset inventory table + search
│   │   │   └── Login.tsx           # JWT auth form
│   │   ├── store/
│   │   │   └── useAuthStore.ts     # Zustand: token, user, login/logout actions
│   │   └── api/
│   │       └── client.ts           # Typed fetch wrapper with auth headers
│   └── Dockerfile
│
├── docker-compose.yml
├── .env.example
└── .gitignore
```

---

## API Reference

| Method | Endpoint                          | Role Required   | Description                     |
|--------|-----------------------------------|-----------------|---------------------------------|
| POST   | `/auth/login`                     | —               | Obtain access + refresh tokens  |
| POST   | `/auth/refresh`                   | —               | Rotate access token             |
| GET    | `/auth/me`                        | Any             | Current user info               |
| GET    | `/tickets`                        | Any             | List tickets (filtered by role) |
| POST   | `/tickets`                        | Any             | Create ticket                   |
| GET    | `/tickets/{id}`                   | Any             | Get ticket detail               |
| PATCH  | `/tickets/{id}/status`            | Tech / Admin    | Transition ticket status        |
| POST   | `/tickets/{id}/comments`          | Any             | Add comment                     |
| GET    | `/assets`                         | Tech / Admin    | List all assets                 |
| POST   | `/assets`                         | Admin           | Register new asset              |
| PATCH  | `/assets/{id}`                    | Tech / Admin    | Update asset                    |
| GET    | `/users`                          | Admin           | List users                      |
| POST   | `/users`                          | Admin           | Create user                     |

---

## Configuration

```env
# Required
POSTGRES_PASSWORD=change-me
SECRET_KEY=change-me-use-a-64-char-random-string
FIRST_ADMIN_PASSWORD=ChangeMe123!

# Optional
POSTGRES_DB=ticketflow
POSTGRES_USER=ticketflow
API_PORT=8000
DASHBOARD_PORT=3000
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
```

---

## Roadmap

- [ ] Email notifications on ticket assignment and SLA breach
- [ ] CSV/PDF export for asset inventory
- [ ] Customer-facing ticket portal (separate role)
- [ ] LDAP / Active Directory SSO
- [ ] Recurring maintenance task templates
- [ ] Mobile-responsive dashboard

---

## Technical Highlights

**Built from 15 years of real IT operations**
Most ITSM tutorials model tickets as simple bug trackers. Real IT workflows involve SLA tiers, warranty lookups mid-ticket, asset-to-ticket linking so the tech can see the machine history before touching it, and an audit trail that survives staff turnover. TicketFlow models all of this from day one because these are the things that actually matter in a shop handling 20+ tickets a day.

**Append-only audit log**
Every mutation (status change, assignment, asset update) appends a row to `audit_events` — it is never deleted or updated. This is enforced at the application layer: the audit logger is called as a side-effect of every write handler and the table has no `UPDATE` or `DELETE` permissions granted. This makes the audit log forensically reliable even if the application has a bug.

**SLA engine as a separate concern**
The SLA breach checker runs as a background asyncio task, not as part of the ticket write path. It periodically queries all open tickets against their SLA deadline and updates a `sla_status` column. This keeps ticket creation fast and decouples SLA logic from business logic — changing SLA rules doesn't require touching the ticket API.

**RBAC at the route level**
Roles (Admin / Technician / End-User) are enforced via FastAPI `Depends()` decorators on each route — not at the data layer. This means the permission model is explicit and visible in the router file, not hidden in ORM logic. End-Users can only see their own tickets; Technicians can update status; only Admins can create users or delete assets.

---

## What I Learned Building This

- Modeling a real ticket lifecycle (Open → In Progress → Pending Customer → Resolved → Closed) correctly requires thinking about *which transitions are legal*, not just which states exist. FastAPI's 422 validation at the status-transition endpoint enforces this at the API boundary.
- The append-only audit log pattern is simple to implement but powerful: the key insight is that you never update or delete audit rows — you only insert. Enforcing this at the DB permission level (not just app convention) makes it genuinely reliable.
- bcrypt's intentional slowness (cost factor 12 default) is not a problem for login but *is* a problem for tests if you hash passwords in test fixtures. The fix is to reduce the cost factor in the test environment — learning this saved significant test suite runtime.
- FastAPI's auto-generated OpenAPI docs at `/docs` become genuinely useful when you take the time to add `response_model`, `status_code`, and `summary` parameters to every route. It makes the docs actually match the API instead of being a skeleton.

---

## License

MIT © Daniel Pall
