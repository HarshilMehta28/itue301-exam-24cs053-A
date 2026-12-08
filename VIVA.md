# SwiftParcel — Viva Preparation Guide (24cs053)

Short, beginner-friendly explanations of key concepts used in SwiftParcel.

---

### 1. React Props
Props (properties) are read-only inputs passed from a parent component to a child component. In SwiftParcel, `MyParcelsPage` passes `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel` to `ParcelCard`.

### 2. Presentational Components
A presentational component focuses only on rendering UI from props and does not fetch data or call APIs. `ParcelCard.jsx` is a presentational component—it displays parcel details and calls `onCancel(trackingId)` when clicked, letting the parent handle the API request.

### 3. Controlled Components
A controlled component is a form input whose value is driven by React state (`value={state}`) and updated via `onChange`. In `BookParcelPage.jsx`, `originHubId`, `destinationCity`, `weightKg`, and `serviceType` are all controlled inputs.

### 4. Derived State
Derived state is a value computed directly during rendering from existing state or props, rather than stored in a separate `useState`. In `BookParcelPage.jsx`, `estimatedCharge` is calculated directly from `weightKg` and `serviceType` during render so it can never go out of sync.

### 5. `useState`
`useState` is a React Hook that stores component-level state and triggers a re-render when updated. We use it for form fields, loading indicators, error messages, and the `parcels` array.

### 6. `useEffect`
`useEffect` runs side effects (such as API calls) after a component renders. `MyParcelsPage` uses `useEffect` to fetch `/api/v1/parcels/my` on mount, and `BookParcelPage` uses it to load `/api/v1/hubs`.

### 7. Context API
React Context provides global state without prop drilling through intermediate components. `AuthContext.jsx` stores `customer`, `token`, `role`, `login`, and `logout` and persists them in `localStorage`.

### 8. Protected Routes
`ProtectedRoute.jsx` wraps private pages. It redirects unauthenticated users (`!token`) to `/` and redirects non-agent users trying to access `/agent` to `/my-parcels`.

### 9. React Router
`react-router-dom` enables client-side navigation between `/`, `/book`, `/my-parcels`, and `/agent` using `<Routes>`, `<Route>`, and `<Link>` without full-page reloads.

### 10. `React.lazy` and `Suspense`
`React.lazy(() => import("./pages/AgentPanel"))` loads `AgentPanel` only when `/agent` is visited. `<Suspense fallback={...}>` displays `"Loading agent tools…"` while the separate JS chunk downloads.

### 11. Code Splitting
Code splitting breaks the JavaScript bundle into smaller chunks so customers do not download agent-only code on initial page load, reducing initial bundle size.

### 12. JWT (JSON Web Token)
A signed token issued on login (`jsonwebtoken`) containing `{ id, role }` with a 1-hour expiry (`expiresIn: "1h"`). The client sends it in `Authorization: Bearer <token>`, and `authGuard` verifies it on protected routes.

### 13. `bcrypt`
`bcrypt` hashes passwords with a salt before storing them in MongoDB (`bcrypt.hash`) and verifies login attempts with `bcrypt.compare`, so plain-text passwords are never stored.

### 14. Express Middleware
Functions with `(req, res, next)` that run in sequence: `requestLogger` → `cors` → `express.json()` → routes (`authGuard`, `authorize`, `validateParcel`) → `notFound` → `errorHandler`.

### 15. REST APIs
Representational State Transfer APIs organize endpoints around resources (`/hubs`, `/parcels`) and use HTTP verbs (`GET`, `POST`, `PATCH`) to perform actions.

### 16. HTTP Status Codes
- `200` OK, `201` Created
- `400` Bad Request (validation / invalid state transition)
- `401` Unauthorized (missing/invalid JWT or bad login)
- `403` Forbidden (wrong role or non-owner)
- `404` Not Found
- `409` Conflict (duplicate email)
- `500` Internal Server Error

### 17. Richardson Maturity Model
SwiftParcel is **Level 2** because it uses resource URIs, proper HTTP methods, and meaningful status codes, but does not implement hypermedia links (HATEOAS, which would be Level 3).

### 18. Mongoose Validation
Schemas enforce required fields, enums (`standard`/`express`), numeric bounds (`weightKg` 0.1–30), and regex (`pincode` 6 digits) at the database model layer.

### 19. Compound Indexes
`parcelSchema.index({ customerId: 1, createdAt: -1 })` speeds up `GET /api/v1/parcels/my`, which filters by `customerId` and sorts newest-first.

### 20. `populate()`
Mongoose `.populate("originHubId", "name city")` replaces the hub ObjectId reference in a parcel document with the hub's `name` and `city` fields.

### 21. Cache TTL
Time-To-Live (`stdTTL: 60` in `node-cache`) automatically expires cached `"hubs:all"` data after 60 seconds so stale data does not live forever.

### 22. Cache Invalidation
When an agent toggles a hub via `PATCH /api/v1/hubs/:id`, `cache.del("hubs:all")` removes the cached entry so the next `GET /api/v1/hubs` fetches fresh data from MongoDB (`X-Cache: MISS`).

### 23. `EventEmitter`
A Node.js built-in class for publish/subscribe events inside a process. `parcelEvents.emit("parcel-booked", ...)` triggers `notificationListener` asynchronously.

### 24. Asynchronous Processing
The booking route emits the event without `await`ing the 2-second simulated SMS delay, so the user receives `201 Created` immediately while notification logs finish in the background.

### 25. Atomic Updates
`Parcel.findOneAndUpdate({ _id, status: "booked" }, { $set: { status: "cancelled" } }, { new: true })` checks and updates in one atomic MongoDB operation so concurrent requests cannot overwrite each other.

### 26. Stateless Services
API instances are stateless when they do not store session, cache, or queue state in local process memory, allowing any instance behind a load balancer to handle any request.

### 27. Horizontal Scaling
Adding more backend server instances behind a load balancer. For horizontal scaling, local `node-cache` should be replaced with Redis and local `EventEmitter` with RabbitMQ or BullMQ.
