import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import sharp from 'sharp';
import data from '../src/content.json' with { type: 'json' };
import { albumFiles, renderPhoto } from './media.mjs';

test('all original sitemap routes resolve directly or permanently redirect', () => {
  const old = JSON.parse(readFileSync('media/legacy-paths.json', 'utf8'));
  const routes = new Set([...data.pages, ...data.services].map((p) => '/' + p.slug));
  const redirects = readFileSync('public/_redirects', 'utf8').split('\n');
  for (const path of old) {
    assert(routes.has(path) || redirects.includes(path + ' / 301'), path);
  }
});
test('every service has a related portfolio entry', () => {
  for (const service of data.services) {
    assert(data.projects.some((p) => p.slug === service.project));
  }
});
test('project folders and cover filenames are stable and unique within their scope', () => {
  assert.equal(new Set(data.projects.map((p) => p.slug)).size, data.projects.length);
  for (const p of data.projects) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert.match(p.cover, /^[a-z0-9_-]+\.webp$/);
    assert(!('count' in p), 'The media folder supplies the count');
  }
});

function temporaryAlbum(t) {
  const folder = mkdtempSync(join(tmpdir(), 'cc-gallery-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

test('adding and removing uploads keeps existing URLs and sorts numbers naturally', (t) => {
  const folder = temporaryAlbum(t);
  const names = () => albumFiles(folder).map(([name]) => name);
  for (const name of ['010.webp', '002.webp', 'Café Wall.JPG']) {
    writeFileSync(join(folder, name), '');
  }
  assert.deepEqual(names(), ['002.webp', '010.webp', 'cafe-wall.webp']);
  writeFileSync(join(folder, '3.png'), '');
  rmSync(join(folder, '002.webp'));
  assert.deepEqual(names(), ['3.webp', '010.webp', 'cafe-wall.webp']);
});

test('empty albums, duplicate output paths and uploads with unsupported types fail the build', (t) => {
  const folder = temporaryAlbum(t);
  assert.throws(() => albumFiles(folder), /No gallery images/);
  writeFileSync(join(folder, 'Photo.png'), '');
  writeFileSync(join(folder, 'photo.jpeg'), '');
  assert.throws(() => albumFiles(folder), /same URL/);
  rmSync(join(folder, 'photo.jpeg'));
  writeFileSync(join(folder, 'plan.pdf'), '');
  assert.throws(() => albumFiles(folder), /JPEG, PNG or WebP/);
});

test('new uploads become clean WebP files with thumbnails and no location metadata', async (t) => {
  const folder = temporaryAlbum(t);
  const src = join(folder, 'Wall.JPG');
  const dest = join(folder, 'wall.webp');
  const thumb = join(folder, 'preview.webp');
  await sharp({ create: { width: 1900, height: 950, channels: 3, background: 'white' } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toFile(src);
  await renderPhoto(src, dest, thumb);
  const full = await sharp(dest).metadata();
  const small = await sharp(thumb).metadata();
  assert.deepEqual([full.format, full.width, full.height], ['webp', 800, 1600]);
  assert.deepEqual([small.format, small.width, small.height], ['webp', 210, 420]);
  assert(!full.exif && !small.exif);
});
