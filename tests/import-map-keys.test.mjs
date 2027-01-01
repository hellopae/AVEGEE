import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

// SF1 renamed the import-map entry that eleven files use: each of them would have loaded a second copy of asset-preload.js with its own state.
test('every import of asset-preload.js, versioned or not, loads the same file', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const {imports} = JSON.parse(html.match(/<script type="importmap">\s*([\s\S]+?)<\/script>/)[1]);
  const src = new URL('../src/', import.meta.url), one = imports['./src/asset-preload.js'];
  let users = 0;
  for (const file of readdirSync(src).filter(f => f.endsWith('.js')))
    for (const [, name] of readFileSync(new URL(file, src), 'utf8').matchAll(/from\s*'\.\/(asset-preload\.js[^']*)'/g)) {
      users++;
      assert.equal(imports['./src/' + name], one, `${file}: ${name}`);
    }
  assert.ok(users > 10);
});
