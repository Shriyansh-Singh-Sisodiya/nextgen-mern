# NextGen Business Transformation Consulting: MERN application

The original `NextGen_Landing_Page.html` converted into a React + Express + MongoDB application with a working enquiry form, a secure admin login and an enquiry-management dashboard.

```
nextgen-mern/
├── frontend/   React (Vite) - public landing page + /admin UI
└── backend/    Express REST API + Mongoose models + seed script + tests
```

## 1. What you get

* **Landing page**: the original HTML split into the 10 requested components (`Header`, `Hero`, `BusinessStrip`, `BusinessChallenges`, `ScaleFramework`, `Services`, `TransformationProcess`, `Founder`, `EnquiryForm`, `Footer`), using the **original CSS**.
* **Enquiry form**: validates, saves to MongoDB, *then* offers WhatsApp (same message format as the original).
* **Admin** (`/admin/login`): dashboard with live statistics and a 7-day chart, enquiry table (search, filters, sorting, backend pagination, status changes, notes, delete, CSV export), login activity, account settings.
* **No public registration**; the first admin is created with `npm run seed:admin`.

## 2. Quick start (local)

### Prerequisites
1. **Node.js 18+** (20 or 22 LTS recommended): https://nodejs.org. Check with `node -v`.
2. **MongoDB**, either:
   * *Local*: install MongoDB Community Server (https://www.mongodb.com/try/download/community) and make sure `mongod` is running on port 27017; **or**
   * *Atlas*: create a free cluster at https://www.mongodb.com/atlas, add a database user, allow your IP, and copy the connection string. **Put the database name in the URI**: `mongodb+srv://USER:PASS@cluster.xxxx.mongodb.net/nextgen_consulting?retryWrites=true&w=majority`.
3. **MongoDB Compass** (optional GUI): https://www.mongodb.com/products/compass

### Backend
```bash
cd nextgen-mern/backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```
Edit `backend/.env`:
* `JWT_SECRET`: generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
* `MONGO_URI`: local default already works; paste your Atlas URI if using Atlas.
* `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the first admin (password: 10-72 chars with upper-case, lower-case and a digit).

Create the initial admin, then start the API:
```bash
npm run seed:admin          # creates the admin; never overwrites an existing one
npm run dev                 # http://localhost:5000  (npm start for production mode)
```
After seeding, **delete `ADMIN_PASSWORD` from `.env`** and change the password in *Account Settings* after your first login.

### Frontend
```bash
cd nextgen-mern/frontend
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```
* `VITE_API_URL=http://localhost:5000/api` (leave empty to use the built-in dev proxy on `/api`)
* `VITE_WHATSAPP_NUMBER=`: optional, digits with country code, e.g. `919876543210`. **Empty = original behaviour** (WhatsApp opens and the customer picks the recipient). Nothing is invented.

### URLs
| What | URL |
|---|---|
| Landing page | http://localhost:5173 |
| Admin login | http://localhost:5173/admin/login |
| API health | http://localhost:5000/api/health |

### Try it
1. Open the landing page, fill in the form, press **Prepare WhatsApp enquiry**. The enquiry is saved first; WhatsApp then opens (or use the **Continue to WhatsApp** link if your browser blocks pop-ups).
2. Sign in at `/admin/login` and see the enquiry on the dashboard and under **All Enquiries**.
3. In Compass connect to your `MONGO_URI` and open the `nextgen_consulting` database → collections `admins`, `enquiries`, `loginlogs`.

## 3. Tests
```bash
cd backend
# MUST be a dedicated database whose name contains "test" (it is emptied on every run; the runner refuses other names)
export MONGO_URI_TEST=mongodb://127.0.0.1:27017/nextgen_consulting_test     # Windows: set MONGO_URI_TEST=...
npm test
```
25 integration tests (Vitest + Supertest) cover login/logout, cookie flags, generic errors, failed-login logging, CSRF, session invalidation, password change, enquiry validation (incl. NoSQL-operator payloads, limits, mass assignment), authorisation, search/filter/sort/pagination, status/notes/delete, dashboard numbers and CSV formula-injection escaping.

> Vitest is used instead of Jest because Jest's sandboxed VM breaks the MongoDB driver's connection handshake ("Missing required sub-document 'driver'"). The tests are otherwise standard `describe/test/expect`.

## 4. Production build
```bash
cd frontend && npm run build        # output in frontend/dist
cd ../backend && NODE_ENV=production npm start
```

## 5. Deployment

**Recommended: same-site via reverse proxy.** The session cookie is `HttpOnly`, so the most reliable setup is for the browser to talk to one site. With Vercel this is a rewrite:

1. **Database**: MongoDB Atlas → create cluster, DB user, network access (allow your backend host's IPs, or `0.0.0.0/0` with a strong password), copy the URI with `/nextgen_consulting`.
2. **Backend (Render or Railway)**: root directory `backend`, build `npm install`, start `npm start`. Set:
   ```
   NODE_ENV=production
   MONGO_URI=<atlas uri>
   JWT_SECRET=<48+ random bytes>
   JWT_EXPIRES_IN=8h
   CLIENT_URL=https://your-site.com
   TRUST_PROXY=1
   COOKIE_SAMESITE=lax
   LOGIN_LOG_RETENTION_DAYS=90
   ```
   Run the seed once from the platform shell (set `ADMIN_*` temporarily): `npm run seed:admin`.
3. **Frontend (Vercel)**: root directory `frontend`, framework Vite. Edit `frontend/vercel.json` and replace `YOUR-BACKEND-HOST` with your backend host. It forwards `/api/*` to the backend (so the cookie is first-party) and rewrites every other path to `index.html` (React Router refresh handling, e.g. refreshing `/admin/enquiries`). Set `VITE_API_URL=/api` and optionally `VITE_WHATSAPP_NUMBER`.
4. Visit `https://your-site.com/admin/login`.

**Separate sites** (e.g. `app.vercel.app` + `api.onrender.com`): cookies become third-party. Set `COOKIE_SAMESITE=none` (forces `Secure`, HTTPS only), `CLIENT_URL=https://app.vercel.app`, `VITE_API_URL=https://api.onrender.com/api`. Safari and some privacy-focused browsers block third-party cookies, so logins can silently fail; prefer a custom domain with subdomains of one registrable domain (e.g. `www.` + `api.example.com`) or the proxy above.

## 6. API reference
Responses use `{ success, message, data }`. Protected routes need the session cookie; state-changing ones also need the `X-CSRF-Token` header (the frontend does this automatically).

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | public |
| POST | `/api/enquiries` | public (rate-limited) |
| POST | `/api/auth/login` | public (rate-limited) |
| GET | `/api/auth/me` | admin |
| POST | `/api/auth/logout` | admin |
| PATCH | `/api/auth/profile`, `/api/auth/change-password` | admin |
| GET | `/api/enquiries` (`page, limit=10|25|50, search, status, priority, from, to, sort=newest|oldest|name|business`) | admin |
| GET | `/api/enquiries/export` (same filters, CSV) | admin |
| GET / PATCH / DELETE | `/api/enquiries/:id` (PATCH: `status`, `adminNotes` only) | admin |
| GET | `/api/dashboard/stats`, `/trends`, `/recent` | admin |
| GET | `/api/admin/login-activity` (`page, limit, status`) | admin |

## 7. Security design
* **Passwords**: bcrypt (cost 12); never returned or logged; unknown e-mails still run a bcrypt compare and return the same generic error.
* **Sessions**: JWT in an `HttpOnly` cookie (`Secure` in production / when `SameSite=None`), never in `localStorage`. Each admin has a `tokenVersion`; **logout and password change increment it**, so every previously issued token stops working server-side.
* **CSRF**: each token carries a random `csrf` claim. The SPA keeps it in memory (given by `/auth/login` and `/auth/me`) and sends it as `X-CSRF-Token`; mutating requests without a matching value get 403. Also `SameSite` cookies + a strict CORS allow-list.
* **Injection**: express-validator type checks (objects such as `{"$gt":""}` are rejected), `$`/`.` keys stripped from bodies, search text regex-escaped, whitelisted update fields, ObjectId checks.
* **Abuse limits**: login 10 failed attempts / 15 min / IP, enquiries 10 / hour / IP, global API limit, 20 kB body limit, Helmet headers.
* **CSV export**: every cell is quoted; values starting with `= + - @` (or tab/CR) get a leading `'` to defuse spreadsheet formulas.
* **XSS**: all user content is rendered as React text; no `dangerouslySetInnerHTML`.
* **Login logs** store only e-mail, outcome, time and (if known) admin id: never passwords or tokens. A TTL index deletes them after `LOGIN_LOG_RETENTION_DAYS` (default 90). Changing that value later requires dropping the old `createdAt_1` index on `loginlogs` so it is recreated.

## 8. Technical decisions and deviations (please read)
* **CSS scoping**: the original CSS was converted mechanically with every selector prefixed by `.ng` (wrapper around the landing page); `html`/`*`/`body` rules live in `global.css`. Admin CSS is prefixed with `.adm`. Neither can affect the other.
* **Landing changes**: only the form feedback area and the privacy sentence (replaced with your suggested wording). The button label, fields, options, limits and message format are unchanged. WhatsApp is never opened before the save succeeds; the *Continue to WhatsApp* link is always shown after a successful save as the pop-up fallback. The page does not claim delivery.
* **Message format**: kept exactly as the original (single line breaks between Name/Business/Priority/Challenge).
* **Extra files** beyond the requested tree: `backend/app.js` (app without `listen`, for tests), `backend/middleware/rateLimiters.js`, `backend/utils/*`, `backend/vitest.config.mjs`, `frontend/src/services/adminService.js`, `frontend/src/components/common/Pagination.jsx`, `frontend/src/utils/format.js`, `frontend/vercel.json`.
* **Extra `Admin.tokenVersion` field** (for server-side session invalidation) and extra optional env vars `COOKIE_SAMESITE`, `APP_UTC_OFFSET` (default `+05:30`, used for the "last 7 days" chart and date filters), `TRUST_PROXY`, `MONGO_URI_TEST`.
* **View enquiry** opens the dedicated details page (`/admin/enquiries/:id`); status can be changed inline in the table, notes via a dialog or the details page.
* **Chart** is drawn with plain CSS (no chart library). CSV export is capped at 10,000 rows.
* **Admin email** cannot be changed in the UI (per spec only name and password are editable).
* Dates and times in the admin UI are shown in the viewer's browser locale (`en-IN`).

## 9. Verification report (what was and was not tested)
**Actually executed while building:**
* Backend: 25/25 integration tests passed against a real MongoDB 8.0 (`nextgen_consulting_test`).
* Seed script: weak password rejected; admin created; second run did not overwrite.
* Live API smoke test with curl (health, valid and invalid enquiry, 401 on protected route, login with HttpOnly cookie, authenticated list, Helmet headers) and index check (TTL index = 90 days; status/createdAt indexes present).
* `npm run build` of the frontend succeeds.
* Landing fidelity: the React-rendered DOM was compared node-by-node with your original HTML (310 vs 310 nodes: tags, classes, ids, hrefs, inline styles, text). The only differences are the intentionally replaced privacy sentence and cosmetic inline-style serialisation.

**Not executed (no browser/accounts available in the build environment): please check on your machine:**
* Pixel/visual comparison and responsive screenshots of the landing page and admin UI, and browser click-through of the admin screens (the API they call is tested; the React admin pages are built but were not clicked through).
* Opening real WhatsApp, pop-up blocking behaviour, and CSV opening in Excel.
* Deployment to Vercel / Render / Railway / Atlas.
