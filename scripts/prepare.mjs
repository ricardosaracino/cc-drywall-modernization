import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import content from '../src/content.json' with { type: 'json' };
import { prepareMedia } from './media.mjs';

const { services, pages, origin } = content;
const projects = await prepareMedia(content);
const urls = new Map([...pages, ...services].map(({ slug }) => [slug, []]));
mkdirSync('public/fonts', { recursive: true });
for (const [source, target] of [
  ['@fontsource/anton/files/anton-latin-400-normal', 'anton'],
  ['@fontsource-variable/inter/files/inter-latin-wght-normal', 'inter'],
]) {
  copyFileSync('node_modules/' + source + '.woff2', 'public/fonts/' + target + '.woff2');
  copyFileSync(
    'node_modules/' + source.split('/files/')[0] + '/LICENSE',
    'public/fonts/' + target + '-license.txt',
  );
}
for (const project of projects) {
  urls.set(
    'projects/' + project.slug,
    project.files.map((name) => '/gallery/' + project.slug + '/' + name),
  );
}
const xml = [...urls].map(
  ([slug, photos]) =>
    '<url><loc>' +
    origin +
    '/' +
    slug +
    '</loc>' +
    photos
      .map((p) => '<image:image><image:loc>' + origin + p + '</image:loc></image:image>')
      .join('') +
    '</url>',
);
writeFileSync(
  'public/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    xml.join('\n') +
    '\n</urlset>\n',
);
writeFileSync(
  'public/robots.txt',
  'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ' + origin + '/sitemap.xml\n',
);
const privacy = readFileSync('PRIVACY.md', 'utf8')
  .trim()
  .split('\n## ')
  .slice(1)
  .map((s) => {
    const [title, ...body] = s.trim().split('\n');
    return { title, body: body.join(' ').trim() };
  });
writeFileSync(
  'src/generated.json',
  JSON.stringify({
    projects,
    privacy,
    siteKey: process.env.TURNSTILE_SITE_KEY || '',
    attachments: process.env.ENABLE_ATTACHMENTS === 'true',
  }),
);
console.log(
  urls.size +
    ' pages, ' +
    projects.reduce((n, p) => n + p.count, 0) +
    ' gallery images and thumbnails ready.',
);
