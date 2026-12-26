import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import dns from 'node:dns';
import http from 'node:http';
import { deflateSync } from 'node:zlib';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const testUri = String(process.env.MONGODB_TEST_URI || '').trim();
if (!testUri) throw new Error('Set MONGODB_TEST_URI to carpe_diem_gridfs_test_20261226.');
const parsedUri = new URL(testUri);
const databaseName = decodeURIComponent(parsedUri.pathname.replace(/^\//, '').split('/')[0] || '');
if (databaseName !== 'carpe_diem_gridfs_test_20261226') {
  throw new Error('Refusing to run outside carpe_diem_gridfs_test_20261226.');
}

process.env.MONGODB_URI = testUri;
process.env.NODE_ENV = 'test';
process.env.STORAGE_PROVIDER = 'gridfs';
process.env.JWT_SECRET ||= crypto.randomBytes(32).toString('hex');
const razorpayTestSecret = crypto.randomBytes(32).toString('hex');
process.env.RAZORPAY_KEY_SECRET = razorpayTestSecret;
const dnsServers = String(process.env.MONGODB_DNS_SERVERS || '').split(',').map((value) => value.trim()).filter(Boolean);
if (dnsServers.length) dns.setServers(dnsServers);

const mongoose = (await import('mongoose')).default;
const app = (await import('../src/app.js')).default;
const { connectDatabase, disconnectDatabase } = await import('../src/database/connection.js');
const { default: User } = await import('../src/models/User.js');
const { default: Category } = await import('../src/models/Category.js');
const { default: Product } = await import('../src/models/Product.js');
const { default: Cart } = await import('../src/models/Cart.js');
const { default: Order } = await import('../src/models/Order.js');
const { default: CustomDesign } = await import('../src/models/CustomDesign.js');
const { getActiveStorageProvider } = await import('../src/storage/designStorage.js');

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const chunk = Buffer.alloc(data.length + 12);
  chunk.writeUInt32BE(data.length, 0);
  typeBytes.copy(chunk, 4);
  data.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(Buffer.concat([typeBytes, data])), data.length + 8);
  return chunk;
}

function createPng(pixel) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(1, 0);
  header.writeUInt32BE(1, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(Buffer.from([0, ...pixel, 0xff]))),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function tokenFor(user) {
  return jwt.sign(
    { sub: user._id.toString(), tokenVersion: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: '10m' }
  );
}

async function readResponse(response) {
  const text = await response.text();
  assert.ok(response.ok, `HTTP ${response.status}: ${text}`);
  return text ? JSON.parse(text) : {};
}

const connected = await connectDatabase();
assert.equal(connected.connected, true, connected.reason);
assert.equal(connected.database, 'carpe_diem_gridfs_test_20261226');

const server = http.createServer(app);
const runId = crypto.randomUUID();
const prefix = `custom-flow-${runId}`;
const sourceFiles = [createPng([220, 35, 65]), createPng([25, 170, 90]), createPng([40, 85, 230])];
const sourceHashes = sourceFiles.map((buffer) => crypto.createHash('sha256').update(buffer).digest('hex'));
const designIds = [];
const createdProductIds = [];
let customer;
let admin;
let category;
let orderId;
let serverStarted = false;

try {
  customer = await User.create({
    name: `Customization test ${runId.slice(0, 8)}`,
    email: `customer-${runId}@example.invalid`,
    passwordHash: await User.hashPassword(crypto.randomBytes(24).toString('hex')),
    role: 'customer',
  });
  admin = await User.create({
    name: `Customization admin ${runId.slice(0, 8)}`,
    email: `admin-${runId}@example.invalid`,
    passwordHash: await User.hashPassword(crypto.randomBytes(24).toString('hex')),
    role: 'admin',
  });
  category = await Category.create({ name: `Flow ${runId.slice(0, 8)}`, slug: `flow-${runId}` });
  const products = await Product.create([
    {
      name: `Flow Tee One ${runId.slice(0, 8)}`,
      slug: `flow-tee-one-${runId}`,
      SKU: `FLOW1-${runId.slice(0, 8)}`,
      description: 'Dedicated customization integration fixture',
      category: category._id,
      price: 1000,
      inventory: 5,
      images: ['/images/product-tee-black.jpg'],
      sizes: ['M'],
      colors: ['Jet Black'],
      isCustomizable: true,
    },
    {
      name: `Flow Tee Two ${runId.slice(0, 8)}`,
      slug: `flow-tee-two-${runId}`,
      SKU: `FLOW2-${runId.slice(0, 8)}`,
      description: 'Dedicated customization integration fixture',
      category: category._id,
      price: 1200,
      inventory: 5,
      images: ['/images/product-tee-white.jpg'],
      sizes: ['M'],
      colors: ['Optical White'],
      isCustomizable: true,
    },
  ]);
  createdProductIds.push(...products.map((product) => product._id));

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  serverStarted = true;
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const customerHeaders = { Authorization: `Bearer ${tokenFor(customer)}` };
  const adminHeaders = { Authorization: `Bearer ${tokenFor(admin)}` };

  const designs = [];
  for (let index = 0; index < sourceFiles.length; index += 1) {
    const form = new FormData();
    form.append('designFile', new Blob([sourceFiles[index]], { type: 'image/png' }), `${prefix}-${index + 1}.png`);
    form.append('productId', products[index === 2 ? 1 : 0]._id.toString());
    form.append('placement', index === 2 ? 'Left Chest' : 'Front Center');
    form.append('printMethod', 'DTF High-Def');
    const payload = await readResponse(await fetch(`${baseUrl}/api/v1/designs/upload`, {
      method: 'POST', headers: customerHeaders, body: form,
    }));
    const design = payload.data.design;
    assert.equal(design.storageProvider, 'gridfs');
    assert.equal(design.sha256, sourceHashes[index]);
    assert.equal(design.fileSize, sourceFiles[index].length);
    assert.ok(design.storageId);
    designIds.push(design._id);
    designs.push(design);
  }

  const itemSpecs = [
    {
      product: products[0],
      color: 'Jet Black',
      placement: 'Front Center',
      designIds: [designs[0]._id, designs[1]._id],
      elements: [
        { id: `${prefix}-a1`, type: 'image', designId: designs[0]._id, name: `${prefix}-1.png`, x: -7, y: 3, scale: 0.9, rotation: 12, zIndex: 1 },
        { id: `${prefix}-a2`, type: 'image', designId: designs[1]._id, name: `${prefix}-2.png`, x: 12, y: -8, scale: 0.55, rotation: -5, zIndex: 2 },
        { id: `${prefix}-at`, type: 'text', text: 'FIRST PRODUCT', x: 0, y: 20, scale: 1, rotation: 0, zIndex: 3 },
      ],
    },
    {
      product: products[1],
      color: 'Optical White',
      placement: 'Left Chest',
      designIds: [designs[2]._id],
      elements: [
        { id: `${prefix}-b1`, type: 'image', designId: designs[2]._id, name: `${prefix}-3.png`, x: 5, y: -4, scale: 0.7, rotation: 0, zIndex: 1 },
        { id: `${prefix}-bt`, type: 'text', text: 'SECOND PRODUCT', x: 0, y: 18, scale: 0.8, rotation: 0, zIndex: 2 },
      ],
    },
  ];

  for (const spec of itemSpecs) {
    await readResponse(await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: { ...customerHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: spec.product._id,
        size: 'M',
        color: spec.color,
        quantity: 1,
        designId: spec.designIds[0],
        customization: {
          designId: spec.designIds[0],
          designIds: spec.designIds,
          placement: spec.placement,
          printMethod: 'DTF High-Def',
          fileName: spec.elements.find((element) => element.type === 'image')?.name,
          elements: spec.elements,
        },
      }),
    }));
  }

  const cartPayload = await readResponse(await fetch(`${baseUrl}/api/v1/cart`, { headers: customerHeaders }));
  const cartItems = cartPayload.data.items;
  assert.equal(cartItems.length, 2, 'Each differently customized product must retain its own cart item');
  for (const spec of itemSpecs) {
    const item = cartItems.find((cartItem) => cartItem.product._id === spec.product._id.toString());
    assert.ok(item, `Missing cart item for ${spec.product.slug}`);
    assert.deepEqual(item.designReferences.map(String).sort(), spec.designIds.slice().sort());
    assert.deepEqual(item.customization.designIds.map(String).sort(), spec.designIds.slice().sort());
    assert.equal(item.customization.placement, spec.placement);
    assert.deepEqual(item.customization.elements.map((element) => element.designId), spec.elements.map((element) => element.designId));
    assert.ok(item.customization.printableArea?.width > 0);
  }
  const refreshedCart = (await readResponse(await fetch(`${baseUrl}/api/v1/cart`, {
    headers: customerHeaders,
  }))).data.items;
  assert.equal(refreshedCart.length, 2, 'Cart must survive a fresh fetch/navigation');
  for (const spec of itemSpecs) {
    const item = refreshedCart.find((cartItem) => cartItem.product._id === spec.product._id.toString());
    assert.ok(item);
    assert.deepEqual(item.customization.designIds.map(String).sort(), spec.designIds.slice().sort());
    assert.deepEqual(item.customization.elements, cartItems.find(
      (cartItem) => cartItem.product._id === spec.product._id.toString()
    ).customization.elements);
  }

  const checkoutPayload = await readResponse(await fetch(`${baseUrl}/api/v1/checkout/preview`, {
    method: 'POST',
    headers: { ...customerHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pinCode: '400001' }),
  }));
  assert.equal(checkoutPayload.data.items.length, 2);
  for (const spec of itemSpecs) {
    const item = checkoutPayload.data.items.find((checkoutItem) => checkoutItem.product.toString() === spec.product._id.toString());
    assert.ok(item);
    assert.deepEqual(item.designReferences.map(String).sort(), spec.designIds.slice().sort());
    assert.deepEqual(item.customizationSnapshot.designIds.map(String).sort(), spec.designIds.slice().sort());
    assert.equal(item.customizationSnapshot.placement, spec.placement);
    assert.equal(item.customizationSnapshot.elements.length, spec.elements.length);
    assert.ok(item.customizationSnapshot.printableArea?.width > 0);
  }

  const orderPayload = await readResponse(await fetch(`${baseUrl}/api/v1/orders`, {
    method: 'POST',
    headers: { ...customerHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paymentMethod: 'razorpay',
      idempotencyKey: prefix,
      shippingAddress: {
        fullName: 'GridFS API Test', phone: '9876543210', pinCode: '400001', houseNumber: '1',
        street: 'Test Road', city: 'Mumbai', state: 'Maharashtra', country: 'India',
      },
    }),
  }));
  const order = orderPayload.data.order;
  orderId = order._id;
  assert.equal(order.items.length, 2);
  for (const spec of itemSpecs) {
    const item = order.items.find((orderItem) => orderItem.product.toString() === spec.product._id.toString());
    assert.ok(item);
    assert.deepEqual(item.designReferences.map(String).sort(), spec.designIds.slice().sort());
    assert.deepEqual(item.customizationSnapshot.designIds.map(String).sort(), spec.designIds.slice().sort());
    assert.equal(item.customizationSnapshot.placement, spec.placement);
    assert.equal(item.customizationSnapshot.elements.length, spec.elements.length);
  }

  const razorpayOrderId = `order_test_${runId.replace(/-/g, '')}`;
  const razorpayPaymentId = `pay_test_${runId.replace(/-/g, '')}`;
  const razorpaySignature = crypto
    .createHmac('sha256', razorpayTestSecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const verifiedPayload = await readResponse(await fetch(`${baseUrl}/api/v1/payments/verify`, {
    method: 'POST',
    headers: { ...customerHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
    }),
  }));
  assert.equal(verifiedPayload.data.order.paymentStatus, 'paid');
  assert.equal(verifiedPayload.data.order.items.length, 2);
  for (const spec of itemSpecs) {
    const verifiedItem = verifiedPayload.data.order.items.find(
      (orderItem) => orderItem.product.toString() === spec.product._id.toString()
    );
    assert.deepEqual(verifiedItem.designReferences.map(String).sort(), spec.designIds.slice().sort());
    assert.deepEqual(verifiedItem.customizationSnapshot.designIds.map(String).sort(), spec.designIds.slice().sort());
  }

  const customerOrder = (await readResponse(await fetch(`${baseUrl}/api/v1/orders/${orderId}`, { headers: customerHeaders }))).data.order;
  const adminOrder = (await readResponse(await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}`, { headers: adminHeaders }))).data.order;
  assert.equal(customerOrder.items.length, 2);
  assert.equal(adminOrder.items.length, 2);
  for (const spec of itemSpecs) {
    for (const loadedOrder of [customerOrder, adminOrder]) {
      const item = loadedOrder.items.find((orderItem) => orderItem.product.toString() === spec.product._id.toString());
      assert.deepEqual(item.customizationSnapshot.designIds.map(String).sort(), spec.designIds.slice().sort());
      assert.equal(item.customizationSnapshot.elements.length, spec.elements.length);
    }
  }

  const storage = getActiveStorageProvider();
  for (let index = 0; index < designs.length; index += 1) {
    const design = designs[index];
    const stored = await storage.readFile(design.storageId);
    assert.equal(Buffer.compare(stored, sourceFiles[index]), 0);
    assert.equal(crypto.createHash('sha256').update(stored).digest('hex'), sourceHashes[index]);
    await storage.verifyFile(design.storageId, sourceHashes[index]);
    const fileRecord = await mongoose.connection.db.collection('designFiles.files').findOne({
      _id: new mongoose.Types.ObjectId(design.storageId),
    });
    assert.ok(fileRecord);
    assert.ok(await mongoose.connection.db.collection('designFiles.chunks').countDocuments({ files_id: fileRecord._id }) > 0);

    for (const [label, headers, endpoint] of [
      ['customer', customerHeaders, `/api/v1/designs/${design._id}/file`],
      ['admin', adminHeaders, `/api/v1/admin/designs/${design._id}/download`],
    ]) {
      const response = await fetch(`${baseUrl}${endpoint}`, { headers });
      assert.equal(response.status, 200, `${label} original download failed for ${design.originalFilename}`);
      const downloaded = Buffer.from(await response.arrayBuffer());
      assert.equal(Buffer.compare(downloaded, sourceFiles[index]), 0);
      assert.equal(crypto.createHash('sha256').update(downloaded).digest('hex'), sourceHashes[index]);
    }
  }

  console.log(JSON.stringify({
    result: 'PASS',
    database: databaseName,
    products: itemSpecs.length,
    uploadedDesigns: designs.length,
    cartItemsAndCheckoutOrderSnapshotsVerified: true,
    paymentVerificationPreservedCustomization: true,
    customerAndAdminDownloadsVerified: true,
    sha256: sourceHashes,
  }));
} finally {
  try {
    const storage = getActiveStorageProvider();
    const createdDesigns = customer
      ? await CustomDesign.find({
          user: customer._id,
          originalFilename: { $regex: `^${prefix}` },
        })
      : [];
    const cleanupDesignIds = [...new Set([
      ...designIds.map(String),
      ...createdDesigns.map((design) => design._id.toString()),
    ])];
    for (const designId of cleanupDesignIds) {
      const design = await CustomDesign.findOne({ _id: designId, user: customer?._id });
      if (design?.storageProvider === 'gridfs') {
        await storage.deleteFile(design.storageId || design.storageKey).catch(() => {});
      }
      await CustomDesign.deleteOne({ _id: designId, user: customer?._id });
      assert.equal(await CustomDesign.exists({ _id: designId }), null);
      const storageId = design?.storageId;
      if (storageId) {
        const id = new mongoose.Types.ObjectId(storageId);
        assert.equal(await mongoose.connection.db.collection('designFiles.files').countDocuments({ _id: id }), 0);
        assert.equal(await mongoose.connection.db.collection('designFiles.chunks').countDocuments({ files_id: id }), 0);
      }
    }
    const testOrder = orderId
      ? await Order.findOne({ _id: orderId, user: customer?._id })
      : customer
        ? await Order.findOne({ user: customer._id, idempotencyKey: prefix })
        : null;
    if (testOrder) {
      await Order.deleteOne({ _id: testOrder._id, user: customer?._id });
      assert.equal(await Order.exists({ _id: testOrder._id }), null);
    }
    if (customer) {
      await Cart.deleteOne({ user: customer._id });
      await User.deleteOne({ _id: customer._id });
      assert.equal(await User.exists({ _id: customer._id }), null);
    }
    if (admin) {
      await User.deleteOne({ _id: admin._id });
      assert.equal(await User.exists({ _id: admin._id }), null);
    }
    for (const productId of createdProductIds) {
      await Product.deleteOne({ _id: productId });
      assert.equal(await Product.exists({ _id: productId }), null);
    }
    if (category) {
      await Category.deleteOne({ _id: category._id });
      assert.equal(await Category.exists({ _id: category._id }), null);
    }
    console.log(JSON.stringify({ cleanup: 'PASS', onlyTestOwnedRecordsAndGridFsFilesRemoved: true }));
  } finally {
    if (serverStarted) await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
  }
}
