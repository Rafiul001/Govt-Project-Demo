# govt-project

A full-stack TypeScript application built on the [Bun](https://bun.sh) runtime, pairing a
[Hono](https://hono.dev) API backend with a [TanStack Start](https://tanstack.com/start) +
React frontend powered by Vite. Persistence is handled with [Mongoose](https://mongoosejs.com)
(MongoDB).

## Tech Stack

| Layer    | Technology                                          |
| -------- | --------------------------------------------------- |
| Runtime  | Bun 1.3.x                                            |
| Backend  | Hono (port **8000**)                                 |
| Frontend | TanStack Router/Start + React 19 + Vite (port **3000**) |
| Database | MongoDB via Mongoose                                 |
| Auth     | JWT (`hono/jwt`) in httpOnly cookies, `Bun.password` hashing |
| Validation | Zod + `@hono/zod-validator`                       |
| Media    | Cloudinary (image upload/replace/delete)            |
| Styling  | Tailwind CSS                                         |
| Language | TypeScript (strict)                                  |

## Project Structure

```
govt-project/
├── package.json            # Root scripts, server deps (hono, mongoose)
├── tsconfig.json           # Root TS config; @shared/* path alias
├── bun.lock
├── setup.txt               # AI prompt describing how to rebuild this setup
└── src/
    ├── server/
    │   ├── index.ts        # Hono app — default export pins port 8000
    │   ├── config/         # Typed env config (requireEnv); auth, cloudinary, db
    │   ├── routes/         # Hono routers (admin.router.ts, notice.router.ts)
    │   ├── middlewares/    # authenticator (JWT cookie), requireAdminType guard
    │   ├── service/        # Cloudinary image upload/replace/delete
    │   ├── scripts/        # One-off scripts (createSuperAdmin.ts)
    │   └── utils/          # dbConnection (Mongoose), auth (JWT/cookie helpers)
    ├── client/             # TanStack Start + React + Vite app (own package.json)
    │   ├── package.json     # Client deps & scripts (dev runs Vite on port 3000)
    │   ├── vite.config.ts
    │   ├── public/          # Static assets (favicon, manifest, logos)
    │   └── src/
    │       ├── router.tsx          # Router setup
    │       ├── routeTree.gen.ts     # Generated route tree (tsr generate)
    │       ├── routes/              # File-based routes (__root.tsx, index.tsx)
    │       └── styles.css           # Tailwind entry
    └── shared/             # Code shared across server & client (@shared/*)
        ├── db/
        │   ├── constant/DB.ts       # Collection name constants
        │   └── models/Admin.ts      # Mongoose Admin model & document type
        ├── enums/admin.ts           # Admin type enum (SUPER_ADMIN, DISTRICT_ADMIN)
        ├── validators/              # Zod strictObject schemas (admin, notice)
        └── types/index.ts           # Shared helper types (e.g. TWithObjectId)
```

### Path aliases

- Root (`tsconfig.json`): `@shared/*` → `src/shared/*`
- Client (`src/client/package.json`): `#/*` → `src/client/src/*`

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.3 or newer
- A running MongoDB instance (for database-backed features)

### Install

```sh
bun install
```

> The frontend in `src/client` has its own dependencies. If they aren't installed yet,
> run `bun install` inside `src/client` as well.

### Environment variables

Bun auto-loads `.env` into `process.env`. Copy `.env.example` to `.env` and fill it in;
the server validates required variables on startup (via `requireEnv`) and throws if any
are missing.

| Variable               | Required | Description                                              |
| ---------------------- | -------- | -------------------------------------------------------- |
| `PORT`                 | no       | Server port (default `8000`)                             |
| `NODE_ENV`             | no       | `production` enables the `secure` flag on auth cookies   |
| `MONGODB_URI`          | yes      | MongoDB connection string                                |
| `CLOUDINARY_URL`       | yes      | `cloudinary://<api_key>:<api_secret>@<cloud_name>`       |
| `CLOUDINARY_FOLDER`    | no       | Upload folder (default `govt-project`)                   |
| `ACCESS_TOKEN_SECRET`  | yes      | Secret for signing short-lived access tokens             |
| `REFRESH_TOKEN_SECRET` | yes      | Secret for signing long-lived refresh tokens             |
| `ACCESS_TOKEN_TTL`     | no       | Access token lifetime in seconds (default `900` = 15m)   |
| `REFRESH_TOKEN_TTL`    | no       | Refresh token lifetime in seconds (default `604800` = 7d)|

### Run (development)

```sh
bun run dev
```

This starts both processes concurrently with labeled, color-coded output:

- **Backend** → http://localhost:8000 (`[server]`)
- **Frontend** → http://localhost:3000 (`[client]`)

Open **http://localhost:3000** in your browser.

## Scripts

Defined in the root [`package.json`](package.json):

| Script           | Description                                              |
| ---------------- | -------------------------------------------------------- |
| `dev`            | Runs server + client concurrently via `concurrently`     |
| `dev:server`     | Hot-reloading Hono server (`bun run --hot src/server/index.ts`) |
| `dev:client`     | Vite dev server for the client (`bun run --cwd src/client dev`) |

## API

The Hono backend is mounted under `/` with routers grouped by resource. Requests and
responses are validated with Zod via `@hono/zod-validator`.

### Authentication

Admins authenticate by name + password. On login the server issues two JWTs delivered as
**httpOnly cookies**: a short-lived `access_token` and a long-lived `refresh_token`.
Passwords are hashed with `Bun.password` (argon2). Protected routes use the `authenticator`
middleware, which verifies the access cookie and exposes the current admin to handlers via
`c.get("admin")` (typed through the `THonoAppBindings` Hono bindings). `requireAdminType(...)`
restricts a route to specific admin types.

### Admin routes (`/admin`)

| Method & Path         | Auth          | Validates       | Description                              |
| --------------------- | ------------- | --------------- | ---------------------------------------- |
| `POST /admin/login`   | public        | form            | Log in; sets access + refresh cookies    |
| `POST /admin/refresh` | refresh cookie| —               | Rotate tokens from the refresh cookie    |
| `POST /admin/logout`  | access token  | —               | Clear auth cookies                       |
| `GET /admin/me`       | access token  | —               | Current authenticated admin              |
| `GET /admin`          | SUPER_ADMIN   | query           | List/filter admins (search, pagination)  |
| `POST /admin`         | SUPER_ADMIN   | json            | Create an admin                          |
| `PATCH /admin/:adminId` | SUPER_ADMIN | param + json    | Update an admin                          |

> Creating an admin requires `SUPER_ADMIN`, so seed the first one with the
> `src/server/scripts/createSuperAdmin.ts` script rather than the API.

## Notes

- Bun serves the server's default export, which **pins the port to 8000** (Bun otherwise
  defaults to 3000, which would collide with the client).
- If Bun is installed via Snap, `concurrently` may print a warning about spawning child
  processes; installing Bun outside Snap avoids it.
