import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import jwt from '../node_modules/jsonwebtoken/index.js';
import app from '../src/app.js';
import { calculateItemPricing, calculateCartTotals } from '../src/services/pricingService.js';
import { validateAndInspectDesignFile } from '../src/utils/fileSignature.js';
import { localPrivateStorage } from '../src/storage/providers/localPrivateStorage.js';
import { authorizeRoles } from '../src/middleware/authMiddleware.js';
import { sanitizeInput } from '../src/middleware/sanitize.js';
import Order from '../src/models/Order.js';
import CustomDesign from '../src/models/CustomDesign.js';
import { isRazorpayConfigured, verifyRazorpaySignature } from '../src/services/paymentService.js';

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function runTests() {
  const { server, baseUrl } = await startEphemeralServer();

  try {
    // 1. Health endpoints
    const health = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(health.status, 200);
    const healthJson = await health.json();
    assert.equal(healthJson.database, 'disconnected');

    const live = await fetch(`${baseUrl}/api/v1/health/live`);
    assert.equal(live.status, 200);

    const ready = await fetch(`${baseUrl}/api/v1/health/ready`);
    assert.equal(ready.status, 503);
    console.log('[PASS] Health endpoints (/health=200, /live=200, /ready=503 when disconnected)');

    // 2. Protected routes reject unauthenticated guests (401)
    for (const [method, path] of [
      ['POST', '/api/v1/orders'],
      ['GET', '/api/v1/orders/my-orders'],
      ['POST', '/api/v1/checkout/preview'],
      ['POST', '/api/v1/payments/create'],
      ['GET', '/api/v1/addresses'],
      ['GET', '/api/v1/wishlist'],
      ['GET', '/api/v1/users/me'],
      ['GET', '/api/v1/admin/stats'],
    ]) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }
    console.log('[PASS] Checkout, Orders, Payments, Addresses, Wishlist, Profile & Admin routes reject guests (401)');

    // 3. Invalid & expired JWT rejection
    const expired = jwt.sign({ sub: '000000000000000000000001', role: 'customer' }, 'test-secret', {
      expiresIn: '-5s',
    });
    const meExpired = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${expired}` },
    });
    assert.equal(meExpired.status, 401);
    console.log('[PASS] Expired JWT rejected with 401');

    // 4. Role authorization middleware rejects customer on admin route
    let code = null;
    authorizeRoles('admin')(
      { user: { role: 'customer' } },
      { status: (c) => ({ json: () => { code = c; } }) },
      () => {}
    );
    assert.equal(code, 403);
    console.log('[PASS] authorizeRoles("admin") rejects customer role with 403');

    // 5. Dynamic Pricing Engine
    const demoProd = {
      price: 1299,
      additionalCharges: {
        sizeSurcharges: { XXL: 100 },
        colorSurcharges: {},
        printMethodCharges: { 'DTF High-Def': 150 },
        placementCharges: { 'Full Back': 100 },
      },
    };
    const itemPricing = calculateItemPricing(demoProd, {
      size: 'XXL',
      color: 'Jet Black',
      hasCustomDesign: true,
      printMethod: 'DTF High-Def',
      placement: 'Full Back',
    });
    assert.equal(itemPricing.unitPrice, 1649);

    const totals = calculateCartTotals([{ unitPrice: 1649, quantity: 2 }], {
      coupon: { discountType: 'percentage', discountValue: 10, minOrderValue: 1000, maxDiscount: 500 },
    });
    assert.equal(totals.subtotal, 3298);
    assert.equal(totals.discountAmount, 330);
    assert.equal(totals.shippingAmount, 0);
    assert.equal(totals.taxAmount, Math.round((3298 - 330) * 0.12));
    console.log('[PASS] Server-side Dynamic Pricing Engine & Coupon calculation');

    // 6. Design file signature validation, SVG sanitization & private storage SHA-256 preservation
    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const inspectedPdf = validateAndInspectDesignFile({
      buffer: pdfBytes,
      mimetype: 'application/pdf',
    });
    const saved = await localPrivateStorage.saveFile({
      buffer: inspectedPdf.buffer,
      extension: inspectedPdf.extension,
    });
    const readBack = await localPrivateStorage.readFile(saved.storageKey);
    assert.equal(Buffer.compare(pdfBytes, readBack), 0);
    assert.equal(saved.sha256, crypto.createHash('sha256').update(pdfBytes).digest('hex'));
    await localPrivateStorage.deleteFile(saved.storageKey);

    assert.throws(
      () =>
        validateAndInspectDesignFile({
          buffer: Buffer.from('NOT_A_PDF'),
          mimetype: 'application/pdf',
        }),
      /Invalid PDF file signature/
    );

    const dirtySvg = Buffer.from('<svg onclick="alert(1)"><script>evil()</script><rect /></svg>');
    const cleanSvg = validateAndInspectDesignFile({
      buffer: dirtySvg,
      mimetype: 'image/svg+xml',
    });
    assert.ok(!cleanSvg.buffer.toString('utf8').includes('<script'));
    assert.ok(!cleanSvg.buffer.toString('utf8').includes('onclick'));
    console.log('[PASS] PDF magic-byte check, SVG sanitization, SHA-256 & private storage preservation');

    // 7. Payment gateway unconfigured guard & HMAC verification helper
    assert.equal(isRazorpayConfigured(), false);
    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: 'order_1',
        razorpayPaymentId: 'pay_1',
        signature: 'bad',
      }),
      false
    );
    console.log('[PASS] Payment gateway unconfigured guard & signature verification');

    // 8. Database-disconnected 503 guard on public DB-dependent routes
    for (const [method, path] of [
      ['GET', '/api/v1/products'],
      ['GET', '/api/v1/categories'],
      ['GET', '/api/v1/collections'],
      ['GET', '/api/v1/cart'],
      ['POST', '/api/v1/coupons/validate'],
      ['POST', '/api/v1/contact'],
    ]) {
      const res = await fetch(`${baseUrl}${path}`, { method });
      assert.equal(res.status, 503, `${method} ${path} should return 503 when DB is disconnected`);
    }
    console.log('[PASS] Public DB-dependent routes fail fast with 503 when MongoDB is disconnected');

    // 9. NoSQL injection sanitization
    const mockReq = {
      body: { email: { $gt: '' }, 'nested.field': 'bad', safe: 'ok' },
      query: { $where: '1==1', page: '1' },
      params: {},
    };
    sanitizeInput(mockReq, {}, () => {});
    assert.equal('$gt' in mockReq.body.email, false);
    assert.equal('nested.field' in mockReq.body, false);
    assert.equal(mockReq.body.safe, 'ok');
    assert.equal('$where' in mockReq.query, false);
    assert.equal(mockReq.query.page, '1');
    console.log('[PASS] NoSQL injection sanitization strips $ and dotted keys');

    // 10. Order productionStatus & CustomDesign status enum validation
    assert.ok(Order.schema.path('productionStatus').enumValues.includes('in_production'));
    assert.ok(CustomDesign.schema.path('status').enumValues.includes('approved'));
    console.log('[PASS] Order productionStatus & CustomDesign review status schemas verified');

    console.log('ALL_E2E_VERIFICATION_CHECKS_PASSED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
