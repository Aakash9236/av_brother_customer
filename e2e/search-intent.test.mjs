import test from 'node:test';
import assert from 'node:assert/strict';

// Verify natural-language search routing & URL builder behavior matching Frontend/src/lib/searchIntent.ts
import {
  looksLikeNaturalLanguageQuery,
  buildCatalogSearchUrl,
  findSiteCommandShortcuts,
} from '../src/lib/searchIntent.ts';

test('keeps traditional keyword searches on traditional catalog URL', () => {
  for (const term of ['Kurti', 'Cotton', 'Blue jeans', 'Hoodie']) {
    assert.equal(looksLikeNaturalLanguageQuery(term), false, `Expected "${term}" to be traditional`);
    const parsed = new URL(`http://localhost${buildCatalogSearchUrl(term)}`);
    assert.equal(parsed.pathname, '/products');
    assert.equal(parsed.searchParams.get('q'), term);
    assert.equal(parsed.searchParams.get('mode'), null);
  }
});

test('routes natural-language & voice searches to mode=ai URL', () => {
  const nlUrl = buildCatalogSearchUrl(
    'Find a breathable linen shirt for a summer wedding under ₹3,000 in size L.',
  );
  const parsed = new URL(`http://localhost${nlUrl}`);
  assert.equal(parsed.pathname, '/products');
  assert.equal(parsed.searchParams.get('mode'), 'ai');
  assert.ok(parsed.searchParams.get('q')?.includes('linen shirt'));

  const voiceUrl = buildCatalogSearchUrl('linen shirt', { source: 'voice' });
  const parsedVoice = new URL(`http://localhost${voiceUrl}`);
  assert.equal(parsedVoice.searchParams.get('mode'), 'ai');
  assert.equal(parsedVoice.searchParams.get('source'), 'voice');
});

test('detects natural-language sort queries and site concierge command shortcuts', () => {
  assert.equal(looksLikeNaturalLanguageQuery('Cheapest cotton tees'), true);
  assert.equal(looksLikeNaturalLanguageQuery('Top rated hoodies'), true);

  const trackShortcuts = findSiteCommandShortcuts('track my order');
  assert.ok(trackShortcuts.some((s) => s.href === '/account/orders'));

  const sizeShortcuts = findSiteCommandShortcuts('size guide');
  assert.ok(sizeShortcuts.some((s) => s.href === '/size-guide'));

  assert.equal(findSiteCommandShortcuts('a').length, 0);
});
