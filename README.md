# tRPC + pnpm Workspace Monorepo

<p align="center">
  <img src="https://skillicons.dev/icons?i=ts,nodejs,express,pnpm,git,vscode" />
</p>

<h1 align="center">tRPC Workspace Playground</h1>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/tRPC-2596BE?style=flat-square" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white" />
</p>

A beginner-friendly project demonstrating how to build a type-safe API using **tRPC**, **Express**, and **pnpm Workspaces**.


  A beginner-friendly project for understanding pnpm Workspaces,
  Monorepos, tRPC Routers, Procedures, Queries, Mutations,
  and End-to-End Type Safety.

---

## What is tRPC?

tRPC allows you to create fully type-safe APIs without manually defining API contracts.

Traditional REST:

```ts
fetch("/api/users");
```

With tRPC:

```ts
const users = await trpc.user.getAll.query();
```

The frontend automatically knows the response type.

---

## Why Use tRPC?

### Problems with REST

* Types duplicated between frontend and backend
* No automatic autocomplete
* Frontend and backend can become out of sync
* Extra API documentation required

### Benefits of tRPC

* End-to-end type safety
* Full TypeScript autocomplete
* No duplicated types
* Better developer experience
* Shared API contract

---

## Why a Monorepo?

Without a monorepo:

```txt
frontend/
backend/
shared-types/
```

With a monorepo:

```txt
apps/
packages/
```

Benefits:

* Shared code
* Shared types
* Easier maintenance
* Single repository

---

## Project Structure

```txt
crud-app/
│
├── apps/
│   └── api/
│
├── packages/
│   └── trpc/
│
├── pnpm-workspace.yaml
└── package.json
```

---

## apps vs packages

### apps

Runnable applications.

```txt
apps/
├── web
├── api
├── admin
└── mobile
```

### packages

Reusable code.

```txt
packages/
├── trpc
├── ui
├── db
└── utils
```

---

## Why packages/trpc Exists

The purpose of this package is to share router definitions and types.

```txt
apps/api
     │
     ▼
packages/trpc
     ▲
     │
apps/web
```

The backend defines the router.

The frontend imports the router type.

---

## Setting Up pnpm Workspaces

### pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

This tells pnpm which folders belong to the workspace.

---

## Creating the Shared Package

### packages/trpc/package.json

```json
{
  "name": "@repo/trpc",
  "version": "1.0.0",
  "type": "module"
}
```

Workspace dependency:

```json
{
  "dependencies": {
    "@repo/trpc": "workspace:*"
  }
}
```

---

## Installing Dependencies

Always run from the root:

```bash
pnpm install
```

---

## Installing tRPC

```bash
pnpm add @trpc/server zod --filter @repo/trpc
```

---

## Creating the tRPC Factory

### packages/trpc/src/trpc.ts

```ts
import { initTRPC } from "@trpc/server";

const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;
```

---

## Understanding initTRPC

```ts
const t = initTRPC.create();
```

Creates the tRPC factory.

Provides:

```txt
router
procedure
middleware
context
```

For this project we use:

```txt
router
procedure
```

---

## Creating the Router

### packages/trpc/src/router.ts

```ts
import { router, publicProcedure } from "./trpc";

export const appRouter = router({
  hello: publicProcedure.query(() => {
    return {
      message: "Hello World",
    };
  }),
});
```

---

## What is a Router?

A router is a collection of procedures.

```txt
appRouter
├── hello
├── user
├── todo
└── auth
```

---

## What is a Procedure?

A procedure is similar to an API endpoint.

```ts
hello: publicProcedure.query(...)
```

Equivalent REST endpoint:

```http
GET /hello
```

---

## Query vs Mutation

### Query

Used for reading data.

```ts
publicProcedure.query(...)
```

Equivalent:

```http
GET
```

### Mutation

Used for modifying data.

```ts
publicProcedure.mutation(...)
```

Equivalent:

```http
POST
PUT
DELETE
```

---

## Exporting Router Types

### packages/trpc/src/index.ts

```ts
import { appRouter } from "./router";

export * from "./router";
export * from "./trpc";

export type AppRouter = typeof appRouter;
```

---

## Why AppRouter Matters

```ts
export type AppRouter = typeof appRouter;
```

This generates TypeScript types directly from the backend router.

Frontend automatically understands:

```ts
trpc.hello.query();
```

returns:

```ts
{
  message: string;
}
```

without manually creating types.

---

## Creating the Express Server

Install:

```bash
pnpm add express cors @trpc/server --filter api
pnpm add -D @types/express @types/cors --filter api
```

### apps/api/src/index.ts

```ts
import express from "express";
import cors from "cors";

import { createExpressMiddleware } from "@trpc/server/adapters/express";

import { appRouter } from "@repo/trpc";

const app = express();

app.use(cors());

app.use(
  "/trpc",
  createExpressMiddleware({
    router: appRouter,
  })
);

app.listen(3001, () => {
  console.log("tRPC Server running on http://localhost:3001");
});
```

---

## Creating the Client

Install:

```bash
pnpm add @trpc/client --filter api
```

### apps/api/src/client.ts

```ts
import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";

import type { AppRouter } from "@repo/trpc";

const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: "http://localhost:3001/trpc",
    }),
  ],
});

async function main() {
  const response = await trpc.hello.query();

  console.log(response);
}

main();
```

---

## Running the Project

Start the server:

```bash
pnpm --filter api dev
```

In another terminal:

```bash
pnpm --filter api exec tsx src/client.ts
```

Output:

```json
{
  "message": "Hello World"
}
```

---

## End-to-End Type Safety

Backend:

```ts
hello: publicProcedure.query(() => {
  return {
    message: "Hello World",
  };
});
```

Frontend:

```ts
const response = await trpc.hello.query();

response.message;
```

No duplicate types.

No manual synchronization.

---

## Request Flow

```txt
Client
  │
  ▼
trpc.hello.query()
  │
  ▼
HTTP Request
  │
  ▼
Express + tRPC
  │
  ▼
appRouter
  │
  ▼
Procedure
  │
  ▼
Response
```

---

## What We Learned

* pnpm workspaces
* Monorepo architecture
* apps vs packages
* Workspace dependencies
* tRPC router
* tRPC procedures
* Query vs mutation
* Express adapter
* tRPC client
* AppRouter type sharing
* End-to-end type safety

This is the foundation for building larger applications with:

* Next.js
* React
* Express
* tRPC
* PostgreSQL
* Prisma
* Drizzle
* Turborepo

```
If it has helped you to understand tRPC,then ⭐ the repo. 

@Codewithpabitra 👋
```
