import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from './projects.mjs';

test('the Madison County project is listed with its label and description', () => {
  assert.deepEqual(PROJECTS[0], {
    label: 'Madison County, VA Real Estate',
    description: 'Land, homes, growth and history in Madison County, Virginia.',
    href: 'https://madisoncova.logcabinscout.com/',
  });
});
test('project links stay on logcabinscout.com subdomains over https', () => {
  for (const project of PROJECTS) assert.match(project.href, /^https:\/\/[a-z0-9-]+\.logcabinscout\.com\/$/, project.label);
});
