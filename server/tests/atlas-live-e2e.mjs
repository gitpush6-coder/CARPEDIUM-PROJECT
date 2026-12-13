import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import User from '../src/models/User.js';
import Category from '../src/models/Category.js';
import Collection from '../src/models/Collection.js';
import Product from '../src/models/Product.js';
import CustomDesign from '../src/models/CustomDesign.js';
import Cart from '../src/models/Cart.js';
import Wishlist from '../src/models/Wishlist.js';
import Address from '../src/models/Address.js';
import Coupon from '../src/models/Coupon.js';
import Order from '../src/models/Order.js';
import ContactEnquiry from '../src/models/ContactEnquiry.js';
import { localPrivateStorage } from '../src/storage/providers/localPrivateStorage.js';

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function extractCookie(res) {
  const raw = res.headers.get('set-cookie') || '';
  const match = raw.match(/carpe_diem_token=([^;]+)/);
  return match ? `carpe_diem_token=${match[1]}` : '';
}

async function runLiveAtlasE2E() {
  const dbRes = await connectDatabase();
  assert.equal(dbRes.connected, true, `Atlas connection failed: ${dbRes.reason}`);
  assert.equal(dbRes.database, 'carpe_diem');
  console.log('[PASS] Live Atlas connected (db=carpe_diem)');

  const { server, baseUrl } = await startServer();
  const ts = Date.now();
  const createdIds = {
    users: [],
    categories: [],
    collections: [],
    products: [],
    designs: [],
    orders: [],
    coupons: [],
    enquiries: [],
    storageKeys: [],
  };

  try {
    // 1. Register Customer
    const custEmail = `e2e_cust_${ts}@example.com`;
    const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'E2E Customer',
        email: custEmail,
        password: 'Password123',
      }),
    });
    assert.equal(regRes.status, 201);
    const regJson = await regRes.json();
    const custId = regJson.data.user._id;
    const custCookie = extractCookie(regRes);
    createdIds.users.push(custId);
    console.log('[PASS] Customer registration persisted in Atlas users');

    // 2. Create Admin directly for test & login
    const adminEmail = `e2e_admin_${ts}@example.com`;
    const adminDoc = await User.create({
      name: 'E2E Admin',
      email: adminEmail,
      passwordHash: await User.hashPassword('AdminPass123'),
      role: 'admin',
      isActive: true,
    });
    createdIds.users.push(adminDoc._id);

    const adminLoginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: 'AdminPass123' }),
    });
    assert.equal(adminLoginRes.status, 200);
    const adminCookie = extractCookie(adminLoginRes);
    console.log('[PASS] Admin login verified');

    // 3. Admin creates Category + Collection + Product + Coupon
    const catRes = await fetch(`${baseUrl}/api/v1/admin/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `E2E Tees ${ts}`, slug: `e2e-tees-${ts}` }),
    });
    assert.equal(catRes.status, 201);
    const catId = (await catRes.json()).data.category._id;
    createdIds.categories.push(catId);

    const colRes = await fetch(`${baseUrl}/api/v1/admin/collections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `E2E Drop ${ts}`, slug: `e2e-drop-${ts}` }),
    });
    assert.equal(colRes.status, 201);
    const colId = (await colRes.json()).data.collection._id;
    createdIds.collections.push(colId);

    const couponCode = `E2E${String(ts).slice(-5)}`;
    const couponRes = await fetch(`${baseUrl}/api/v1/admin/coupons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        code: couponCode,
        discountType: 'percentage',
        discountValue: 10,
        minOrderValue: 500,
      }),
    });
    assert.equal(couponRes.status, 201);
    const couponId = (await couponRes.json()).data.coupon._id;
    createdIds.coupons.push(couponId);

    const prodRes = await fetch(`${baseUrl}/api/v1/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: `E2E Heavy Tee ${ts}`,
        slug: `e2e-heavy-tee-${ts}`,
        SKU: `E2E-${ts}`,
        category: catId,
        collectionRef: colId,
        price: 1299,
        inventory: 10,
        description: 'E2E test product',
        isCustomizable: true,
      }),
    });
    assert.equal(prodRes.status, 201);
    const prodId = (await prodRes.json()).data.product._id;
    createdIds.products.push(prodId);

    // Public catalog sees created product
    const pubList = await fetch(`${baseUrl}/api/v1/products?q=${ts}`);
    const pubJson = await pubList.json();
    assert.equal(pubJson.data.items.length, 1);
    console.log('[PASS] Admin Category/Collection/Coupon/Product creation synchronized to public catalog');

    // 4. Customer uploads PDF design
    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const expectedSha = crypto.createHash('sha256').update(pdfBytes).digest('hex');
    const form = new FormData();
    form.append('designFile', new Blob([pdfBytes], { type: 'application/pdf' }), 'e2e-art.pdf');
    form.append('productId', prodId);
    form.append('placement', 'Front Center');
    form.append('printMethod', 'DTF High-Def');

    const uploadRes = await fetch(`${baseUrl}/api/v1/designs/upload`, {
      method: 'POST',
      headers: { Cookie: custCookie },
      body: form,
    });
    assert.equal(uploadRes.status, 201);
    const design = (await uploadRes.json()).data.design;
    assert.equal(design.sha256, expectedSha);
    createdIds.designs.push(design._id);
    createdIds.storageKeys.push(design.storageKey);
    console.log('[PASS] Customer PDF uploaded, SHA-256 verified, persisted in customdesigns');

    // 5. Customer updates profile, saves address, adds to cart + coupon + wishlist & submits contact enquiry
    const profRes = await fetch(`${baseUrl}/api/v1/users/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({ name: 'E2E Customer Updated', phone: '9876543210' }),
    });
    assert.equal(profRes.status, 200);

    const addrRes = await fetch(`${baseUrl}/api/v1/addresses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({
        fullName: 'E2E Customer Updated',
        phone: '9876543210',
        pinCode: '400001',
        houseNumber: '12A',
        street: 'Test Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        isDefault: true,
      }),
    });
    assert.equal(addrRes.status, 201);
    const savedAddressId = (await addrRes.json()).data.address._id;

    const cartAdd = await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({
        productId: prodId,
        size: 'L',
        color: 'Jet Black',
        quantity: 2,
        designId: design._id,
      }),
    });
    assert.equal(cartAdd.status, 200);

    const cartCoupon = await fetch(`${baseUrl}/api/v1/cart/coupon`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({ code: couponCode }),
    });
    assert.equal(cartCoupon.status, 200);

    const wishAdd = await fetch(`${baseUrl}/api/v1/wishlist/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({ productId: prodId }),
    });
    assert.equal(wishAdd.status, 200);

    const contactRes = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'E2E Customer',
        email: custEmail,
        subject: 'E2E Test',
        message: 'Testing enquiry persistence',
      }),
    });
    assert.equal(contactRes.status, 201);
    createdIds.enquiries.push((await contactRes.json()).data.id);
    console.log('[PASS] Profile, Address, Cart+Coupon, Wishlist, and ContactEnquiry persisted in Atlas');

    // 6. Customer creates order (COD) using saved address & verifies inventory decrement + cart clear
    const orderRes = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({
        paymentMethod: 'cod',
        addressId: savedAddressId,
      }),
    });
    assert.equal(orderRes.status, 201);
    const order = (await orderRes.json()).data.order;
    createdIds.orders.push(order._id);
    assert.equal(order.items[0].designReference, design._id);
    assert.equal(order.couponCode, couponCode);
    const updatedProd = await Product.findById(prodId);
    assert.equal(updatedProd.inventory, 8);
    const emptiedCart = await Cart.findOne({ user: custId });
    assert.equal(emptiedCart.items.length, 0);
    assert.equal(emptiedCart.couponCode, null);
    console.log('[PASS] Order saved in Atlas orders, inventory decremented (10->8), cart cleared');

    // 7. Admin downloads original PDF & updates production status
    const dlRes = await fetch(`${baseUrl}/api/v1/admin/designs/${design._id}/download`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(dlRes.status, 200);
    const dlBuf = Buffer.from(await dlRes.arrayBuffer());
    assert.equal(Buffer.compare(dlBuf, pdfBytes), 0);

    const statusRes = await fetch(`${baseUrl}/api/v1/admin/orders/${order._id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ productionStatus: 'in_production' }),
    });
    assert.equal(statusRes.status, 200);
    assert.equal((await statusRes.json()).data.order.productionStatus, 'in_production');
    console.log('[PASS] Admin original PDF download (exact bytes) & productionStatus update verified');

    console.log('ALL_LIVE_ATLAS_E2E_PASSED');
  } finally {
    // Cleanup ONLY records created by this test
    await Order.deleteMany({ _id: { $in: createdIds.orders } });
    await Cart.deleteMany({ user: { $in: createdIds.users } });
    await Wishlist.deleteMany({ user: { $in: createdIds.users } });
    await Address.deleteMany({ user: { $in: createdIds.users } });
    await CustomDesign.deleteMany({ _id: { $in: createdIds.designs } });
    await Product.deleteMany({ _id: { $in: createdIds.products } });
    await Collection.deleteMany({ _id: { $in: createdIds.collections } });
    await Category.deleteMany({ _id: { $in: createdIds.categories } });
    await Coupon.deleteMany({ _id: { $in: createdIds.coupons } });
    await ContactEnquiry.deleteMany({ _id: { $in: createdIds.enquiries } });
    await User.deleteMany({ _id: { $in: createdIds.users } });
    for (const key of createdIds.storageKeys) {
      await localPrivateStorage.deleteFile(key);
    }
    const dbCols = await User.db.db.listCollections().toArray();
    const counts = {};
    for (const c of dbCols.sort((a, b) => a.name.localeCompare(b.name))) {
      counts[c.name] = await User.db.db.collection(c.name).countDocuments();
    }
    console.log('ATLAS_COLLECTION_COUNTS:', JSON.stringify(counts));
    await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
  }
}

runLiveAtlasE2E().catch((err) => {
  console.error('LIVE_E2E_FAILED:', err);
  process.exit(1);
});
