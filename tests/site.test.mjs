import {test} from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../src/data/render.mjs';
import {nav} from '../src/data/site.mjs';
import {escapeHtml} from '../src/data/portfolio-view.mjs';
for (const [page] of nav) test(`renders ${page}`,()=>{
  const html=render(page);
  assert.match(html,/<main\b/);
  assert.match(html,/<h1\b/);
  assert.match(html,/aria-current="page"/);
  assert.doesNotMatch(html,/undefined|NaN%/);
});
test('escapes portfolio text',()=>assert.equal(escapeHtml('<script>'), '&lt;script&gt;'));
