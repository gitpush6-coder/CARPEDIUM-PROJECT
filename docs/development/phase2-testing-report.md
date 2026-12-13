# Phase 2 Testing & Verification Report

## Automated Checks Passed

Executed via `scripts/verify-phase2.mjs` (`JWT_SECRET=test-verification-secret`):

1. **Missing `MONGODB_URI` Handling:** `connectDatabase()` returned `{ connected: false, reason: 'MONGODB_URI is not configured' }` and `getDatabaseStatus()` returned `'disconnected'`.
2. **Health Endpoint (`GET /api/v1/health`):** Returned HTTP `200` with `status: "ok"`, `database: "disconnected"`.
3. **User Model Security:** `User.hashPassword` hashed plaintext password with bcrypt; email normalized to lowercase; `comparePassword` verified valid vs. invalid passwords; `toJSON()` stripped `passwordHash`.
4. **Register Validation:** Weak password rejected with HTTP `400`.
5. **Protected Route (`/api/v1/auth/me`) — Missing Token:** Rejected with HTTP `401`.
6. **Protected Route (`/api/v1/auth/me`) — Invalid & Expired Token:** Both rejected with HTTP `401`.
7. **Logout (`POST /api/v1/auth/logout`):** Returned HTTP `200` and cleared `carpe_diem_token` cookie (`Set-Cookie: carpe_diem_token=;`).
8. **Admin Role Middleware (`authorizeRoles('admin')`):** Rejected `customer` role with HTTP `403`.

## Frontend Build & Reference Checks Passed

- **`npm run build` (`vite build`):** Succeeded in 23.31s (`125` modules transformed, `dist/index.html`, `dist/assets/index-JZ_WqMdV.css`, `dist/assets/index-DSAfUTb5.js`).
- **Firebase / Next.js Removal Scan:** Zero matches in `client/` and `server/`.

## Checks Pending Live `MONGODB_URI` Configuration

Because `server/.env` does not yet contain a live MongoDB Atlas `MONGODB_URI`, the following integration checks could not be executed against a live database and remain pending until `server/.env` is configured:

- Live MongoDB Atlas connection success (`database: "connected"` on `/api/v1/health`).
- End-to-end persisted customer registration, duplicate email (`409`), login (`200`), wrong-password rejection (`401`), `/api/v1/auth/me` with persisted user, and browser login/register flow.
