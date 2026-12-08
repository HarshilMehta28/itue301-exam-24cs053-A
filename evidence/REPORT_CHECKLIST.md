# SwiftParcel Report & Screenshot Checklist (`24cs053_SetA_Report.pdf`)

## Report Metadata
- **University:** CHARUSAT
- **Subject:** ITUE301 Advanced Web Development Frameworks (Semester 5)
- **Project:** SwiftParcel Courier Booking & Tracking System
- **Roll Number:** 24cs053
- **Batch:** A
- **Set:** A
- **Required PDF Filename:** `24cs053_SetA_Report.pdf`

---

## Mandatory Screenshots Checklist

1. **MyParcelsPage UI**
   - Navigate to `/my-parcels` after logging in as a customer with booked/cancelled parcels.
   - Ensure `ParcelCard` components, coloured status pill badges, EXPRESS tag (if applicable), and the status filter dropdown are visible.

2. **Postman: `POST /api/v1/parcels` returning HTTP 201**
   - Import `postman/SwiftParcel.postman_collection.json`.
   - Execute login first (`1.3 Login Customer`), then `2.1 Get All Hubs`, then `3.2 Book 2kg Express Parcel`.
   - Capture screenshot showing `201 Created`, `trackingId` starting with `SP`, and `charge: 135`.

3. **Postman: `400` or `409` Error Response**
   - Run `1.2 Duplicate Email Registration (409)` or `3.3 Book Parcel Invalid Weight (400)`.
   - Capture screenshot showing `{ "success": false, "message": "..." }` and the `400` or `409` status badge.

4. **Build Output Showing Separate `AgentPanel` Chunk**
   - Already captured in `evidence/build-after-lazy.txt`:
     `dist/assets/AgentPanel-B12kW8gN.js    2.61 kB │ gzip:  1.13 kB`
   - Run `npm run build` in `frontend/` and capture terminal screenshot if needed.

5. **Chrome DevTools Network Tab Under Slow 3G (Lazy Loading)**
   - Run `cd frontend && npm run build && npm run preview`.
   - Open Chrome DevTools → **Network** tab → check **Disable cache**.
   - Select **Slow 3G** throttling (or **3G** if named differently in your Chrome version; note exact profile name in report).
   - Load `http://localhost:4173` and log in as customer or stay on `/` — verify `AgentPanel-*.js` is **not** downloaded.
   - Log in as an agent (`agent@swiftparcel.local`) and navigate to `/agent` — verify `AgentPanel-*.js` is downloaded only when `/agent` is opened.
   - Capture screenshot of the Network tab.

6. **Postman Response Headers: `X-Cache: MISS`**
   - Call `GET /api/v1/hubs` on a cold cache (or right after `PATCH /api/v1/hubs/:id`).
   - Open Postman **Headers** tab in the response pane and capture `X-Cache: MISS` and response time.

7. **Postman Response Headers: `X-Cache: HIT`**
   - Immediately call `GET /api/v1/hubs` a second time within 60 seconds.
   - Capture `X-Cache: HIT` and response time.

8. **Backend Console: `POST` Response Before `[NOTIFY] done`**
   - Watch the backend terminal while booking a parcel via `POST /api/v1/parcels`.
   - Verify the console prints:
     1. `[NOTIFY] start | ...`
     2. `[POST] [/api/v1/parcels] [201] [... ms]`
     3. `[NOTIFY] done | ...` (2 seconds later)
   - Capture screenshot of the terminal output.

9. **MongoDB Compass or Atlas Showing a Saved `Parcel` Document**
   - Open MongoDB Atlas Data Explorer (or MongoDB Compass) → database `swiftparcel` → collection `Parcel`.
   - Capture screenshot of a saved parcel document (do **not** include connection strings or credentials).

---

## Simple Report Template Outline (`24cs053_SetA_Report.pdf`)

1. **Title Page:** CHARUSAT, ITUE301 Advanced Web Development Frameworks, SwiftParcel Courier Booking & Tracking System, Roll No: 24cs053, Batch: A, Set: A.
2. **Task 1 — React Component Architecture, Routing & State:** Explain `ParcelCard`, `NavBar`, `ProtectedRoute`, `AuthContext`, `BookParcelPage`, and attach Screenshot 1.
3. **Task 2 — API Consumption, Lazy Loading & Measured Performance:** Include before/after bundle-size table from `README.md`, attach Screenshots 4 & 5.
4. **Task 3 — Express REST API, Middleware Pipeline & JWT Auth:** List all 8 endpoints, middleware order, Richardson Maturity Model Level 2 justification, attach Screenshots 2 & 3.
5. **Task 4 — MongoDB, Mongoose Schema Design & Business Rules:** List `Customer`, `Hub`, `Parcel` schemas, compound index, charge formula, atomic updates, attach Screenshot 9.
6. **Task 5 — Caching, Event-Driven Async Processing & Scaling Analysis:** Include 3 MISS / 3 HIT timing table, scaling analysis, attach Screenshots 6, 7 & 8.
7. **Conclusion:** Summarize completed system and GitHub repository URL + final commit SHA.
