# Database & Environment Configuration

## Environment Variables

Copy `.env.example` to `server/.env` and populate the values before starting the backend:

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Express HTTP server port | `5000` |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://...`) | *(required for DB)* |
| `JWT_SECRET` | Cryptographically strong secret for signing JWTs | *(required for auth)* |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `AUTH_COOKIE_NAME` | Name of the HttpOnly auth cookie | `carpe_diem_token` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |

## MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster and database user with read/write permissions.
2. Whitelist your development/server IP address in Atlas Network Access.
3. Paste the SRV connection string into `server/.env` as `MONGODB_URI`.
4. Never commit `server/.env` or expose `MONGODB_URI` to `client/`.

## Connection Behavior

- `server/src/database/connection.js` reads `MONGODB_URI` from `server/src/config/environment.js`.
- If `MONGODB_URI` is missing or unreachable, the server logs the exact reason and `/api/v1/health` reports `database: "disconnected"`.
- On `SIGINT` or `SIGTERM`, `server/src/server.js` closes the HTTP server and `mongoose.connection` gracefully.
