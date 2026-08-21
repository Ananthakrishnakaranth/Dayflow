# Dayflow

A full-stack web app with a Next.js client and an Express + Prisma API server.

## Project structure

```
Dayflow/
├── client/   # Next.js (App Router) frontend
└── server/   # Express + Prisma API
```

## Tech stack

**Client** — Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form + Zod

**Server** — Express 5, Prisma 7 (SQLite), JWT auth, TypeScript

## Getting started

### Prerequisites

- Node.js 20+
- npm

### Server

```bash
cd server
npm install
npm run dev        # starts the API with tsx watch
```

Other useful scripts:

```bash
npm run migrate    # run Prisma migrations
npm run seed       # seed the database
npm run studio     # open Prisma Studio
npm run build      # compile TypeScript
```

### Client

```bash
cd client
npm install
npm run dev         # starts Next.js on http://localhost:3000
```

## Environment variables

Each app loads its own `.env` file (not committed — see `.env.example` if present). Do not commit real secrets.

## License

ISC
