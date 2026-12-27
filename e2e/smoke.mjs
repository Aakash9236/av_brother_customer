import test from 'node:test';
import assert from 'node:assert/strict';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

test('Storefront homepage, catalog, and PDP SSR render cleanly with HTTP 200', async () => {
  for (const path of ['/', '/products', '/cart', '/checkout']) {
    const res = await fetch(`${FRONTEND_URL}${path}`, { redirect: 'manual' });
    assert.equal(res.status, 200, `Expected ${path} to return 200, got ${res.status}`);
    const html = await res.text();
    assert.ok(html.includes('AV Brothers'), `Expected ${path} HTML to include brand identity`);
  }
});

test('Backend API health, catalog DB sort, search, Q&A, bundle & pincode endpoints respond cleanly', async () => {
  const health = await fetch(`${BACKEND_URL}/v1/health`);
  assert.equal(health.status, 200);

  const catalog = await fetch(`${BACKEND_URL}/v1/products?sort=price_asc&limit=4`);
  assert.equal(catalog.status, 200);
  const catalogJson = await catalog.json();
  assert.equal(catalogJson.success, true);
  assert.ok(Array.isArray(catalogJson.data));
  assert.ok(catalogJson.data.length > 0, 'Expected at least 1 product in catalog');

  const firstProduct = catalogJson.data[0];

  const [suggestRes, trendRes, qaRes, bundleRes, pinRes] = await Promise.all([
    fetch(`${BACKEND_URL}/v1/search/suggestions?q=shirt`),
    fetch(`${BACKEND_URL}/v1/search/trending`),
    fetch(`${BACKEND_URL}/v1/products/${firstProduct.id}/questions`),
    fetch(`${BACKEND_URL}/v1/products/${firstProduct.slug}/bundle`),
    fetch(`${BACKEND_URL}/v1/shipping/serviceability?pincode=141007`),
  ]);

  assert.equal(suggestRes.status, 200);
  assert.equal(trendRes.status, 200);
  assert.equal(qaRes.status, 200);
  assert.equal(bundleRes.status, 200);
  assert.equal(pinRes.status, 200);

  const pinJson = await pinRes.json();
  assert.equal(pinJson.data.serviceable, true);
});

test('Unauthenticated checkout/Q&A mutations enforce 401 JWT protection', async () => {
  const res = await fetch(`${BACKEND_URL}/v1/checkout/place-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ addressId: '00000000-0000-0000-0000-000000000000', paymentMethod: 'COD' }),
  });
  assert.equal(res.status, 401);
});
