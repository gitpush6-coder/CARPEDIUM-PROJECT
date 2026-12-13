import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from '../server/node_modules/jsonwebtoken/index.js';
import app from '../server/src/app.js';
import { connectDatabase, getDatabaseStatus } from '../server/src/database/connection.js';
import User from '../server/src/models/User.js';
import { authorizeRoles } from '../server/src/middleware/authMiddleware.js';

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function runVerification() {
  const results = [];
  const record = (name, status, detail = '') => {
    results.push({ name, status, detail });
    console.log(`[${status}] ${name}${detail ? ` — ${detail}` : ''}`);
  };

  // 1. Missing MONGODB_URI handling
  const missingDb = await connectDatabase();
  assert.equal(missingDb.connected, false);
  assert.equal(getDatabaseStatus(), 'disconnected');
  record('Missing MONGODB_URI handled safely', 'PASS', missingDb.reason);

  // 2. Start live Express server & check /api/v1/health
  const { server, baseUrl } = await startEphemeralServer();

  try {
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    const healthJson = await healthRes.json();
    assert.equal(healthRes.status, 200);
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.database, 'disconnected');
    record('GET /api/v1/health', 'PASS', `status=${healthJson.status}, database=${healthJson.database}`);

    // 3. Password hashing & passwordHash exclusion on User model
    const plain = 'TestPass123!';
    const hash = await User.hashPassword(plain);
    assert.notEqual(hash, plain);
    const userDoc = new User({
      name: 'Test User',
      email: 'TEST@Example.com',
      passwordHash: hash,
      role: 'customer',
    });
    assert.equal(userDoc.email, 'test@example.com');
    assert.equal(await userDoc.comparePassword(plain), true);
    assert.equal(await userDoc.comparePassword('WrongPass123!'), false);
    const serialized = userDoc.toJSON();
    assert.equal('passwordHash' in serialized, false);
    record('User model hashing, normalization & passwordHash exclusion', 'PASS');

    // 4. Register validation rejects weak password
    const weakRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', email: 'a@b.com', password: 'weak' }),
    });
    assert.equal(weakRes.status, 400);
    record('Register input validation rejects weak password', 'PASS');

    // 5. /auth/me rejects missing token
    const noTokenRes = await fetch(`${baseUrl}/api/v1/auth/me`);
    assert.equal(noTokenRes.status, 401);
    record('GET /api/v1/auth/me rejects missing token', 'PASS');

    // 6. /auth/me rejects invalid & expired token
    const invalidTokenRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(invalidTokenRes.status, 401);

    const expiredToken = jwt.sign({ sub: '000000000000000000000001', role: 'customer' }, 'test-secret', {
      expiresIn: '-10s',
    });
    const expiredRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);
    record('GET /api/v1/auth/me rejects invalid & expired tokens', 'PASS');

    // 7. Logout clears cookie & documents stateless JWT strategy
    const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, { method: 'POST' });
    const logoutJson = await logoutRes.json();
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutJson.success, true);
    const setCookie = logoutRes.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes('carpe_diem_token=;'));
    record('POST /api/v1/auth/logout clears HttpOnly cookie', 'PASS');

    // 8. Admin role authorization middleware rejects customer role
    let statusAssigned = null;
    let nextCalled = false;
    const mockReq = { user: { role: 'customer' } };
    const mockRes = {
      status(code) {
        statusAssigned = code;
        return { json: () => {} };
      },
    };
    authorizeRoles('admin')(mockReq, mockRes, () => {
      nextCalled = true;
    });
    assert.equal(statusAssigned, 403);
    assert.equal(nextCalled, false);
    record('authorizeRoles("admin") rejects customer role (403)', 'PASS');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  console.log('ALL_VERIFICATION_CHECKS_PASSED');
  process.exit(0);
}

runVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
