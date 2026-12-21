# Doctor Tracker

Doctor Tracker is a secure administrative web application for managing doctors and their patients. Administrators can find the right records quickly, keep doctor-patient relationships accurate, and understand the practice through a responsive analytics dashboard.

## Planned capabilities

- Secure, authenticated access to every protected screen and API resource
- Doctor creation and listing with search, filters, pagination, and patient drill-down
- Patient creation, editing, deletion, search, filtering, and pagination
- A dashboard with doctor and patient totals, patients-per-doctor data, and date-based insights
- Responsive dashboard, doctor, and patient experiences for desktop and mobile

## Tech stack

| Layer | Choice |
| --- | --- |
| Client | Next.js (separate application) |
| Server | Node.js and Express (separate REST API) |
| Database | MongoDB with Mongoose |
| Authentication | JWT access and refresh tokens, password hashing |
| Data fetching | TanStack Query |
| Charts | Recharts |

## Local setup

### Prerequisites

- Node.js 20 or later
- MongoDB 7 or later, either locally or through MongoDB Atlas

### 1. Configure the API

```bash
cd server
copy .env.example .env
npm install
npm run dev
```

Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` in `server/.env`. Use strong, distinct secrets outside local development.

### 2. Configure the web client

```bash
cd client
copy .env.example .env.local
npm install
npm run dev
```

The client runs at `http://localhost:3000`; the API runs at `http://localhost:4000`.

## System architecture

```
Next.js client
  |  HTTPS REST requests with access token
  v
Express API
  |-- auth middleware and request validation
  |-- doctors, patients, and dashboard controllers
  v
MongoDB
  |-- indexed doctor and patient collections
  `-- aggregation pipelines for dashboard metrics
```

The client keeps server data in a query cache and calls versioned REST endpoints. The Express server owns validation, authorization, relationship integrity, and database access. MongoDB indexes support common search, filter, and pagination queries; aggregation pipelines calculate dashboard summaries close to the data.

## Technical decisions

### Separate Next.js and Express applications

The specification requires a standalone API. Keeping the UI and API separate makes the REST contract explicit, allows independent deployment and scaling, and avoids coupling browser-facing rendering to database access.

### MongoDB aggregation and indexes for analytics

Dashboard totals and patients-per-doctor data are computed by MongoDB aggregation rather than loading all records into Node.js. Compound indexes will match the search and filter paths, reducing scan cost as the dataset grows.

## Project structure

```
client/  # Next.js UI
server/  # Express REST API
```

## Visual evidence

Desktop and mobile screenshots will be added after the responsive UI is implemented.
