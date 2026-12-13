# Authentication Security Architecture

## Token Strategy
- **Primary Transport:** `HttpOnly` cookie (`carpe_diem_token`) set by the Express backend on `/api/v1/auth/register` and `/api/v1/auth/login`.
- **Cookie Flags:**
  - `httpOnly: true` — prevents JavaScript (`document.cookie`) access, mitigating XSS token theft.
  - `secure: true` in `production` (HTTPS only).
  - `sameSite: 'lax'` in development, `'none'` in production (when cross-origin HTTPS is used).
- **No `localStorage`:** JWTs are never stored in `localStorage` or `sessionStorage`.
- **Bearer Fallback:** `authenticate` middleware also accepts `Authorization: Bearer <token>` for automated API testing and non-browser clients.
- **Stateless Logout Trade-off:** `POST /api/v1/auth/logout` clears the cookie on the client. Because JWTs are stateless, a stolen token remains valid until `JWT_EXPIRES_IN` expires unless server-side revocation is implemented.

## Password Security
- Passwords are hashed using `bcrypt` with cost factor `12`.
- `passwordHash` has `select: false` on the Mongoose schema and is stripped in `toJSON` / `toObject` transforms.
- Passwords are never stored in Redux state or browser storage.

## API & Transport Hardening
- `helmet()` sets secure HTTP headers.
- `cors({ origin: env.clientUrl, credentials: true })` restricts cross-origin requests to the configured frontend origin.
- `express-rate-limit` enforces `100 req / 15 min` globally on `/api/v1` and `20 req / 15 min` on `/api/v1/auth/*`.
- Production error responses omit stack traces.
