import { expect, test } from '@playwright/test';
import data from '../src/content.json' with { type: 'json' };
import generated from '../src/generated.json' with { type: 'json' };

test('homepage controls, all services, quick answers and automatic reviews', async ({ page }) => {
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
  await expect(hero).toHaveAttribute('src', '/site/818970_264843.webp');
  await page.getByRole('button', { name: 'Previous photo' }).click();
  await expect(hero).toHaveAttribute('src', '/images/finishing.webp');
  const menu = page.getByRole('navigation', { name: 'Main' });
  await expect(menu.getByRole('link')).toHaveText([
    'Home',
    'Our Work',
    'Questions',
    'Tips',
    'Reviews',
    'About',
  ]);
  const sections = page.locator('app-home > section[id]');
  expect(await sections.evaluateAll((items) => items.map((item) => item.id))).toEqual([
    'services',
    'work',
    'faq',
    'tips',
    'reviews',
    'about',
  ]);
  await expect(page.locator('#services .tile')).toHaveText(data.services.map((s) => s.name));
  await expect(page.locator('#services .section-head a')).toHaveCount(0);
  await menu.getByRole('link', { name: 'Questions' }).click();
  await expect(page.locator('#faq h2')).toBeInViewport();
  const questions = page.locator('#faq details');
  await expect(questions).toHaveCount(data.faq.length);
  await questions.first().locator('summary').press('Enter');
  await expect(questions.first().locator('p')).toHaveText(data.faq[0].answer);
  await menu.getByRole('link', { name: 'Tips' }).click();
  await expect(page.getByRole('heading', { name: 'Homeowner tips' })).toBeInViewport();
  await expect(page.locator('#tips h3')).toHaveText(data.tips.map((tip) => tip.title));
  await expect(page.locator('#tips li p')).toHaveText(data.tips.map((tip) => tip.answer));
  await menu.getByRole('link', { name: 'Reviews' }).click();
  await expect(page.locator('#reviews h2')).toBeInViewport();
  await expect(page.frameLocator('iframe').getByText('Reviews')).toBeVisible();
  expect(errors).toEqual([]);
});

test('header social links stay visible beside the phone on desktop and mobile', async ({
  page,
}) => {
  await page.goto('/');
  const header = page.getByRole('banner');
  await expect(header.locator('a[href="/project-contactform"]')).toHaveCount(0);
  await expect(
    page.locator('.hero').getByRole('link', { name: 'Get a Free Quote' }),
  ).toHaveAttribute('href', '/project-contactform');
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const phone = header.getByRole('link', { name: 'Call 613-790-1591' });
    await expect(phone).toBeInViewport();
    await phone.focus();
    for (const name of ['Instagram', 'Facebook', 'TikTok']) {
      const link = header.getByRole('link', { name: 'C&C Drywall on ' + name });
      const footerLink = page.getByRole('contentinfo').getByRole('link', { name });
      await expect(link).toHaveAttribute('href', (await footerLink.getAttribute('href'))!);
      await expect(link.locator('svg')).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
    }
  }
});

test('footer opens the full homepage About section with contact options', async ({ page }) => {
  await page.route('https://widgets.sociablekit.com/**', (r) => r.fulfill({ body: 'Reviews' }));
  await page.goto('/about-us');
  const heading = await page.locator('h1').innerText();
  const intro = await page.locator('.intro .lead').innerText();
  const titles = await page.locator('.prose h2').allInnerTexts();
  const paragraphs = await page.locator('.prose p').allInnerTexts();
  await page.getByRole('contentinfo').getByRole('link', { name: 'About us' }).click();
  await expect(page).toHaveURL('/#about');
  const about = page.locator('#about');
  await expect(about.locator('h2')).toBeInViewport();
  await expect(about.locator('h2')).toHaveText(heading);
  await expect(about.locator('.lead')).toHaveText(intro);
  await expect(about.locator('.prose h3')).toHaveText(titles);
  await expect(about.locator('.prose p')).toHaveText(paragraphs);
  await expect(about.getByRole('link', { name: 'Explore our work' })).toHaveAttribute(
    'href',
    '/projects',
  );
  const contact = about.getByRole('heading', { name: 'Contact us', level: 3 });
  await expect(contact).toBeVisible();
  const subheading = about.locator('.prose h3').last();
  await expect(contact).toHaveCSS(
    'font-size',
    await subheading.evaluate((h) => getComputedStyle(h).fontSize),
  );
  await expect(about.getByRole('link', { name: '613-790-1591' })).toHaveAttribute(
    'href',
    'tel:+16137901591',
  );
  await expect(about.getByRole('link', { name: 'joe@ccdrywallottawa.com' })).toHaveAttribute(
    'href',
    'mailto:joe@ccdrywallottawa.com',
  );
  await about.getByRole('link', { name: 'Get a Free Quote' }).click();
  await expect(page).toHaveURL('/project-contactform');
});

for (const scale of [1, 2]) {
  test(`commercial cards use the right cover at ${scale}x`, async ({ browser }) => {
    const page = await browser.newPage({ deviceScaleFactor: scale });
    try {
      await page.goto('/commercial');
      const project = generated.projects.find((p) => p.slug === 'kawartha-dairy')!;
      const card = page.locator('a[href="/projects/kawartha-dairy"] img');
      await card.scrollIntoViewIfNeeded();
      const url = await card.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return new URL(img.currentSrc).pathname;
      });
      const folder = scale === 1 ? 'covers/' : '';
      expect(url).toBe('/gallery/kawartha-dairy/' + folder + project.files[project.cover - 1]);
    } finally {
      await page.close();
    }
  });
}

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
  await page.route('https://widgets.sociablekit.com/**', (r) => r.fulfill({ body: 'Reviews' }));
  for (const [label, target] of [
    ['Questions', 'faq'],
    ['Tips', 'tips'],
    ['Reviews', 'reviews'],
    ['About', 'about'],
  ]) {
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    await page.locator('nav').getByRole('link', { name: label }).click();
    await expect(page.locator('nav')).toBeHidden();
    await expect(page.locator('#' + target + ' h2')).toBeInViewport();
  }
  await page.getByText('Taping & Finishing', { exact: true }).click();
  await page.getByText('Get a Free Quote', { exact: false }).first().click();
  await expect(page.getByRole('checkbox', { name: 'Taping & Finishing' })).toBeChecked();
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
  const submit = page.locator('form button[type=submit]');
  await expect(page.locator('input[type=file]')).toHaveCount(
    generated.attachments && generated.siteKey ? 1 : 0,
  );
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
  if (!generated.siteKey) {
    const message = page.getByRole('textbox', { name: 'Email message' });
    await expect(message).toHaveValue(/Kitchen drywall/);
    await expect(message).toHaveValue(/Project location: Ottawa/);
    await expect(message).toHaveValue(/Email: test@example.test/);
    await expect(page.getByRole('link', { name: 'Open email app' })).toHaveAttribute(
      'href',
      'mailto:joe@ccdrywallottawa.com?subject=Quote%20request',
    );
    await page.locator('textarea[name=message]').fill('Updated details');
    await expect(message).toHaveCount(0);
    await submit.click();
    await expect(message).toHaveValue(/Updated details/);
    await page.goto('/worker-splashpage');
    await expect(page.locator('input[name=experience]')).toBeVisible();
    await expect(page.locator('input[name=location]')).toHaveCount(0);
    expect(requests).toBe(0);
    return;
  }
  await expect(page.locator('[role=alert]')).toContainText('couldn’t confirm delivery');
  await expect(page.locator('textarea')).toHaveValue('Kitchen drywall');
  await submit.click();
  await expect(page.getByRole('status')).toContainText('We received your quote request');
  expect(requests).toBe(2);
});
