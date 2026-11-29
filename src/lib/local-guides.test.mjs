import test from 'node:test';
import assert from 'node:assert/strict';
import { localGuideFor, MADISON_GUIDE } from './local-guides.mjs';

test('listings in Madison County and its neighbours link to the Madison County guide', () => {
  for (const loc of ['Madison, Virginia', 'Luray, Virginia', 'Sperryville, VA', 'Culpeper, Virginia', 'Stanardsville, Virginia']) assert.equal(localGuideFor(loc), MADISON_GUIDE, loc);
});
test('other places get no guide link', () => {
  for (const loc of ['Mineral, Virginia', 'Madison, Wisconsin', 'Washington, Pennsylvania', '', null]) assert.equal(localGuideFor(loc), null, String(loc));
});
test('guide links use the subdomain, never github.io', () => {
  assert.match(MADISON_GUIDE.href, /^https:\/\/madisoncova\.logcabinscout\.com\/$/);
});
