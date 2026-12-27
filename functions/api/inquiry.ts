import {
  categories,
  fieldLabels,
  InquiryField,
  maxFileSize,
  trades,
  validFile,
} from '../../src/inquiry';

interface Env {
  TURNSTILE_SECRET: string;
  MAILTRAP_TOKEN: string;
  QUOTE_FROM: string;
  QUOTE_TO: string;
  UPLOADS: R2Bucket;
}
const response = (status: number) =>
  Response.json({ accepted: status === 202 }, { status, headers: { 'Cache-Control': 'no-store' } });
type Payload = { email: string; text: string; worker: boolean; token: string; file?: File };
export function parse(form: FormData): Payload | null {
  const value = (key: string) => {
    const raw = form.get(key);
    return typeof raw === 'string' ? raw.trim() : '';
  };
  const kind = value('kind');
  const worker = kind === 'worker';
  const email = value('email');
  const category = value('category');
  const token = value('cf-turnstile-response');
  const services = form.getAll('services');
  if (
    !['worker', 'quote'].includes(kind) ||
    !token ||
    token.length > 2048 ||
    value('consent') !== 'yes' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^\+?[0-9 ().#-]{7,31}$/.test(value('phone')) ||
    (!categories.includes(category) && !(worker && category === 'Both')) ||
    !services.length ||
    services.length > trades.length ||
    services.some((v) => typeof v !== 'string' || !trades.includes(v))
  ) {
    return null;
  }
  const fields: InquiryField[] = [
    'name',
    'company',
    'email',
    'phone',
    'category',
    ...((worker ? ['experience', 'crew', 'pay'] : ['location', 'timeline']) as InquiryField[]),
    'message',
  ];
  const lines = ['Services: ' + services.join(', ')];
  for (const field of fields) {
    const s = value(field);
    const max =
      field === 'message'
        ? 4000
        : field === 'email'
          ? 254
          : field === 'location' || field === 'timeline'
            ? 250
            : 120;
    if (
      (field !== 'company' && !s) ||
      s.length > max ||
      (field !== 'message' && /[\r\n]/.test(s))
    ) {
      return null;
    }
    if (s) {
      lines.push(fieldLabels[field] + ': ' + s);
    }
  }
  const raw = form.get('attachment');
  if (form.getAll('attachment').length > 1 || typeof raw === 'string') {
    return null;
  }
  const file = raw?.name ? raw : undefined;
  if (file && !validFile(file)) {
    return null;
  }
  return { email, text: lines.join('\n'), worker, token, file };
}
async function extension(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const prefix = (...arr: number[]) => arr.every((n, i) => bytes[i] === n);
  if (file.type === 'image/jpeg' && prefix(255, 216, 255)) {
    return 'jpg';
  }
  if (file.type === 'image/png' && prefix(137, 80, 78, 71, 13, 10, 26, 10)) {
    return 'png';
  }
  if (file.type === 'application/pdf' && prefix(37, 80, 68, 70, 45)) {
    return 'pdf';
  }
  if (
    file.type === 'image/webp' &&
    prefix(82, 73, 70, 70) &&
    String.fromCharCode(...bytes.slice(8)) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  if (request.headers.get('origin') !== url.origin) {
    return response(403);
  }
  if (!env.TURNSTILE_SECRET || !env.MAILTRAP_TOKEN || !env.QUOTE_TO || !env.QUOTE_FROM) {
    return response(503);
  }
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) {
    return response(400);
  }
  const size = Number(request.headers.get('content-length'));
  if (!size || size > maxFileSize + 65536) {
    return response(413);
  }
  const form = await request.formData().catch(() => null);
  if (!form) {
    return response(400);
  }
  const data = parse(form);
  if (!data) {
    return response(400);
  }
  let key = '';
  try {
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: data.token }),
      signal: AbortSignal.timeout(10000),
    });
    if (!check.ok) {
      return response(503);
    }
    const verification = await check.json<{ success: boolean; hostname: string; action: string }>();
    if (
      !verification.success ||
      verification.action !== 'inquiry' ||
      verification.hostname !== url.hostname
    ) {
      return response(403);
    }
    if (data.file) {
      const ext = await extension(data.file);
      if (!ext) {
        return response(400);
      }
      if (!env.UPLOADS) {
        return response(503);
      }
      key = crypto.randomUUID() + '.' + ext;
      await env.UPLOADS.put(key, data.file);
      data.text +=
        '\n\nPrivate attachment (expires in 7 days)\n' + url.origin + '/api/files/' + key;
    }
    const mail = await fetch('https://send.api.mailtrap.io/api/send', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + env.MAILTRAP_TOKEN,
      },
      body: JSON.stringify({
        from: { email: env.QUOTE_FROM, name: 'C&C Drywall' },
        to: [{ email: env.QUOTE_TO }],
        reply_to: { email: data.email },
        subject: data.worker ? 'Trade inquiry | C&C Drywall' : 'Quote request | C&C Drywall',
        text: data.text,
      }),
    });
    if (!mail.ok || !(await mail.json<{ success: boolean }>()).success) {
      throw Error('Delivery failed');
    }
    return response(202);
  } catch {
    if (key) {
      await env.UPLOADS.delete(key).catch(() => undefined);
    }
    return response(502);
  }
};
