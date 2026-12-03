import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const password = 'E2E-admin-password-2026!';
const accessSecret = 'e2e-access-secret-for-local-test-only-001';
const refreshSecret = 'e2e-refresh-secret-for-local-test-only-002';

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

function makeUri(databaseName) {
  const uri = new URL(process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27018');
  const host = uri.hostname.toLowerCase();
  if (!['127.0.0.1', 'localhost', '::1'].includes(host)) {
    throw new Error('MONGODB_TEST_URI must point to localhost.');
  }
  uri.pathname = `/${databaseName}`;
  uri.searchParams.set('replicaSet', 'rs0');
  return uri.toString();
}

async function json(response) {
  return response.json();
}

function getCookie(response, name) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  const value = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  assert.ok(value, `response should set ${name}`);
  return value.split(';', 1)[0];
}

async function waitUntilReady(child, baseUrl, output) {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`API exited early.\n${output.join('')}`);
    try {
      const response = await fetch(`${baseUrl}/api/v1/health/ready`, { signal: AbortSignal.timeout(700) });
      if (response.ok) return;
    } catch { /* API or database is still starting. */ }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`API readiness timed out.\n${output.join('')}`);
}

async function stopApi(child) {
  if (child.exitCode !== null) return;
  child.kill('SIGTERM');
  await Promise.race([
    new Promise((resolve) => child.once('exit', resolve)),
    new Promise((resolve) => setTimeout(resolve, 3_000)),
  ]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

async function seedDatabase(uri, includeAdmin) {
  const connection = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 8_000 }).asPromise();
  const now = new Date();
  const actorId = new mongoose.Types.ObjectId();
  const productId = new mongoose.Types.ObjectId();
  const product = {
    _id: productId,
    sku: `E2E-${randomUUID().slice(0, 8).toUpperCase()}`,
    category: 'albums',
    name: { vi: 'Sản phẩm kiểm thử', en: 'E2E product' },
    description: { vi: 'Mặt hàng dùng trong kiểm thử.', en: 'Test fixture.' },
    price: 120_000,
    discountPrice: 90_000,
    stock: 5,
    images: ['/mock/e2e-product.png'],
    status: 'active',
    createdBy: actorId,
    updatedBy: actorId,
    createdAt: now,
    updatedAt: now,
  };
  await connection.collection('products').insertOne(product);

  let adminEmail;
  if (includeAdmin) {
    adminEmail = `admin-${randomUUID().slice(0, 8)}@example.test`;
    await connection.collection('users').insertOne({
      _id: actorId,
      name: 'E2E Admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash(password, 4),
      role: 'admin',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
  }
  return { connection, productId: productId.toString(), adminEmail };
}

async function startApi(uri, options = {}) {
  const port = await freePort();
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    PORT: String(port),
    FRONTEND_ORIGINS: 'http://localhost:5173',
    MONGODB_URI: uri,
    JWT_ACCESS_SECRET: accessSecret,
    JWT_REFRESH_SECRET: refreshSecret,
    ACCESS_TOKEN_MINUTES: '15',
    REFRESH_TOKEN_DAYS: '14',
    COOKIE_SECURE: 'false',
    GOOGLE_CLIENT_ID: '',
    GOOGLE_CLIENT_SECRET: '',
    GOOGLE_CALLBACK_URL: '',
    ADMIN_EMAILS: '',
    BANK_NAME: options.bankConfigured ? 'E2E Bank' : '',
    BANK_BIN: options.bankConfigured ? '970415' : '',
    BANK_ACCOUNT_NUMBER: options.bankConfigured ? '0000000000' : '',
    BANK_ACCOUNT_NAME: options.bankConfigured ? 'MIKA TEST' : '',
    PAYMENT_QR_URL_TEMPLATE: options.bankConfigured
      ? 'https://qr.example.test/{bin}/{accountNumber}?amount={amount}&memo={memo}&name={accountName}'
      : '',
    MIKA_NOTIFICATION_EMAIL: '',
    SMTP_HOST: '',
    SMTP_FROM: '',
    YOUTUBE_API_KEY: '',
    YOUTUBE_CHANNEL_ID: '',
  };
  const output = [];
  const child = spawn(process.execPath, ['dist/src/main.js'], { cwd: backendDir, env, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', (chunk) => output.push(chunk.toString()));
  child.stderr.on('data', (chunk) => output.push(chunk.toString()));
  const baseUrl = `http://127.0.0.1:${port}`;
  await waitUntilReady(child, baseUrl, output);
  return { child, baseUrl, output };
}

async function checkout(baseUrl, productId, count, idempotencyKey, guestKey) {
  return fetch(`${baseUrl}/api/v1/orders/checkout`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'idempotency-key': idempotencyKey,
      'x-guest-order-key': guestKey,
    },
    body: JSON.stringify({
      items: [{ productId, quantity: count }],
      customer: { name: 'E2E Buyer', email: 'buyer@example.test', phone: '0901234567' },
      shippingAddress: { province: 'Hà Nội', ward: 'Phường Test', addressDetail: '123 Test Street', deliveryMethod: 'standard' },
    }),
  });
}

async function configuredScenario() {
  const databaseName = `mika_e2e_${Date.now()}_${randomBytes(2).toString('hex')}`;
  const uri = makeUri(databaseName);
  const seeded = await seedDatabase(uri, true);
  let api;
  try {
    api = await startApi(uri, { bankConfigured: true });
    const { baseUrl } = api;
    const live = await fetch(`${baseUrl}/api/v1/health/live`);
    assert.equal(live.status, 200, 'liveness endpoint responds');
    const catalog = await json(await fetch(`${baseUrl}/api/v1/products`));
    assert.equal(catalog.data.length, 1, 'public catalog exposes active fixture product');
    const preflight = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'OPTIONS',
      headers: {
        origin: 'http://localhost:5173',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type,idempotency-key,x-guest-order-key',
      },
    });
    assert.equal(preflight.status, 204, 'browser preflight succeeds');
    assert.match(preflight.headers.get('access-control-allow-headers') ?? '', /x-guest-order-key/i,
      'CORS allows the guest checkout capability header');

    const unauthorizedAdmin = await fetch(`${baseUrl}/api/v1/admin/orders`);
    assert.equal(unauthorizedAdmin.status, 401, 'admin routes require authentication');

    const adminLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: seeded.adminEmail, password }),
    });
    assert.equal(adminLogin.status, 201, 'seeded administrator can sign in');
    const adminCookie = getCookie(adminLogin, 'mika_access');
    const adminHeaders = { cookie: adminCookie, origin: 'http://localhost:5173' };

    const adminProductResponse = await fetch(`${baseUrl}/api/v1/admin/products`, {
      method: 'POST', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({
        sku: 'E2E-ADMIN-PRODUCT', category: 'prints',
        name: { vi: 'Bản in mới', en: 'New print' }, description: { vi: 'Mô tả', en: 'Description' },
        price: 55_000, stock: 0, images: ['/mock/admin-product.png'],
      }),
    });
    const adminProductBody = await json(adminProductResponse);
    assert.equal(adminProductResponse.status, 201, `admin can create a product: ${JSON.stringify(adminProductBody)}`);
    assert.equal(adminProductBody.data.effectivePrice, 55_000);
    assert.equal(adminProductBody.data.$__, undefined, 'product response is a plain DTO');

    const newsResponse = await fetch(`${baseUrl}/api/v1/admin/content/news`, {
      method: 'POST', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({
        date: '2026-01-01T00:00:00.000Z',
        tag: { vi: 'Thông báo', en: 'Announcement' },
        title: { vi: 'Tin kiểm thử', en: 'E2E announcement' },
        summary: { vi: 'Nội dung', en: 'Test content' },
        publishState: 'published',
      }),
    });
    const newsBody = await json(newsResponse);
    assert.equal(newsResponse.status, 201, `admin can create content: ${JSON.stringify(newsBody)}`);
    assert.equal(newsBody.data.title.en, 'E2E announcement');
    assert.equal(newsBody.data._doc, undefined, 'content response is a plain DTO');

    const guestKey = randomBytes(32).toString('base64url');
    const idempotencyKey = randomUUID();
    const firstCheckout = await checkout(baseUrl, seeded.productId, 2, idempotencyKey, guestKey);
    const checkoutBody = await json(firstCheckout);
    assert.equal(firstCheckout.status, 201, `guest checkout succeeds with configured bank details: ${JSON.stringify(checkoutBody)}`);
    const orderId = checkoutBody.data.id;
    assert.equal(checkoutBody.data.subtotal, 180_000, 'server applies the product discount');
    assert.equal(checkoutBody.data.payment.expectedAmount, 180_000, 'payment amount matches server subtotal');
    assert.match(checkoutBody.data.payment.transferMemo, /^MIKA\d+$/);
    assert.match(checkoutBody.data.payment.bank.qrUrl, /amount=180000/);
    assert.equal(checkoutBody.data.payment.status, 'unpaid');
    const guestCookie = getCookie(firstCheckout, `guest_order_${orderId}`);

    const retry = await checkout(baseUrl, seeded.productId, 2, idempotencyKey, guestKey);
    assert.equal(retry.status, 201, 'same idempotency request replays successfully');
    assert.equal((await json(retry)).data.id, orderId, 'idempotency replay returns the original order');
    const conflict = await checkout(baseUrl, seeded.productId, 1, idempotencyKey, guestKey);
    assert.equal(conflict.status, 409, 'same idempotency key with a changed body is rejected');

    const ownerRead = await fetch(`${baseUrl}/api/v1/orders/${orderId}`, { headers: { cookie: guestCookie } });
    assert.equal(ownerRead.status, 200, 'guest capability grants access to its order');
    const privateRead = await fetch(`${baseUrl}/api/v1/orders/${orderId}`);
    assert.equal(privateRead.status, 404, 'guest order is concealed from unauthenticated readers');

    const report = await fetch(`${baseUrl}/api/v1/orders/${orderId}/payment-submissions`, {
      method: 'POST', headers: { cookie: guestCookie, origin: 'http://localhost:5173' },
    });
    assert.equal(report.status, 201, 'guest can report that the transfer was submitted');
    const reportBody = await json(report);
    assert.equal(reportBody.data.status, 'pending_verification', 'buyer report does not settle payment');
    assert.equal(reportBody.data.transactionReference, undefined, 'guest payment response omits internal bank evidence');
    assert.equal(reportBody.data.history, undefined, 'guest payment response omits internal verification notes');

    const registration = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'E2E Member', email: `member-${randomUUID()}@example.test`, password: 'E2E-member-password-2026!' }),
    });
    assert.equal(registration.status, 201, 'customer can register');
    const memberCookie = getCookie(registration, 'mika_access');
    const memberRead = await fetch(`${baseUrl}/api/v1/orders/${orderId}`, { headers: { cookie: memberCookie } });
    assert.equal(memberRead.status, 404, 'a different signed-in customer cannot read a guest order');

    const mismatch = await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}/payment-verification`, {
      method: 'POST', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ amountPaid: 1, transactionReference: 'E2E-MISMATCH', note: 'Mismatch check' }),
    });
    assert.equal(mismatch.status, 409, 'manual payment verification rejects an incorrect amount');

    const verify = await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}/payment-verification`, {
      method: 'POST', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ amountPaid: 180_000, transactionReference: 'E2E-TRANSFER-001', note: 'Matched bank statement' }),
    });
    assert.equal(verify.status, 201, 'administrator can verify a matching transfer');
    assert.equal((await json(verify)).data.status, 'paid');

    const invalidAdvance = await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}/status`, {
      method: 'PATCH', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'shipped', reason: 'Attempt invalid jump' }),
    });
    assert.equal(invalidAdvance.status, 409, 'order status cannot skip fulfillment steps');
    const confirm = await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}/status`, {
      method: 'PATCH', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'confirmed', reason: 'Payment verified' }),
    });
    const confirmBody = await json(confirm);
    assert.equal(confirm.status, 200, `paid order can be confirmed: ${JSON.stringify(confirmBody)}\n${api.output.join('')}`);

    const guestPaidOrder = await json(await fetch(`${baseUrl}/api/v1/orders/${orderId}`, { headers: { cookie: guestCookie } }));
    assert.equal(guestPaidOrder.data.payment.status, 'paid');
    assert.equal(guestPaidOrder.data.payment.transactionReference, undefined, 'guest order response omits the bank statement reference');
    assert.equal(guestPaidOrder.data.statusHistory[0].reason, undefined, 'guest order response omits internal admin notes');
    const adminOrder = await json(await fetch(`${baseUrl}/api/v1/admin/orders/${orderId}`, { headers: adminHeaders }));
    assert.equal(adminOrder.data.payment.transactionReference, 'E2E-TRANSFER-001', 'admin order detail retains verification evidence');

    const cancellationKey = randomUUID();
    const cancellationGuestKey = randomBytes(32).toString('base64url');
    const cancellable = await checkout(baseUrl, seeded.productId, 1, cancellationKey, cancellationGuestKey);
    assert.equal(cancellable.status, 201);
    const cancellableOrder = (await json(cancellable)).data.id;
    const cancel = await fetch(`${baseUrl}/api/v1/admin/orders/${cancellableOrder}/status`, {
      method: 'PATCH', headers: { ...adminHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled', reason: 'Buyer requested cancellation before payment' }),
    });
    assert.equal(cancel.status, 200, 'unpaid order can be cancelled');
    assert.equal((await json(cancel)).data.fulfillmentStatus, 'cancelled');

    const overview = await json(await fetch(`${baseUrl}/api/v1/admin/overview`, { headers: adminHeaders }));
    assert.equal(overview.data.paidMerchandiseSubtotal, 180_000, 'dashboard counts only verified paid subtotal');
    const paidOrders = await json(await fetch(`${baseUrl}/api/v1/admin/orders?paymentStatus=paid`, { headers: adminHeaders }));
    assert.equal(paidOrders.data.length, 1, 'admin payment status filter returns the verified payment');
    assert.equal(await seeded.connection.collection('products').findOne({ _id: new mongoose.Types.ObjectId(seeded.productId) }).then((p) => p.stock), 3,
      'checkout reserves stock and unpaid cancellation restores it');
    assert.equal(await seeded.connection.collection('notification_logs').countDocuments({}), 2,
      'each committed order writes one notification outbox entry');

    const concurrent = await Promise.all([
      checkout(baseUrl, seeded.productId, 3, randomUUID(), randomBytes(32).toString('base64url')),
      checkout(baseUrl, seeded.productId, 3, randomUUID(), randomBytes(32).toString('base64url')),
    ]);
    assert.deepEqual(concurrent.map((response) => response.status).sort(), [201, 409],
      'competing checkouts cannot both reserve the same remaining stock');
    assert.equal(await seeded.connection.collection('products').findOne({ _id: new mongoose.Types.ObjectId(seeded.productId) }).then((p) => p.stock), 0,
      'concurrent checkout never drives stock below zero');
    assert.equal(await seeded.connection.collection('notification_logs').countDocuments({}), 3,
      'the successful concurrent checkout also commits one outbox event');

    const logout = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST', headers: adminHeaders,
    });
    assert.equal(logout.status, 201, 'administrator can end the session');
    const revokedRead = await fetch(`${baseUrl}/api/v1/auth/me`, { headers: { cookie: adminCookie } });
    assert.equal(revokedRead.status, 401, 'revoked access sessions stop working immediately');

    console.log('Configured API: PASS (catalog, CORS, admin content/products, auth and privacy boundaries, checkout/idempotency, manual payment, fulfillment, stock race/release, outbox).');
  } finally {
    if (api) await stopApi(api.child);
    await seeded.connection.dropDatabase().catch(() => undefined);
    await seeded.connection.close();
  }
}

async function failClosedScenario() {
  const databaseName = `mika_e2e_unconfigured_${Date.now()}_${randomBytes(2).toString('hex')}`;
  const uri = makeUri(databaseName);
  const seeded = await seedDatabase(uri, false);
  let api;
  try {
    api = await startApi(uri, { bankConfigured: false });
    const response = await checkout(api.baseUrl, seeded.productId, 1, randomUUID(), randomBytes(32).toString('base64url'));
    assert.equal(response.status, 503, 'checkout fails closed without confirmed bank details');
    const product = await seeded.connection.collection('products').findOne({ _id: new mongoose.Types.ObjectId(seeded.productId) });
    assert.equal(product.stock, 5, 'failed checkout leaves stock untouched');
    assert.equal(await seeded.connection.collection('orders').countDocuments({}), 0, 'failed checkout creates no partial order');
    assert.equal(await seeded.connection.collection('payments').countDocuments({}), 0, 'failed checkout creates no payment');
    console.log('Unconfigured payment: PASS (503, no order, no payment, no stock decrement).');
  } finally {
    if (api) await stopApi(api.child);
    await seeded.connection.dropDatabase().catch(() => undefined);
    await seeded.connection.close();
  }
}

await configuredScenario();
await failClosedScenario();
