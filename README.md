# SwiftParcel – Courier Booking & Tracking System

**SwiftParcel** is a full-stack courier booking and parcel tracking application built for the **ITUE301 Open-Book Practical Examination (Set A)** using React + Vite, Express.js, Node.js, and MongoDB with Mongoose.

---

## Frontend Configuration

Copy `frontend/.env.example` to `frontend/.env` and set the backend base URL:

```env
VITE_API_URL=http://localhost:5000
```

## Task 2: Lazy Loading & Bundle-Size Comparison

`AgentPanel` is lazy-loaded in `frontend/src/App.jsx` using `React.lazy()` and `Suspense` (`fallback="Loading agent tools..."`), which splits it into a separate chunk (`dist/assets/AgentPanel-Ce_Y7bbR.js`, `0.71 kB` / `0.36 kB` gzip).

| Build stage | Main JavaScript bundle size |
|---|---|
| Before lazy loading | Unavailable (no pre-lazy-loading SwiftParcel build or commit exists in Git history; commit `44cea45` contains only the initial Vite template) |
| After lazy loading | `271.83 kB` (`85.90 kB` gzip) — `dist/assets/index-Da-DUXSo.js` |

---

## Backend Setup (Tasks 3 & 4)

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. MongoDB Setup

1. Ensure MongoDB Community Server is installed and running locally on port `27017` (default `mongodb://127.0.0.1:27017`).
2. Mongoose automatically creates the `swiftparcel` database and collections (`customers`, `hubs`, `parcels`) when data is inserted.
3. To create a delivery agent account for testing agent endpoints, register a normal user and update their `role` directly in MongoDB using `mongosh`:

```js
use swiftparcel
db.customers.updateOne({ email: "agent@swiftparcel.com" }, { $set: { role: "agent" } })
```

### 3. Backend `.env` Configuration

Copy `backend/.env.example` to `backend/.env` and provide your local values:

```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

### 4. Seed Hub Data

Run the idempotent hub seed script from the `backend` folder to insert initial hubs (safe to re-run without creating duplicates):

```bash
node seed/seedHubs.js
# or
npm run seed
```

### 5. Start the Backend Server

The server connects to MongoDB first and starts listening only after a successful database connection:

```bash
cd backend
node server.js
# or
npm start
```

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a new customer (role forced to `customer`, password hashed with bcryptjs) |
| POST | `/api/v1/auth/login` | Public | Authenticate customer/agent and issue a 1-hour JWT |
| GET | `/api/v1/hubs` | Public | Fetch all courier hubs |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle or update hub `isOperational` status |
| POST | `/api/v1/parcels` | Customer | Book a parcel (validates hub, calculates charge on server, generates tracking ID) |
| GET | `/api/v1/parcels/my` | Customer | Fetch parcels belonging to the authenticated customer (newest first, populated hub info) |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner only | Cancel an owned parcel while its status is `booked` |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance parcel status one step forward (`booked → in-transit → out-for-delivery → delivered`) |

---

## Authentication & Middleware Pipeline

- **`requestLogger`**: Global middleware using `res.on("finish")` to log `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` for every request.
- **`authGuard`**: Extracts the `Bearer <token>` header, verifies the JWT with `JWT_SECRET`, attaches `req.user = { id, role }`, and returns `401` for missing, invalid, or expired tokens.
- **`authorize(...roles)`**: Checks `req.user.role` against allowed roles and returns `403` when unauthorized.
- **`validateParcel`**: Validates `destinationCity`, `weightKg`, and `serviceType` on `POST /api/v1/parcels` before any database operation, returning `400` on invalid input.
- **`notFoundHandler` & `globalErrorHandler`**: Registered last to return structured `{ success: false, message }` JSON for unknown routes (`404`) and Mongoose errors (`ValidationError` → `400`, duplicate key `11000` → `409`, `CastError` → `400`).

---

## Richardson Maturity Model Level

**Level 2 (HTTP Verbs & Status Codes on Resource URIs)**

SwiftParcel models distinct resources under `/api/v1/auth`, `/api/v1/hubs`, and `/api/v1/parcels`, using appropriate HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in response payloads.

---

## Task 5: Caching, Event-Driven Notifications & Scalability Analysis

### 1. Hub API Caching (`node-cache`, 60s TTL)

- **60-second hub caching**: `GET /api/v1/hubs` uses an in-memory `NodeCache` instance configured with `stdTTL: 60` (60 seconds) under the cache key `all_hubs`.
- **`X-Cache: HIT` vs `X-Cache: MISS`**:
  - On a cache miss (`X-Cache: MISS`), the controller queries MongoDB (`Hub.find().sort({ name: 1 }).lean()`), stores the result in `node-cache`, and returns it with the `X-Cache: MISS` response header.
  - On subsequent requests within the 60-second TTL (`X-Cache: HIT`), the cached hub array is returned directly from memory without querying MongoDB, with header `X-Cache: HIT`.
- **Cache invalidation on update**: When an agent updates a hub via `PATCH /api/v1/hubs/:id`, `hubCache.del("all_hubs")` clears the cached entry so the next `GET /api/v1/hubs` request results in `X-Cache: MISS` and fetches fresh hub data from MongoDB.

### 2. Event-Driven Asynchronous Notifications (`EventEmitter`)

- **Shared `EventEmitter` & startup listener**: `backend/events/parcelEvents.js` exports one shared `EventEmitter` instance. On server startup, `backend/listeners/notificationListener.js` registers a single `parcel-booked` listener (plus an `error` listener and `try/catch` guards).
- **Non-blocking parcel booking**: After `POST /api/v1/parcels` saves the parcel in MongoDB, it emits `parcel-booked` with `{ trackingId, destinationCity, customerEmail }` and immediately returns HTTP `201`. The listener logs `[NOTIFY] start` and schedules a 2-second `setTimeout` SMS simulation that logs `[NOTIFY] done` asynchronously on the Node.js event loop, so the HTTP response never blocks waiting for the 2-second notification task.

### 3. Measured Cache Testing Results

Measured locally against Express (`PORT=5055`) and MongoDB (`127.0.0.1:27017`) across three `MISS` → `HIT` cycles (cache cleared between observations via `PATCH /api/v1/hubs/:id`):

| Observation | `X-Cache: MISS` (Client / Server) | `X-Cache: HIT` (Client / Server) |
|---|---|---|
| Observation 1 | `10.91 ms` / `4 ms` | `10.18 ms` / `2 ms` |
| Observation 2 | `9.58 ms` / `3 ms` | `8.63 ms` / `1 ms` |
| Observation 3 | `12.26 ms` / `3 ms` | `9.86 ms` / `1 ms` |
| **Average** | **`10.92 ms`** / **`3.33 ms`** | **`9.56 ms`** / **`1.33 ms`** |

*(Client timings measured with `performance.now()` around `fetch()`; server timings recorded by `requestLogger` using `res.on("finish")`.)*

### 4. Scalability Analysis (3+ Backend Instances)

If SwiftParcel scales horizontally to three backend instances, an in-memory `node-cache` lives separately inside each Node.js process and can become stale or inconsistent when one instance invalidates its cache after a hub update; replacing it with a shared **Redis** cache keeps cached hub data consistent across all instances. Similarly, an in-process `EventEmitter` only delivers events inside the single process that emitted them and loses queued work on crash or restart, so a distributed message broker such as **RabbitMQ** or **Kafka** should replace it for reliable, cross-instance notification processing. Keeping the Express API servers stateless ensures any instance can handle any request seamlessly behind a load balancer.

