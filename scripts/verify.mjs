import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import content from '../src/content.json' with { type: 'json' };

const { projects } = JSON.parse(readFileSync('src/generated.json', 'utf8'));
const root = 'dist/cc/browser';
const urls = [
  ...content.pages,
  ...content.services,
  ...projects.map((p) => ({ slug: 'projects/' + p.slug })),
].map((p) => '/' + p.slug);
const titles = new Set();
const hashes = new Set();
const sitemap = readFileSync(root + '/sitemap.xml', 'utf8');
for (const url of urls) {
  const path = root + url;
  const file = path + (url === '/' ? 'index.html' : '/index.html');
  const html = readFileSync(file, 'utf8');
  // Only Angular's two event-replay scripts need inline execution.
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!body || attrs.includes('json')) {
      continue;
    }
    assert(
      attrs.includes('ng-event-dispatch-contract') ||
        body.startsWith('window.__jsaction_bootstrap('),
      'Unexpected inline script at ' + url,
    );
    hashes.add("'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
  }
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert(title && !titles.has(title), 'Missing or duplicate title ' + url);
  titles.add(title);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, url + ' needs one H1');
  assert(
    html.includes('name="description"') &&
      html.includes('application/ld+json') &&
      html.includes('property="og:image"'),
    'SEO tags ' + url,
  );
  assert(
    html.includes('rel="canonical" href="' + content.origin + url + '"'),
    'Canonical URL ' + url,
  );
  assert(sitemap.includes('<loc>' + content.origin + url + '</loc>'), 'Sitemap ' + url);
  for (const [, ref] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const clean = ref.split(/[?#]/)[0];
    assert(urls.includes(clean) || existsSync(root + clean), 'Missing ' + ref + ' in ' + url);
  }
  // Pages serves foo.html at /foo and foo/index.html at /foo/.
  if (url !== '/') {
    renameSync(file, path + '.html');
  }
}
for (const p of projects) {
  assert.equal(p.files.length, p.count);
  assert(p.cover >= 1 && p.cover <= p.count);
  for (const name of p.files) {
    const file = '/gallery/' + p.slug + '/' + name;
    assert(
      sitemap.includes('<image:loc>' + content.origin + file + '</image:loc>') &&
        existsSync(root + file) &&
        existsSync(root + file.replace(/\/([^/]+)$/, '/thumbs/$1')),
      file,
    );
  }
}
rmSync(root + '/index.csr.html', { force: true });
console.log(
  'Verified ' +
    urls.length +
    ' prerendered pages, internal links, canonicals, image sitemap and thumbnails.',
);

const headers = readFileSync('public/_headers', 'utf8').replace(
  "script-src 'self'",
  "script-src 'self' " + [...hashes].join(' '),
);
assert(
  headers.split('\n').every((line) => line.length < 2000),
  'Pages header too long',
);
writeFileSync(root + '/_headers', headers);
