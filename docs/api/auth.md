# Authentication API (`/api/v1/auth`)

Base URL: `/api/v1`

## Health Check

- **GET `/api/v1/health`**
  - Returns server status, environment, and live Mongoose connection state (`connected` | `disconnected`).
  - Never claims `connected` unless Mongoose `readyState === 1`.

## Endpoints

### 1. Register Customer
- **POST `/api/v1/auth/register`**
- **Rate Limit:** 20 requests / 15 minutes per IP
- **Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "Password123",
    "phone": "+91 9876543210"
  }
  ```
- **Notes:**
  - Always creates a `customer` role account (role tampering in request body is ignored).
  - Password must be 8–128 chars with at least one uppercase letter, one lowercase letter, and one number.
  - Sets `HttpOnly` JWT cookie (`carpe_diem_token`).
- **Responses:**
  - `201 Created`: `{ success: true, message, data: { user } }` (never includes `passwordHash`).
  - `400 Bad Request`: Validation failure.
  - `409 Conflict`: Email already registered.

### 2. Login
- **POST `/api/v1/auth/login`**
- **Rate Limit:** 20 requests / 15 minutes per IP
- **Body:**
  ```json
  {
    "email": "jane@example.com",
    "password": "Password123"
  }
  ```
- **Responses:**
  - `200 OK`: Sets `HttpOnly` JWT cookie and returns `{ success: true, message, data: { user } }`.
  - `401 Unauthorized`: Generic `"Invalid email or password"` message.
  - `403 Forbidden`: Account is inactive (`isActive: false`).

### 3. Logout
- **POST `/api/v1/auth/logout`**
- **Behavior:** Clears the `HttpOnly` authentication cookie on the client.
- **Security Note:** This application currently uses stateless JWTs. Clearing the cookie logs out the browser session, but a previously extracted token remains valid until its natural expiration (`JWT_EXPIRES_IN`) unless server-side token revocation (e.g., Redis blocklist or token version column) is added in a future phase.

### 4. Current Authenticated User
- **GET `/api/v1/auth/me`**
- **Auth:** Required (`HttpOnly` cookie or `Authorization: Bearer <token>`)
- **Responses:**
  - `200 OK`: `{ success: true, data: { user } }`
  - `401 Unauthorized`: Missing, invalid, or expired token, or inactive user.

### 5. Admin Role Verification
- **GET `/api/v1/auth/admin-check`**
- **Auth:** Required + `admin` role (`authorizeRoles('admin')`)
- **Responses:**
  - `200 OK`: `{ success: true, message: "Admin access verified", data: { role: "admin" } }`
  - `403 Forbidden`: Authenticated customer accounts are rejected.
