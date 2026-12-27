import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolveConfig } from 'prettier';

const files = ['src', 'functions', 'tests', '.'].flatMap((dir) =>
  readdirSync(dir, { recursive: dir !== '.' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => dir + '/' + f),
);
for (const file of files) {
  const source = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file));
  const rules = await resolveConfig(file, { editorconfig: true });
  assert.equal(rules.tabWidth, 2);
  assert.equal(rules.endOfLine, 'lf');
  assert(!/[\r\t]| +$/m.test(source) && source.endsWith('\n'), file);
  assert(
    source.split('\n').every((line) => line.match(/^ */)[0].length % 2 === 0),
    file,
  );
}
console.log('EditorConfig verified for ' + files.length + ' TypeScript files.');
