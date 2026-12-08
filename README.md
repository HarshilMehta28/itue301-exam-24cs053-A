# SwiftParcel — Courier Booking & Tracking System

- **University:** CHARUSAT
- **Subject:** ITUE301 Advanced Web Development Frameworks (Semester 5)
- **Examination:** Open-Book Practical Examination
- **Roll Number:** 24cs053
- **Batch:** A
- **Set:** A

## Project Description

SwiftParcel is a full-stack MERN courier booking and tracking application that replaces phone bookings and spreadsheet tracking. Customers can register, log in, book parcels from operational hubs with live charge estimation, view and filter their parcels, and cancel booked parcels. Delivery agents can update parcel statuses along a validated workflow and toggle hub operational availability, backed by in-memory hub caching and asynchronous event-driven notification logging.

## Technology Stack

- **Frontend:** React.js (v18), Vite, JavaScript, React Router DOM, Context API (`useState`), Plain CSS, Fetch API
- **Backend:** Node.js, Express.js (CommonJS)
- **Database:** MongoDB with Mongoose
- **Authentication:** `jsonwebtoken` (JWT, 1h expiry) and `bcrypt`
- **Caching:** `node-cache` (60s TTL)
- **Background Processing:** Node.js `EventEmitter`

## Folder Structure

```text
SwiftParcel/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── cache.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── seed.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── postman/
│   └── SwiftParcel.postman_collection.json
├── evidence/
│   ├── build-before-lazy.txt
│   ├── build-after-lazy.txt
│   └── REPORT_CHECKLIST.md
├── .gitignore
├── README.md
└── VIVA.md
```

## Prerequisites

- Node.js (v18+ recommended) and npm
- MongoDB (Local Community Server or MongoDB Atlas cluster)
- Git
- Postman (for API testing & timing screenshots)

## MongoDB Setup

### Option A: Local MongoDB
1. Start the MongoDB service locally on port `27017`.
2. Use `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel` in `backend/.env`.

### Option B: MongoDB Atlas
1. Create a free cluster in MongoDB Atlas and add a database user with read/write permissions.
2. Allow network access from your current IP (or `0.0.0.0/0` for testing).
3. Copy the SRV connection string into `backend/.env` as `MONGO_URI`.

## Environment Setup

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

### `backend/.env`
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_secure_random_secret
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## Dependency Installation

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Database Seeding & Test Accounts

`backend/seed.js` is idempotent (it does not delete existing records) and seeds:
- **Hubs:** Ahmedabad Hub (380001, operational), Anand Hub (388001, operational), Vadodara Hub (390001, non-operational).
- **Accounts:**
  - `customer@swiftparcel.local` (`role: customer`)
  - `customer2@swiftparcel.local` (`role: customer`)
  - `agent@swiftparcel.local` (`role: agent`)

Set temporary passwords in your terminal or `backend/.env` before running:

```powershell
cd backend
$env:SEED_CUSTOMER_PASSWORD="YourCustomerPassword"
$env:SEED_CUSTOMER2_PASSWORD="YourSecondCustomerPassword"
$env:SEED_AGENT_PASSWORD="YourAgentPassword"
npm run seed
```

Or run `npm run seed` interactively and enter passwords when prompted.

## Running the Application

### Backend
```bash
cd backend
npm start
# or: node server.js
```

### Frontend
```bash
cd frontend
npm run dev
```

For production preview (used for lazy-loading Network evidence):
```bash
cd frontend
npm run build
npm run preview
```

## REST API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List all hubs (cached 60s with `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` and invalidate cache |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel and emit `parcel-booked` event |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (newest first) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel atomically |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel status along valid flow |

### Example Request Bodies

**Register (`POST /api/v1/auth/register`)**
```json
{
  "name": "Harshil Mehta",
  "email": "harshil@example.com",
  "password": "Password123",
  "phone": "9876543210"
}
```

**Login (`POST /api/v1/auth/login`)**
```json
{
  "email": "customer@swiftparcel.local",
  "password": "YourCustomerPassword"
}
```

**Book Parcel (`POST /api/v1/parcels`)**
```json
{
  "originHubId": "<operational-hub-object-id>",
  "destinationCity": "Surat",
  "weightKg": 2,
  "serviceType": "express"
}
```

**Update Parcel Status (`PATCH /api/v1/parcels/:id/status`)**
```json
{
  "status": "in-transit"
}
```

## Charge Calculation

The server always computes the parcel charge using:

```javascript
let charge = 50 + 20 * weightKg;
if (serviceType === "express") {
  charge *= 1.5;
}
charge = Math.round(charge);
```

Example: A `2 kg` `express` parcel costs `(50 + 20 * 2) * 1.5 = ₹135`. Any client-supplied `charge` is ignored.

## Richardson Maturity Model (Level 2)

This API reaches Richardson Maturity Model Level 2 because it uses resource-based URIs (`/api/v1/parcels`, `/api/v1/hubs`), standard HTTP methods (`GET`, `POST`, `PATCH`), and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include hypermedia links (HATEOAS).

## Lazy Loading & Bundle Size Evidence

Measured using `npm run build` (`vite build`) in `frontend/`:

| Metric | Before Lazy Loading | After Lazy Loading |
|---|---|---|
| Main JS Bundle File | `dist/assets/index-D4LoJd3o.js` | `dist/assets/index-4nNNmy2l.js` |
| Main JS Bundle Size | `177.89 kB` (`gzip: 57.43 kB`) | `176.62 kB` (`gzip: 57.45 kB`) |
| AgentPanel Chunk File | N/A (bundled in main) | `dist/assets/AgentPanel-B12kW8gN.js` |
| AgentPanel Chunk Size | N/A | `2.61 kB` (`gzip: 1.13 kB`) |

Raw build logs are saved in [build-before-lazy.txt](file:///c:/Users/harsh/OneDrive/Desktop/SwiftParcel/evidence/build-before-lazy.txt) and [build-after-lazy.txt](file:///c:/Users/harsh/OneDrive/Desktop/SwiftParcel/evidence/build-after-lazy.txt).

## Hub Cache Timing Measurements (`GET /api/v1/hubs`)

### How to Measure in Postman
1. Start the backend server (`npm start` in `backend/`).
2. Send `GET http://localhost:5000/api/v1/hubs` and record the response time and `X-Cache: MISS` header.
3. Immediately send `GET http://localhost:5000/api/v1/hubs` again and record the response time and `X-Cache: HIT` header.
4. Invalidate the cache by calling `PATCH /api/v1/hubs/:id` with an agent token (or wait 60 seconds for TTL expiry) and repeat for 3 pairs.
5. Restore any toggled hub's original operational state after testing.

| Attempt | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

### Automated Terminal Timing Measurements (`fetch` against `GET /api/v1/hubs`, not Postman)

| Attempt | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 151.87 | 17.89 |
| 2 | 61.56 | 6.44 |
| 3 | 74.13 | 3.71 |
| Average | 95.85 | 9.35 |

**Interpretation:** Serving hub data from in-memory `node-cache` (`X-Cache: HIT`, average `9.35 ms`) was roughly 10x faster than querying MongoDB Atlas on a cache miss (`X-Cache: MISS`, average `95.85 ms`).

## Event-Driven Asynchronous Processing (`EventEmitter`)

`backend/events/parcelEvents.js` exports a shared `EventEmitter` instance. When `POST /api/v1/parcels` saves a new parcel, it looks up the customer's email from MongoDB and emits `parcel-booked` without awaiting the listener. `backend/listeners/notificationListener.js` (registered once at startup) handles the event asynchronously with a 2-second simulated SMS delay, logging `[NOTIFY] start` and `[NOTIFY] done` after the HTTP `201` response has already been sent.

## Scaling Analysis

When running three SwiftParcel backend instances behind a load balancer, each instance maintains its own in-memory `node-cache` store, which causes stale or inconsistent hub availability across instances after an update. Replacing `node-cache` with a shared Redis cache ensures every instance reads and invalidates the same centralized cache state. Similarly, Node's in-process `EventEmitter` is local to a single process and loses pending notification events if an instance crashes or restarts. Replacing `EventEmitter` with a durable message queue such as RabbitMQ or BullMQ (backed by Redis) decouples notification workers from API processes and preserves events across failures. Together, externalizing cache and event state enables stateless, horizontally scalable API instances.

## Screenshot & Report Checklist

See [REPORT_CHECKLIST.md](file:///c:/Users/harsh/OneDrive/Desktop/SwiftParcel/evidence/REPORT_CHECKLIST.md) for the complete list of 9 required screenshots and steps to generate `24cs053_SetA_Report.pdf`.

## GitHub Submission

- **Repository:** `https://github.com/HarshilMehta28/itue301-exam-24cs053-A`
- **Branch:** `main`
- **Verify final commit SHA:**
  ```bash
  git rev-parse HEAD
  git log --oneline
  ```
