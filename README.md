# Finance Data Processing and Access Control Backend

A RESTful backend API for a finance dashboard system built with **Node.js**, **Express**, and **MongoDB (Mongoose)**. It supports role-based access control, financial record management, and aggregated dashboard analytics.

---

## Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Runtime      | Node.js                                 |
| Framework    | Express.js                              |
| Database     | MongoDB via Mongoose                    |
| Auth         | JWT (jsonwebtoken) + bcryptjs           |
| Validation   | zod                                     |
| Security     | helmet, cors                            |
| Rate Limiting| express-rate-limit                      |
| Testing      | Postman                                 |

---

## Project Structure

```
finance-backend/
├── server.js                    # Entry point
├── .env.example                 # Environment variable template
├── package.json
└── src/
    ├── app.js                   # Express app setup & middleware
    ├── config/
    │   ├── db.js                # MongoDB connection
    │   └── roles.js             # ROLES & PERMISSIONS constants
    ├── models/
    │   ├── User.js              # User schema + auth methods
    │   └── FinancialRecord.js   # Transaction schema + soft delete
    ├── controllers/             # Thin request/response handlers
    ├── services/                # Business logic + DB queries
    ├── routes/                  # Express routers
    ├── middleware/
    │   ├── authenticate.js      # JWT verification
    │   ├── authorize.js         # Role-based access control
    │   ├── validate.js          # express-validator runner
    │   └── errorHandler.js      # Global error handler
    ├── validators/              # Validation rule chains
    ├── utils/
    │   ├── AppError.js          # Custom error class
    │   ├── apiResponse.js       # Uniform response helpers
    │   └── paginate.js          # Pagination helpers
    └── tests/                   # Jest + Supertest test suites
```

---

## Setup

### Prerequisites
- Node.js >= 18
- MongoDB running locally or a MongoDB Atlas connection string

### Installation

```bash
git clone <repo-url>
cd finance-backend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

### Environment Variables

| Variable    | Description                          | Example                              |
|-------------|--------------------------------------|--------------------------------------|
| `PORT`      | Server port                          | `5000`                               |
| `MONGO_URI` | MongoDB connection string            | `mongodb://localhost:27017/finance`  |
| `JWT_SECRET`| Secret for signing JWTs              | `a-long-random-string`               |
| `JWT_EXPIRE`| Token expiry duration                | `7d`                                 |
| `NODE_ENV`  | Environment                          | `development` / `production`         |

---

## Roles & Permissions

| Action                  | Viewer | Analyst | Admin |
|-------------------------|--------|---------|-------|
| View records            | ✅     | ✅      | ✅    |
| Create / update records | ❌     | ❌      | ✅    |
| Delete records          | ❌     | ❌      | ✅    |
| View recent activity    | ✅     | ✅      | ✅    |
| View dashboard summary  | ❌     | ✅      | ✅    |
| View category breakdown | ❌     | ✅      | ✅    |
| View monthly trends     | ❌     | ✅      | ✅    |
| Manage users            | ❌     | ❌      | ✅    |

---

## API Reference

All endpoints are prefixed with `/api/v1`.  
Protected routes require the header: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint             | Access  | Description               |
|--------|----------------------|---------|---------------------------|
| POST   | `/auth/register`     | Public  | Create account, get token |
| POST   | `/auth/login`        | Public  | Login, get token          |
| GET    | `/auth/me`           | Any     | Get current user profile  |

**Register body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePass1"
}
```

**Login body:**
```json
{
  "email": "jane@example.com",
  "password": "SecurePass1"
}
```

---

### Users (Admin only)

| Method | Endpoint               | Description             |
|--------|------------------------|-------------------------|
| GET    | `/users`               | List all users (paged)  |
| GET    | `/users/:id`           | Get single user         |
| PATCH  | `/users/:id/role`      | Change user role        |
| PATCH  | `/users/:id/status`    | Toggle active/inactive  |
| DELETE | `/users/:id`           | Delete user             |

**Query params for GET /users:** `role`, `isActive`, `page`, `limit`

---

### Financial Records

| Method | Endpoint          | Access             | Description              |
|--------|-------------------|--------------------|--------------------------|
| GET    | `/records`        | Viewer+            | List records (paged)     |
| GET    | `/records/:id`    | Viewer+            | Get single record        |
| POST   | `/records`        | Admin              | Create record            |
| PUT    | `/records/:id`    | Admin              | Update record            |
| DELETE | `/records/:id`    | Admin              | Soft-delete record       |

**Query params for GET /records:**

| Param       | Type   | Description                          |
|-------------|--------|--------------------------------------|
| `type`      | string | `income` or `expense`                |
| `category`  | string | e.g. `salary`, `food`, `rent`        |
| `from`      | date   | Start of date range (ISO 8601)       |
| `to`        | date   | End of date range (ISO 8601)         |
| `minAmount` | number | Minimum amount filter                |
| `maxAmount` | number | Maximum amount filter                |
| `search`    | string | Substring search in notes field      |
| `sortBy`    | string | `date` (default), `amount`, `category`|
| `order`     | string | `desc` (default) or `asc`            |
| `page`      | number | Page number (default 1)              |
| `limit`     | number | Items per page (default 10, max 100) |

**Create record body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "salary",
  "date": "2024-06-01",
  "notes": "June salary payment"
}
```

**Valid categories:** `salary`, `freelance`, `investment`, `business`, `food`, `transport`, `utilities`, `healthcare`, `entertainment`, `education`, `rent`, `other`

---

### Dashboard

| Method | Endpoint                      | Access       | Description                          |
|--------|-------------------------------|--------------|--------------------------------------|
| GET    | `/dashboard/summary`          | Analyst+     | Total income, expense, net balance   |
| GET    | `/dashboard/categories`       | Analyst+     | Totals grouped by category           |
| GET    | `/dashboard/trends/monthly`   | Analyst+     | Income vs expense per month          |
| GET    | `/dashboard/trends/weekly`    | Analyst+     | Income vs expense per ISO week       |
| GET    | `/dashboard/recent`           | Viewer+      | Most recent N records                |

**Query params:**

| Endpoint              | Params                             |
|-----------------------|------------------------------------|
| `/summary`            | `from`, `to`                       |
| `/categories`         | `type`, `from`, `to`               |
| `/trends/monthly`     | `months` (default 12, max 24)      |
| `/trends/weekly`      | `weeks` (default 8, max 52)        |
| `/recent`             | `limit` (default 10, max 50)       |

---

## Response Format

All responses follow this envelope:

```json
{
  "success": true,
  "message": "Records fetched successfully.",
  "data": { ... },
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "pages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Validation failed. Please check the highlighted fields.",
  "errors": [
    { "field": "amount", "message": "Amount must be a positive number" }
  ]
}
```

### HTTP Status Codes Used

| Code | Meaning                         |
|------|---------------------------------|
| 200  | OK                              |
| 201  | Created                         |
| 400  | Bad Request                     |
| 401  | Unauthorized (no/invalid token) |
| 403  | Forbidden (insufficient role)   |
| 404  | Not Found                       |
| 409  | Conflict (duplicate)            |
| 422  | Unprocessable Entity (validation)|
| 429  | Too Many Requests               |
| 500  | Internal Server Error           |

---

## Running Tests

```bash
npm test
npm run test:coverage
```

Tests use a separate `finance_test` database and clean up after themselves.

---

## Key Design Decisions & Assumptions

**Soft deletes on records** — Financial records are never permanently removed. Setting `isDeleted: true` preserves audit history. The Mongoose `pre('find')` hook automatically excludes deleted records from all queries.

**Separation of concerns** — Routes declare only URL + middleware chain. Controllers call one service method and send the response. Services contain all business logic and DB interactions. This makes each layer independently testable.

**Role hierarchy is flat, not inherited** — Each route explicitly declares which roles are allowed. There is no implicit inheritance (e.g. admin does not automatically have analyst permissions unless listed). This makes access control auditable at a glance.

**JWT contains role** — The token payload includes `{ id, role }` to avoid a DB lookup on every request. If a user's role is changed, they must log in again to receive a new token reflecting the change.

**Validation is declarative** — express-validator chains live in `validators/` and are imported directly into routes, keeping them separate from controller logic and easy to reuse or test independently.

**No first admin bootstrap** — The first admin must be set by directly updating the database (`db.users.updateOne({email: '...'}, {$set: {role: 'admin'}})`). This is intentional — auto-creating admin accounts on startup is a security risk.

**Rate limiting** — 100 requests per 15 minutes per IP across all `/api` routes. Adjust in `app.js` if needed.
