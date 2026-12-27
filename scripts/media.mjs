import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, extname, join, resolve, sep } from 'node:path';
import sharp from 'sharp';
import defaults from '../media/source.json' with { type: 'json' };

function directory(path) {
  assert(lstatSync(path).isDirectory(), 'Expected a media folder at ' + path);
  return path;
}

function getSource(work) {
  const source = process.env.MEDIA_SOURCE || defaults.source;
  if (!source.startsWith('https://')) {
    const folder = resolve(source);
    const output = resolve('generated-media');
    assert(
      folder !== output && !folder.startsWith(output + sep),
      'Use a separate media source folder.',
    );
    return directory(folder);
  }
  const branch = process.env.MEDIA_BRANCH || defaults.branch;
  const remote = new URL(source);
  assert(
    !remote.username && !remote.password && !remote.search && !remote.hash,
    'Use a public Git URL without credentials.',
  );
  const folder = join(work, 'source');
  const git = (args) =>
    execFileSync('git', args, {
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      encoding: 'utf8',
      timeout: 180000,
    }).trim();
  git([
    'clone',
    '--quiet',
    '--depth=1',
    '--single-branch',
    '--no-tags',
    '--branch',
    branch,
    '--',
    source,
    folder,
  ]);
  console.log('Media revision ' + git(['-C', folder, 'rev-parse', 'HEAD']));
  return folder;
}

function outputName(file) {
  const stem = basename(file, extname(file));
  const name = stem
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (
    (name || 'photo-' + createHash('sha256').update(stem).digest('hex').slice(0, 16)) + '.webp'
  );
}

export function albumFiles(folder) {
  const entries = new Map();
  const order = new Intl.Collator('en', { numeric: true });
  for (const file of readdirSync(directory(folder), { withFileTypes: true })) {
    if (file.name.startsWith('.') || /^(Thumbs\.db|desktop\.ini)$/i.test(file.name)) {
      continue;
    }
    const path = join(folder, file.name);
    assert(
      file.isFile() && /\.(jpe?g|png|webp)$/i.test(file.name),
      'Expected a JPEG, PNG or WebP photo at ' + path,
    );
    const name = outputName(file.name);
    assert(
      !entries.has(name),
      'Two images produce the same URL. Rename one of ' + entries.get(name) + ' and ' + path,
    );
    entries.set(name, path);
  }
  assert(entries.size > 0, 'No gallery images in ' + folder);
  return [...entries].sort(([a], [b]) => order.compare(a, b) || a.localeCompare(b, 'en'));
}

export async function renderPhoto(src, dest, thumb, cover) {
  const bytes = readFileSync(src);
  const image = sharp(bytes);
  const metadata = await image.metadata();
  assert(
    ['jpeg', 'png', 'webp'].includes(metadata.format) && (metadata.pages ?? 1) === 1,
    'Invalid still image ' + src,
  );
  const ready =
    metadata.format === 'webp' &&
    Math.max(metadata.width, metadata.height) <= 1600 &&
    !metadata.exif &&
    !metadata.xmp &&
    !metadata.iptc &&
    !metadata.icc;
  const full = ready
    ? bytes
    : await image
        .rotate()
        .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
  writeFileSync(dest, full);
  // Match each grid's crop so wide and portrait photos keep enough detail after cropping.
  const preview = (path, width, height) =>
    sharp(bytes)
      .rotate()
      .resize({ width, height, fit: 'cover', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path);
  await preview(thumb, 800, 600);
  if (cover) {
    await preview(cover, 760, 460);
  }
}

export async function prepareMedia({ projects, services }) {
  const work = mkdtempSync('.media-work-');
  try {
    const source = getSource(work);
    const output = join(work, 'output');
    const gallery = directory(join(source, 'gallery'));
    const siteImages = new Set([
      ...services.map((s) => s.image),
      '166177_612447',
      '818970_264843',
      '725070_314039',
    ]);
    for (const [from, to, names] of [
      ['images', 'images', ['cc-drywall.png', 'finishing.webp']],
      ['website', 'site', [...siteImages].map((id) => id + '.webp')],
    ]) {
      const folder = directory(join(source, from));
      mkdirSync(join(output, to), { recursive: true });
      for (const name of names) {
        const original = join(folder, name);
        assert(lstatSync(original).isFile(), 'Missing image ' + original);
        copyFileSync(original, join(output, to, name));
      }
    }
    const albums = [];
    for (const project of projects) {
      assert(/^[a-z0-9-]+$/.test(project.slug), 'Invalid project slug');
      const folder = join(output, 'gallery', project.slug);
      const photos = albumFiles(join(gallery, project.slug));
      const files = photos.map(([name]) => name);
      const cover = files.indexOf(project.cover);
      if (cover === -1) {
        console.warn(
          'Using the first image for ' +
            project.slug +
            ' because ' +
            project.cover +
            ' is missing.',
        );
      }
      const coverIndex = Math.max(0, cover);
      mkdirSync(join(folder, 'thumbs'), { recursive: true });
      mkdirSync(join(folder, 'covers'), { recursive: true });
      for (let i = 0; i < photos.length; i += 6) {
        await Promise.all(
          photos
            .slice(i, i + 6)
            .map(([name, src]) =>
              renderPhoto(
                src,
                join(folder, name),
                join(folder, 'thumbs', name),
                name === files[coverIndex] ? join(folder, 'covers', name) : undefined,
              ),
            ),
        );
      }
      albums.push({ ...project, files, count: files.length, cover: coverIndex + 1 });
    }
    // Only replace generated content after every image has passed validation.
    if (existsSync('generated-media')) {
      renameSync('generated-media', join(work, 'previous'));
    }
    renameSync(output, 'generated-media');
    return albums;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
