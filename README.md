# ApiLabs — Express Backend

Standalone Express.js backend that replaces all Next.js API routes.

## Folder Structure

```
express-backend/
├── src/
│   ├── index.js              # Entry point
│   ├── lib/db.js             # MongoDB connection
│   ├── middleware/auth.js    # JWT middleware
│   ├── models/index.js       # All Mongoose models
│   └── routes/
│       ├── auth.js           # POST /register, /login, GET /me, PUT /profile /password, POST /refresh
│       ├── collections.js    # GET/POST/PUT/PATCH/DELETE /collections
│       ├── environments.js   # GET/POST/PUT/DELETE /environments
│       ├── history.js        # GET/POST/DELETE /history
│       ├── proxy.js          # POST /proxy
│       └── echo.js           # GET /echo, GET /echo/sse
└── frontend-integration/     # Drop-in files for the Next.js frontend
    ├── lib/api-client.ts     # Typed API client (replaces all fetch("/api/..."))
    ├── lib/auth-context.tsx  # AuthProvider + useSession (replaces next-auth)
    ├── components/
    │   ├── providers.tsx     # Updated providers (uses AuthProvider)
    │   └── navbar.tsx        # Updated navbar
    └── app/auth/signin/page.tsx
```

---

## 1. Setup the backend

```bash
cd express-backend
cp .env.example .env
# Edit .env: set MONGODB_URI and JWT_SECRET

npm install
npm run dev        # development (nodemon)
npm start          # production
```

Server runs at **http://localhost:4000**

---

## 2. Configure the Next.js frontend

### Step 1 — Add env variable

In your Next.js root `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

For production:
```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

### Step 2 — Copy integration files

Copy from `frontend-integration/` into your Next.js project:

```
frontend-integration/lib/api-client.ts     → src/lib/api-client.ts
frontend-integration/lib/auth-context.tsx  → src/lib/auth-context.tsx
frontend-integration/components/providers.tsx → src/components/providers.tsx
frontend-integration/components/navbar.tsx    → src/components/navbar.tsx
frontend-integration/app/auth/signin/page.tsx → src/app/(auth)/auth/signin/page.tsx
```

### Step 3 — Remove next-auth

```bash
npm uninstall next-auth
```

Delete these Next.js API route files (no longer needed):
```
app/api/auth/[...nextauth]/route.ts   ← delete
app/api/collections/route.ts          ← delete
app/api/environments/route.ts         ← delete
app/api/history/route.ts              ← delete
app/api/proxy/route.ts                ← delete
app/api/echo/route.ts                 ← delete
app/api/echo/sse/route.ts             ← delete
lib/auth.ts                           ← delete
```

Delete the file `lib/auth.ts` (it was NextAuth config).

### Step 4 — Update imports across the codebase

Wherever you see `useSession` or `signIn`/`signOut` from `next-auth/react`, replace:

```tsx
// BEFORE
import { useSession, signIn, signOut } from "next-auth/react";

// AFTER
import { useSession, useAuth } from "@/lib/auth-context";
// Then: const { signIn, signOut } = useAuth();
```

Wherever you call `fetch("/api/collections")`, `fetch("/api/history")`, etc., replace with the typed API client:

```tsx
// BEFORE
const res = await fetch("/api/collections?type=REST");
const data = await res.json();

// AFTER
import { collectionsApi } from "@/lib/api-client";
const data = await collectionsApi.getAll("REST");
```

#### Quick reference — API client methods

| Old Next.js fetch | New API client call |
|---|---|
| `fetch("/api/collections?type=REST")` | `collectionsApi.getAll("REST")` |
| `fetch("/api/collections", { method: "POST", body: ... })` | `collectionsApi.create(name, parentId, type)` |
| `fetch("/api/collections", { method: "PUT", body: ... })` | `collectionsApi.saveRequest(colId, request, requestId?)` |
| `fetch("/api/collections?id=X", { method: "DELETE" })` | `collectionsApi.delete(id)` |
| `fetch("/api/environments")` | `environmentsApi.getAll()` |
| `fetch("/api/environments", { method: "POST", body: ... })` | `environmentsApi.create(name, variables)` |
| `fetch("/api/environments", { method: "PUT", body: ... })` | `environmentsApi.update(env)` |
| `fetch("/api/environments?id=X", { method: "DELETE" })` | `environmentsApi.delete(id)` |
| `fetch("/api/history")` | `historyApi.getAll()` |
| `fetch("/api/history", { method: "POST", body: ... })` | `historyApi.add(entry)` |
| `fetch("/api/history", { method: "DELETE" })` | `historyApi.deleteAll()` |
| `fetch("/api/proxy", { method: "POST", body: ... })` | `proxyApi.send(opts)` |

### Step 5 — Update collection-panel.tsx, history-panel.tsx, environment-selector.tsx

These three components contain the most `fetch` calls. Example diff for `collection-panel.tsx`:

```tsx
// BEFORE
const res = await fetch("/api/collections?type=REST");
if (res.ok) { const flatData = await res.json(); ... }

// AFTER
import { collectionsApi } from "@/lib/api-client";
const flatData = await collectionsApi.getAll("REST");
```

```tsx
// BEFORE
await fetch("/api/collections", { method: "POST", body: JSON.stringify({ name, parentId, requests: [], type: "REST" }) });

// AFTER
await collectionsApi.create(name, parentId, "REST");
```

### Step 6 — Update request-panel.tsx proxy call

```tsx
// BEFORE
const res = await fetch("/api/proxy", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url, method, headers: headerObj, params: paramObj, body: proxyBody }),
});

// AFTER
import { proxyApi } from "@/lib/api-client";
const data = await proxyApi.send({ url, method, headers: headerObj, params: paramObj, body: proxyBody });
```

---

## API Endpoints Reference

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | — | Register new user, returns `{ token, user }` |
| POST | `/login` | — | Login, returns `{ token, user }` |
| GET | `/me` | ✓ | Get current user profile |
| PUT | `/profile` | ✓ | Update name/image |
| PUT | `/password` | ✓ | Change password |
| POST | `/refresh` | ✓ | Get a fresh token |

### Collections — `/api/collections`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/?type=REST\|GRAPHQL` | List all collections |
| GET | `/:id` | Get single collection |
| POST | `/` | Create collection/folder |
| PUT | `/` | Save/update request in collection |
| PATCH | `/:id` | Rename collection |
| DELETE | `/?id=xxx` | Delete collection (+ children) |
| DELETE | `/:colId/requests/:reqId` | Delete a single request |

### Environments — `/api/environments`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List all environments |
| GET | `/:id` | Get single environment |
| POST | `/` | Create environment |
| PUT | `/` | Update environment (pass `_id` in body) |
| DELETE | `/?id=xxx` | Delete environment |

### History — `/api/history`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/?limit=50` | Get recent history |
| POST | `/` | Add history entry |
| DELETE | `/` | Clear all history |
| DELETE | `/:id` | Delete single entry |

### Proxy — `/api/proxy`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Forward request to any URL |

Body: `{ method, url, headers?, params?, body? }`

### Echo — `/api/echo`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Returns request info as JSON |
| POST | `/` | Echoes back request body |
| GET | `/sse` | Server-Sent Events stream (1 msg/sec) |

---

## Auth Flow (JWT)

1. User calls `/api/auth/login` → receives `{ token, user }`
2. Frontend stores token in `localStorage` via `tokenStore.set(token)`
3. All subsequent requests send `Authorization: Bearer <token>` header
4. Token expires after 7 days; call `/api/auth/refresh` to renew
5. On 401 response, `api-client.ts` auto-clears the token

---

## CORS

The backend is configured to accept requests from `CLIENT_URL` (default `http://localhost:3000`). For production, set `CLIENT_URL=https://your-frontend-domain.com` in `.env`.

---

## Production Deployment

### Backend (e.g. Railway / Render / Fly.io)
```bash
npm start
```
Set env vars: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`

### Frontend (Vercel / Netlify)
Set: `NEXT_PUBLIC_API_URL=https://your-backend-url.com/api`
