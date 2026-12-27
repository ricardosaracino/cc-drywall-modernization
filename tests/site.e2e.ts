import { expect, test } from '@playwright/test';
import data from '../src/content.json' with { type: 'json' };
import generated from '../src/generated.json' with { type: 'json' };

test('homepage controls, local assets and opt-in reviews', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (event) => {
    if (event.type() === 'error') {
      errors.push(event.text());
    }
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('https://widgets.sociablekit.com/**', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<p>Reviews</p>' }),
  );
  await page.goto('/');
  const hero = page.locator('.hero-shot');
  await expect(hero).toHaveAttribute('src', '/images/finishing.webp');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(hero).toHaveAttribute('src', '/site/221951_307334.webp');
  await page.getByRole('button', { name: 'Previous photo' }).click();
  await expect(hero).toHaveAttribute('src', '/images/finishing.webp');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByText('Show reviews').click();
  await expect(page.frameLocator('iframe').getByText('Reviews')).toBeVisible();
  expect(errors).toEqual([]);
});
test('gallery supports keyboard navigation, wraparound and focus restoration', async ({ page }) => {
  await page.goto('/projects/kawartha-dairy');
  const links = page.locator('.gallery a');
  const album = generated.projects.find((p) => p.slug === 'kawartha-dairy')!;
  await expect(links).toHaveCount(album.files.length);
  const base = '/gallery/' + album.slug + '/';
  // Before hydration this is deliberately a normal link to the full image.
  await expect(links.first()).not.toHaveAttribute('jsaction', /click/);
  await links.first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('dialog img')).toHaveAttribute('src', base + album.files.at(-1));
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('dialog img')).toHaveAttribute('src', base + album.files[0]);
  await page.keyboard.press('Escape');
  await expect(links.first()).toBeFocused();
});
test('mobile navigation and service selection', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'Services', exact: true }).first().click();
  await page.getByText('Taping & Finishing', { exact: true }).click();
  await page.getByText('Get a Free Quote', { exact: false }).first().click();
  if (generated.siteKey) {
    await expect(page.getByRole('checkbox', { name: 'Taping & Finishing' })).toBeChecked();
  } else {
    await expect(page.getByRole('link', { name: /Request a quote by email/ })).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
test('all production routes, original redirect and proper missing page', async ({ request }) => {
  for (const p of [
    ...data.pages,
    ...data.services,
    ...data.projects.map((p) => ({ slug: 'projects/' + p.slug })),
  ]) {
    const response = await request.get('/' + p.slug, { maxRedirects: 0 });
    expect(response.status(), p.slug).toBe(200);
    expect(await response.text()).toContain(
      'rel="canonical" href="' + data.origin + '/' + p.slug + '"',
    );
  }
  expect((await request.get('/new-home', { maxRedirects: 0 })).status()).toBe(301);
  expect((await request.get('/missing-project')).status()).toBe(404);
  expect((await request.post('/api/inquiry')).status()).toBe(403);
  expect((await request.get('/api/files/bad')).status()).toBe(404);
});

test('quote delivery uses a local fallback or handles failure and retry', async ({ page }) => {
  let requests = 0;
  await page.route('https://challenges.cloudflare.com/**', (r) =>
    r.fulfill({
      contentType: 'text/javascript',
      body: `window.turnstile={render:element=>{element.innerHTML='<input type="hidden" name="cf-turnstile-response" value="test">';return 'test';},reset:()=>{},remove:()=>{}}`,
    }),
  );
  await page.route('**/api/inquiry', (r) => {
    requests++;
    return r.fulfill({ status: requests === 1 ? 502 : 202, json: { accepted: requests > 1 } });
  });
  await page.goto('/project-contactform');
  const submit = page.getByRole('button', { name: /Request a free quote/ });
  if (!generated.siteKey) {
    await expect(page.locator('form')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Request a quote by email/ })).toHaveAttribute(
      'href',
      'mailto:joe@ccdrywallottawa.com?subject=Quote%20request',
    );
    await page.goto('/worker-splashpage');
    await expect(page.getByRole('link', { name: /Email a trade inquiry/ })).toHaveAttribute(
      'href',
      'mailto:joe@ccdrywallottawa.com?subject=Trade%20inquiry',
    );
    expect(requests).toBe(0);
    return;
  }
  await expect(page.locator('input[type=file]')).toHaveCount(generated.attachments ? 1 : 0);
  await page.locator('input[name=name]').fill('Test visitor');
  await page.locator('input[name=email]').fill('test@example.test');
  await page.locator('input[name=phone]').fill('6135550123');
  await page.locator('select').selectOption('Residential');
  await page.locator('[name=location]').fill('Ottawa');
  await page.locator('[name=timeline]').fill('March');
  await page.locator('[name=services]').first().check();
  await page.locator('textarea').fill('Kitchen drywall');
  await page.locator('[name=consent]').check();
  await submit.click();
  await expect(page.locator('[role=alert]')).toContainText('couldn’t confirm delivery');
  await expect(page.locator('textarea')).toHaveValue('Kitchen drywall');
  await submit.click();
  await expect(page.getByRole('status')).toContainText('We received your quote request');
  expect(requests).toBe(2);
});
