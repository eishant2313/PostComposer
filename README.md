# PostComposer

A production-quality social media post composer & scheduling platform.

Supports **Instagram, Facebook, LinkedIn, X (Twitter) and Threads** — draft
management, scheduling calendar, analytics, role-based access control
(Admin / Editor / Viewer), and JWT authentication.

> ✅ **Build status**: All 11 planned stages are complete.
> **1.** Project Setup · **2.** Authentication · **3.** Dashboard · **4.** Redux Store · **5.** Post Composer · **6.** Draft Management · **7.** Calendar Scheduling · **8.** Analytics · **9.** User Management · **10.** Testing · **11.** Deployment.

---

## Tech Stack

| Layer      | Tech                                                              |
|------------|--------------------------------------------------------------------|
| Frontend   | React 19, Vite, React Router DOM, Redux Toolkit, Tailwind CSS      |
| Forms      | React Hook Form                                                   |
| Calendar   | React Big Calendar                                                 |
| Charts     | Recharts                                                           |
| Backend    | Node.js, Express.js                                                |
| Database   | MongoDB + Mongoose                                                 |
| Auth       | JWT + bcrypt                                                       |
| HTTP       | Axios                                                               |
| Testing    | Jest + React Testing Library                                       |

## Monorepo Structure

```
postcomposer/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── app/            # Redux store, root reducer, listener middleware, hooks
│   │   ├── assets/         # Static assets
│   │   ├── components/     # Shared/reusable UI (layout, common, ui, composer, drafts, calendar, analytics, users)
│   │   ├── features/       # Redux Toolkit slices, feature-scoped logic
│   │   │   ├── auth/
│   │   │   ├── posts/
│   │   │   ├── drafts/
│   │   │   ├── scheduling/
│   │   │   ├── analytics/
│   │   │   ├── users/
│   │   │   └── ui/
│   │   ├── pages/          # Route-level page components (+ *.test.jsx)
│   │   ├── routes/         # Route guards, router config
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Helpers, constants, validators
│   │   └── styles/         # Tailwind entry, global CSS, calendar overrides
│   └── ...config files (vite, tailwind, jest, babel)
│
├── server/                  # Express + MongoDB backend
│   ├── config/              # DB connection, env config
│   ├── models/              # Mongoose schemas (User, Post)
│   ├── controllers/         # Route handlers / business logic
│   ├── routes/               # Express routers
│   ├── middleware/           # Auth, RBAC, validation, error handling
│   ├── utils/                 # Helpers (JWT signing, platform rules)
│   ├── seed/                  # Sample seed data & seed script
│   ├── tests/                  # Jest + Supertest, in-memory MongoDB
│   ├── app.js                   # Express app (no side effects — Supertest imports this)
│   └── server.js                # Thin runtime entry: connectDB() + app.listen()
│
└── README.md
```

## Getting Started (Project Setup Stage)

### Prerequisites
- Node.js 18+
- npm 9+
- MongoDB running locally (or an Atlas connection string)

### 1. Install dependencies

```bash
# From the repo root
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

Copy the example env file and fill in your own values:

```bash
cd server
cp .env.example .env
```

`server/.env.example`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/postcomposer
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

The client reads its API base URL from `client/.env`:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Run in development

```bash
# Terminal 1 — backend
cd server
npm run dev

# Terminal 2 — frontend
cd client
npm run dev
```

The client runs at `http://localhost:5173`, the API at `http://localhost:5000/api`.

### 4. Seed sample data

```bash
cd server
npm run seed
```

---

## Authentication & RBAC (Stage 2)

JWT-based auth with three roles: **admin**, **editor** (default on
self-registration), **viewer**.

### API endpoints

| Method | Endpoint                   | Access        | Description                  |
|--------|-----------------------------|---------------|-------------------------------|
| POST   | `/api/auth/register`        | Public        | Create an account (role: editor) |
| POST   | `/api/auth/login`            | Public        | Log in, returns `{ user, token }` |
| POST   | `/api/auth/logout`           | Private       | Stateless client-side logout hook |
| GET    | `/api/auth/me`                | Private       | Get the current user          |
| PUT    | `/api/auth/me`                | Private       | Update name / avatar          |
| PUT    | `/api/auth/change-password`   | Private       | Change password               |

Send the JWT as `Authorization: Bearer <token>` on all private routes.
Protect routes server-side with `protect` (verifies the token) and
`authorize('admin', 'editor', ...)` (RBAC) from
`server/middleware/authMiddleware.js`.

### Frontend pieces

- `features/auth/authSlice.js` — Redux Toolkit slice with `registerUser`,
  `loginUser`, `loadCurrentUser`, `logoutUser`, `updateProfile` thunks and
  memoized selectors (`createSelector`) for `currentUser`, `isAuthenticated`,
  `userRole`, etc.
- `routes/ProtectedRoute.jsx` — redirects unauthenticated users to `/login`.
- `routes/RoleRoute.jsx` — nested guard for role-restricted routes/pages.
- `hooks/useAuthInit.js` — restores a session from a stored token on app
  load and reacts to a global 401 (session expiry) by logging the user out.
- `utils/api.js` — shared Axios instance that attaches the JWT and
  normalizes error responses.

### Demo credentials (after running `npm run seed`)

| Role   | Email                       | Password        |
|--------|------------------------------|------------------|
| Admin  | admin@postcomposer.dev        | Password123!     |
| Editor | editor@postcomposer.dev        | Password123!     |
| Viewer | viewer@postcomposer.dev         | Password123!     |

## Dashboard Layout (Stage 3)

Fully responsive authenticated shell, role-aware navigation:

- `components/layout/DashboardLayout.jsx` — composes Sidebar + Navbar + Footer
  around a routed `<Outlet />`; auto-closes the mobile drawer on navigation.
- `components/layout/Sidebar.jsx` — static rail on desktop (collapsible to an
  icon-only 72px rail), slide-over drawer with backdrop on mobile. Nav items
  are filtered per-user via `components/layout/navConfig.js`, which declares
  which roles (`admin` / `editor` / `viewer`) can see each entry — e.g. "User
  Management" only renders for admins.
- `components/layout/Navbar.jsx` — hamburger (mobile) / collapse toggle
  (desktop), current page title, and a user menu (avatar initials, role
  badge, logout).
- `components/layout/Footer.jsx` — simple footer.
- `features/ui/uiSlice.js` — Redux slice holding `isMobileSidebarOpen` /
  `isSidebarCollapsed`, with memoized selectors.
- Routes for Composer, Drafts, Calendar, Analytics, and User Management are
  wired up now (with RBAC guards already in place) but render a
  `ComingSoonPage` placeholder until their respective build stages land.

## Redux Store (Stage 4)

Formalizes the store architecture that every subsequent feature slice plugs
into:

- `app/rootReducer.js` — combines all slice reducers. Also implements the
  standard "reset the whole store" pattern: dispatching the internal
  `RESET_STATE` action reinitializes every slice to its initial state
  **except `ui`** (sidebar-collapsed etc. are device preferences, not user
  data, so they survive a logout).
- `app/listenerMiddleware.js` — a `createListenerMiddleware` instance that
  watches for `logoutUser.fulfilled` / `sessionExpired` and dispatches the
  reset — so future slices (posts, drafts, scheduling, users) are cleared
  on logout automatically, with zero per-slice logout handling required.
- `app/store.js` — exports a `setupStore(preloadedState)` factory (not just
  a bare singleton), so Stage 10 tests can spin up an isolated store with
  custom preloaded state:
  ```js
  const store = setupStore({ auth: { user: mockUser, token: 'x' } });
  render(<Provider store={store}><Composer /></Provider>);
  ```
- `app/selectors.js` — demonstrates composing memoized selectors **across**
  slice boundaries with `createSelector` (`selectSidebarContext` combines
  `auth.role` + two `ui` fields into one selector, used by `Sidebar` so it
  only re-renders when one of those three values actually changes).

### Conventions for new slices (Stages 5–9)

1. Create `features/<name>/<name>Slice.js` with `createSlice` +
   `createAsyncThunk`s calling `utils/api.js`.
2. Export raw selectors from the slice, wrapped in `createSelector` for any
   derived/computed value (filtered lists, counts, etc.).
3. Register the reducer in `app/rootReducer.js`.
4. Nothing else — logout-reset and devtools are inherited automatically.

## Post Composer (Stage 5)

Compose one post targeting any combination of Instagram, Facebook,
LinkedIn, X, and Threads, with live per-platform character/hashtag counts
against real platform limits.

| Platform     | Character limit | Hashtag limit |
|--------------|------------------|----------------|
| Instagram    | 2,200            | 30             |
| Facebook     | 63,206           | —              |
| LinkedIn     | 3,000            | —              |
| X (Twitter)  | 280              | —              |
| Threads      | 500              | —              |

- **`server/models/Post.js`** — single collection for drafts, scheduled,
  and published posts (`status: draft | scheduled | published`). Content
  is shared across selected platforms — the Composer validates it against
  the *strictest* limit among whatever platforms are checked.
- **`server/utils/platformRules.js`** — the source of truth for limits;
  `client/src/utils/platformRules.js` mirrors it so the UI can validate
  without a round trip (keep the two in sync if limits ever change).
- **`server/routes/postRoutes.js`** — `GET /api/posts`, `GET /api/posts/:id`
  readable by any role; `POST/PUT/DELETE` and `POST /:id/duplicate`
  restricted to `admin`/`editor` (viewers are read-only).
- **`features/posts/postsSlice.js`** — holds the *in-progress* Composer
  form (not the list of saved drafts — that's Stage 6's `draftsSlice`),
  with a memoized `selectComposerValidation` selector.
- **`pages/ComposerPage.jsx`** + `components/composer/*` — platform chip
  selector, shared content textarea with live counters, media URL
  attachments, and a draft-vs-schedule toggle with a datetime picker.
  Route is `admin`/`editor` only via `RoleRoute`.

Media attachment is URL-based in this build (paste an already-hosted
image/video link) — a full upload pipeline would need object storage/CDN
integration, out of scope here.

## Draft Management (Stage 6)

Reuses the Post CRUD/duplicate endpoints built in Stage 5 — no backend
changes were needed here, just the list-oriented frontend:

- **`features/drafts/draftsSlice.js`** — separate from `postsSlice`
  (which owns the single in-progress Composer form) by design: this slice
  owns the *list* — search term, pagination, and per-item in-flight
  delete/duplicate tracking (`actioningIds`) so only the button you clicked
  shows a spinner, not the whole list.
- **`pages/DraftsPage.jsx`** — debounced search (400ms) against the
  backend's MongoDB text index, pagination, empty/loading states.
- **`components/drafts/DraftCard.jsx`** — preview card with platform
  icons, relative "updated X ago" timestamp, and Edit/Duplicate/Delete.
  Viewers see a "View only" badge instead of write actions — matching the
  backend's RBAC, which would reject those calls with a 403 anyway.
- **`components/common/ConfirmDialog.jsx`** — reusable confirmation modal
  for delete, now used here and reusable in later stages (e.g. removing a
  scheduled post, deactivating a user).

## Calendar Scheduling (Stage 7)

Again, no new backend endpoints — `PUT /api/posts/:id` (update status/
scheduledAt) and `DELETE /api/posts/:id` from Stage 5 cover everything the
calendar needs.

- **`features/scheduling/schedulingSlice.js`** — fetches scheduled posts
  for whatever date range is currently visible (`fetchScheduledPosts`),
  plus `reschedulePost` (drag-and-drop), `unschedulePost` (send back to
  drafts), and `deleteScheduledPost`. `selectCalendarEvents` is a memoized
  selector mapping raw Post documents into the `{ id, title, start, end,
  resource }` shape `react-big-calendar` expects.
- **`pages/CalendarPage.jsx`** — `react-big-calendar` with the
  `dragAndDrop` addon, a `date-fns` localizer, month/week/day views. On
  `onRangeChange` (fired on mount and on every navigation), it refetches
  only the posts in the newly visible range rather than loading everything
  up front.
- **`components/calendar/CalendarEvent.jsx`** — compact custom event
  renderer showing up to 3 platform icons + title on the grid.
- **`components/calendar/EventDetailsModal.jsx`** — click an event to see
  the full post + Edit / Move to drafts / Delete. Editors/admins can also
  drag an event to a new day or time to reschedule it directly on the
  grid; Viewers see the calendar read-only (`draggableAccessor` returns
  `false` for their role, and the action buttons are hidden).
- **`styles/calendar-overrides.css`** — restyles the library's fairly
  plain default look (buttons, today highlight, event pills) to match the
  app's rounded/soft-shadow aesthetic.

## Analytics (Stage 8)

Honest scope note: this build has no live integration with Instagram,
Facebook, LinkedIn, X, or Threads, so there's no real engagement data
(likes/shares/impressions) to show. Everything here is computed from
what PostComposer actually knows about the posts stored in it.

- **`GET /api/analytics/summary`** (`server/controllers/analyticsController.js`)
  — a single aggregation endpoint returning: post counts by status
  (draft/scheduled/published), counts by platform (via `$unwind` +
  `$group` on the `platforms` array), a 30-day posts-created trend, and
  how many posts are scheduled in the next 7 days. Read-only for every
  role, including viewer.
- **`features/analytics/analyticsSlice.js`** — fetches the summary once
  and derives everything the UI needs via memoized selectors
  (`selectPlatformChartData`, `selectPostsOverTimeChartData`,
  `selectStatusCounts`) so chart components don't reshape data on every
  render.
- **`pages/AnalyticsPage.jsx`** — stat cards (reusing Stage 3's
  `StatCard`) + `components/analytics/PlatformBreakdownChart.jsx` (Recharts
  donut chart, colored with each platform's real brand color) +
  `PostsTrendChart.jsx` (30-day area chart).
- **`pages/DashboardPage.jsx`** — updated to pull the same summary, so the
  stat cards that showed "—" placeholders since Stage 3 now show real
  numbers.

## User Management (Stage 9)

Admin-only. Every route in `server/routes/userRoutes.js` requires the
`admin` role — this resource (accounts, roles, activation) is more
sensitive than posts, where at least viewers could read.

- **Last-admin safeguard**: `server/controllers/userController.js` refuses
  to demote, deactivate, or delete the last remaining active admin, so
  there's no way to accidentally lock every admin out with nobody left to
  undo it.
- **Self-modification safeguard**: an admin can't change their own role,
  deactivate, or delete their own account through this resource — profile
  edits for yourself go through `/api/auth/me` instead.
- **No email service**: "Add user" creates the account directly with an
  admin-set initial password (shared out-of-band) rather than sending a
  real invite email — there's no mail provider wired into this build.
- **`features/users/usersSlice.js`** — search/pagination, `inviteUser`,
  `updateUserRole`, `updateUserStatus`, `deleteUser`, with per-user
  `actioningIds` tracking so only the row being changed shows a disabled/
  loading state.
- **`pages/UserManagementPage.jsx`** — table with inline role `<select>`,
  a clickable Active/Deactivated status pill, and delete. Your own row has
  role/status/delete controls disabled and is labeled "(you)" — this
  mirrors the backend safeguard so the UI never lets you attempt the
  blocked action in the first place.

## Testing (Stage 10)

Honest scope note up front: this environment can't run `npm install` (no
network access), so these tests are written and statically verified
(syntax-checked with a real Babel-equivalent AST tool, every import/export
cross-checked by hand) but **not actually executed**. Run `npm test` in
both `client/` and `server/` after installing to confirm — that's the
first thing to do after cloning this.

### Backend — Jest + Supertest

`server/app.js` was split out of `server.js` specifically for testability:
it's the Express app with all middleware/routes/error-handling and zero
side effects (no `connectDB()`, no `app.listen()`), so Supertest can drive
it in-process. `server.js` is now a thin wrapper: connect the real DB,
then `app.listen()`.

Each test file gets an isolated **in-memory MongoDB** via
`mongodb-memory-server` (`tests/testDb.js`) — no real database needed, and
no risk of tests polluting each other or a real dataset.

```bash
cd server
npm install
npm test
```

| File | Covers |
|---|---|
| `tests/auth.test.js` | Register always assigns `editor` (never self-promotes to admin), duplicate-email 409, password-length validation, login success/failure, deactivated-account login block, `/me` with/without/invalid token |
| `tests/posts.test.js` | RBAC (viewer blocked from writes, editor allowed, viewer can still read), platform character-limit validation (X's 280 vs. LinkedIn's 3000 against the *same* content), scheduled-post requires `scheduledAt`, duplicate resets status to draft |
| `tests/users.test.js` | Admin-only RBAC, and the three self-modification guards (can't change own role/status/delete self) — including verifying the DB is genuinely unchanged, not just that the response was rejected |
| `tests/userGuards.unit.test.js` | The `assertNotLastAdmin` guard tested directly. Worth calling out *why* it's a separate unit test: its "zero admins remain" branch is unreachable through the public API in practice, because the self-modification block always fires first for any self-targeting action, and any other-targeting action always leaves the acting admin themselves in place. It's real defense-in-depth, not dead code — this test proves the function itself is correct in isolation rather than trying to contrive an unrealistic HTTP-level scenario that doesn't actually exercise it. |

**Not covered**: analytics aggregation pipeline, drafts/scheduling
endpoints (they reuse the same posts controller already tested), rate
limiting, seed script.

### Frontend — Jest + React Testing Library

```bash
cd client
npm install
npm test
```

| File | Covers |
|---|---|
| `features/auth/authSlice.test.js` | Reducers (login/register store token to `localStorage`, logout/session-expiry clear it) and selectors (`selectIsAuthenticated` requires *both* token and user) |
| `features/posts/postsSlice.test.js` | Composer reducers (toggle platform, de-duplicated media URLs, hydrating from a fetched post) and — the most important test in this file — `selectComposerValidation`: proves the *same content* is flagged over X's 280-char limit but not LinkedIn's 3000-char limit, and proves the selector actually memoizes (reference-equal output for unchanged input) |
| `components/ui/Button.test.jsx` | Render, click handling, disabled+spinner while loading |
| `pages/LoginPage.test.jsx` | Full integration: real Redux store via `setupStore()` (the factory built in Stage 4 specifically for this), mocked `utils/api` and `react-hot-toast`. Covers client-side validation blocking submission, a successful login actually updating store state and `localStorage`, and a failed login showing the right error without touching store state. |

**A real bug this stage caught and fixed**: `store.js` and `utils/api.js`
use Vite's `import.meta.env.X` syntax, which is invalid once Jest's Babel
transform compiles to CommonJS — it's a parse-time error, not a runtime
one. Fixed with `client/babel-plugin-transform-import-meta-env.cjs`, a
small plugin (Jest-only; Vite has its own transform and never reads
`babel.config.cjs`) that rewrites `import.meta.env.X` to `process.env.X`.

**Not covered**: the Composer/Calendar/Analytics/User-management *pages*
end-to-end (only Login is tested at that level — establishing the pattern
so more page-level tests are a matter of following it), route guards in
isolation, the Visualizer-style calendar drag interaction (jsdom doesn't
implement real drag-and-drop well enough to make this worthwhile without
a browser-based tool like Playwright).

## Deployment (Stage 11)

### Docker (full stack, one command)

```bash
# From the repo root
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
```

This starts three containers: `mongo` (with a persisted volume), `server`
(the API, built from `server/Dockerfile`), and `client` (the built SPA
served by nginx, from `client/Dockerfile`). Visit `http://localhost:8080`;
the API is at `http://localhost:5000/api`.

- **`server/Dockerfile`** — multi-stage, production deps only, runs as a
  non-root user, has a container-level healthcheck against `/api/health`.
- **`client/Dockerfile`** — multi-stage: builds the Vite app, then serves
  the static output via nginx. `client/nginx.conf` adds SPA fallback
  routing (so refreshing on `/composer/abc123` doesn't 404), gzip, and
  long-lived cache headers on hashed assets.
- Vite inlines `VITE_*` env vars at **build** time, not runtime — the API
  URL is passed as a Docker build arg (`--build-arg VITE_API_BASE_URL=...`),
  already wired into `docker-compose.yml`.

### Deploying without Docker

**Backend** — any Node host works (Render, Railway, Fly.io, a plain VPS).
Point it at a MongoDB Atlas connection string, set the env vars from
`server/.env.example`, and run `npm ci && npm start`. The `/api/health`
endpoint is there for the platform's health check / load balancer.

**Frontend** — `npm run build` in `client/` produces a static `dist/`
folder deployable to Vercel, Netlify, Cloudflare Pages, or any static
host/CDN. Set `VITE_API_BASE_URL` to the deployed backend's URL as a
build-time environment variable on whichever platform you use.

**Database** — MongoDB Atlas free tier is the easiest path; grab the
connection string and use it as `MONGO_URI`.

### Environment variables reference

| Variable | Where | Required | Notes |
|---|---|---|---|
| `MONGO_URI` | server | ✅ | Local: `mongodb://127.0.0.1:27017/postcomposer`. Atlas: the SRV string from the Atlas dashboard. |
| `JWT_SECRET` | server | ✅ | Generate with `openssl rand -hex 32` — never reuse the value in `.env.example`. |
| `JWT_EXPIRES_IN` | server | — | Defaults to `7d`. |
| `PORT` | server | — | Defaults to `5000`. |
| `CLIENT_URL` | server | ✅ (prod) | Must match the deployed frontend's origin exactly, or CORS blocks every request. |
| `NODE_ENV` | server | — | Set to `production` in deployed environments (disables morgan's dev logging, tightens error responses). |
| `VITE_API_BASE_URL` | client (build-time) | ✅ (prod) | The deployed backend's `/api` URL. Baked in at build time — changing it requires a rebuild, not just a redeploy. |

### CI

`.github/workflows/ci.yml` runs on every push/PR to `main`: server tests,
client lint + tests + build, then a sanity build of both Docker images.
**Note**: this requires `package-lock.json` to exist in both `client/`
and `server/` — run `npm install` locally once and commit the generated
lockfiles before pushing, or `actions/setup-node`'s cache step will fail
looking for a lockfile that isn't there yet.

### Before going live — a short security checklist

- [ ] Generate a real `JWT_SECRET` (32+ random bytes) — don't ship the placeholder.
- [ ] Set `CLIENT_URL` to the exact deployed frontend origin (protocol + host + port, no trailing slash).
- [ ] Confirm MongoDB Atlas network access is IP-restricted, not open to `0.0.0.0/0`.
- [ ] Set `NODE_ENV=production` on the server.
- [ ] Rotate the seeded demo accounts' passwords (`npm run seed:destroy` removes them entirely) before this is anything but a local demo.
- [ ] Consider fronting the API with HTTPS (a platform like Render/Railway does this automatically; a raw VPS needs a reverse proxy + cert, e.g. Caddy or nginx + Let's Encrypt).

---

## Build Roadmap

1. ✅ Project setup
2. ✅ Authentication
3. ✅ Dashboard
4. ✅ Redux store
5. ✅ Post Composer
6. ✅ Draft Management
7. ✅ Calendar Scheduling
8. ✅ Analytics
9. ✅ User Management
10. ✅ Testing
11. ✅ Deployment
8. ⬜ Analytics
9. ⬜ User Management
10. ⬜ Testing
11. ⬜ Deployment

Each stage will extend this README with the relevant setup/usage notes.
