import { afterEach, expect, it, vi } from 'vitest';
import { onRequestGet } from '../functions/api/files/[key]';
import { onRequestPost } from '../functions/api/inquiry';
import { trades } from '../src/inquiry';

const root = 'https://example.test';
const api = vi.fn();
const uploads = { put: vi.fn(), delete: vi.fn().mockResolvedValue(null), get: vi.fn() };
const env = {
  QUOTE_FROM: 'form@example.test',
  QUOTE_TO: 'team@example.test',
  TURNSTILE_SECRET: 'test',
  MAILTRAP_TOKEN: 'test',
  UPLOADS: uploads,
};
const check = () =>
  api.mockResolvedValueOnce(
    Response.json({ success: true, action: 'inquiry', hostname: 'example.test' }),
  );
const receipt = () => api.mockResolvedValueOnce(Response.json({ success: true }));
function send(options: Record<string, string> = {}, attachment?: File, origin = root) {
  vi.stubGlobal('fetch', api);
  const form = new FormData();
  const fields = {
    kind: 'quote',
    category: 'Commercial',
    services: trades[0],
    name: 'Sample',
    email: 'client@example.test',
    phone: '613-555-0123',
    location: 'Ottawa',
    timeline: 'May',
    message: 'Drywall',
    consent: 'yes',
    'cf-turnstile-response': 'test',
    ...options,
  };
  for (const [key, value] of Object.entries(fields)) {
    form.set(key, value);
  }
  if (attachment) {
    form.set('attachment', attachment);
  }
  const request = new Request(root + '/api/inquiry', {
    method: 'POST',
    body: form,
    headers: { origin, 'content-length': '1800' },
  });
  return onRequestPost({ request, env } as unknown as Parameters<typeof onRequestPost>[0]);
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it('sends to a configured inbox with customer Reply-To', async () => {
  check();
  receipt();
  expect((await send()).status).toBe(202);
  expect(JSON.parse(api.mock.calls[1][1].body)).toMatchObject({
    to: [{ email: env.QUOTE_TO }],
    reply_to: { email: 'client@example.test' },
  });
});
it('handles trade inquiries using the same endpoint', async () => {
  check();
  receipt();
  expect(
    (
      await send({
        kind: 'worker',
        crew: 'Solo',
        pay: 'Hourly',
        experience: '5 years',
        category: 'Both',
        location: '',
        timeline: '',
      })
    ).status,
  ).toBe(202);
});
it('rejects missing consent, invalid fields, unknown services and external submissions', async () => {
  for (const invalid of [
    { consent: '' },
    { email: 'bad' },
    { location: '' },
    { services: 'other' },
    { message: '' },
  ]) {
    expect((await send(invalid)).status).toBe(400);
  }
  expect((await send({}, undefined, 'https://other.test')).status).toBe(403);
  expect(api).not.toHaveBeenCalled();
});
it('checks the Turnstile hostname', async () => {
  api.mockResolvedValueOnce(
    Response.json({ success: true, action: 'inquiry', hostname: 'untrusted.test' }),
  );
  expect((await send()).status).toBe(403);
  expect(api).toHaveBeenCalledTimes(1);
});
it('does not store a disguised attachment', async () => {
  check();
  expect((await send({}, new File(['hi'], 'file.pdf', { type: 'application/pdf' }))).status).toBe(
    400,
  );
  expect(uploads.put).not.toHaveBeenCalled();
});
it('removes an orphaned upload on delivery failure', async () => {
  check();
  api.mockResolvedValueOnce(new Response('down', { status: 503 }));
  expect(
    (await send({}, new File(['%PDF-1.7'], 'file.pdf', { type: 'application/pdf' }))).status,
  ).toBe(502);
  expect(uploads.delete).toHaveBeenCalledWith(uploads.put.mock.calls[0][0]);
});
it('serves private attachments only before expiry', async () => {
  const key = crypto.randomUUID() + '.pdf';
  const get = () =>
    onRequestGet({ env, params: { key } } as unknown as Parameters<typeof onRequestGet>[0]);
  uploads.get
    .mockResolvedValueOnce({ uploaded: new Date(0), body: 'old' })
    .mockResolvedValueOnce({ uploaded: new Date(), body: 'recent' });
  expect((await get()).status).toBe(404);
  const result = await get();
  expect(result.status).toBe(200);
  expect(result.headers.get('Cache-Control')).toContain('no-store');
  expect(result.headers.get('Content-Disposition')).toContain('attachment');
});
it('links an accepted PDF through private storage without putting personal details in the URL', async () => {
  check();
  receipt();
  const result = await send(
    {},
    new File(['%PDF-1.7'], 'client-name.pdf', { type: 'application/pdf' }),
  );
  expect(result.status).toBe(202);
  const key = uploads.put.mock.calls[0][0];
  expect(key).toMatch(/^[a-f0-9-]{36}\.pdf$/);
  const mail = JSON.parse(api.mock.calls[1][1].body);
  expect(mail.text).toContain(root + '/api/files/' + key);
  expect(mail.text).not.toContain('client-name');
});
