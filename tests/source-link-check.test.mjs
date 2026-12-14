import test from 'node:test';
import assert from 'node:assert/strict';
import { sourceLinkProblems } from '../scripts/verify-source-links.mjs';
import { directSupplierSources } from '../server/direct-supplier-sources.js';

test('publication gate checks sale consistency independently of supplier links and dates', () => {
  const row = { orderable: true, availableForCart: true, pickupAvailable: false,
    availability: 'source_on_demand', sourcingAvailability: 'unavailable', sourceLinkVerified: false };
  assert.match(sourceLinkProblems(row).join(' '), /источник unavailable/u);
  const open = { ...row, sourcingAvailability: 'source_on_demand', saleStatus:'available', deliveryAvailable:true, priceCents:100 };
  assert.deepEqual(sourceLinkProblems(open, directSupplierSources['rc-labrador-puppy-3kg']), []);
  for (const change of [{availableForCart:false},{priceCents:null},{pickupAvailable:true},{saleStatus:'unavailable'}])
    assert.ok(sourceLinkProblems({...open,...change}).length);
});
