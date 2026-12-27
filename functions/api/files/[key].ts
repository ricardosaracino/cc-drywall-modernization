export const onRequestGet: PagesFunction<{ UPLOADS: R2Bucket }, 'key'> = async ({
  env,
  params,
}) => {
  const key = String(params.key);
  const headers = {
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  };
  const missing = () => new Response('File unavailable', { status: 404, headers });
  if (
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(jpg|png|webp|pdf)$/.test(key) ||
    !env.UPLOADS
  ) {
    return missing();
  }
  const file = await env.UPLOADS.get(key);
  if (!file || Date.now() - file.uploaded.getTime() >= 7 * 86400000) {
    return missing();
  }
  return new Response(file.body, {
    headers: {
      ...headers,
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="inquiry.' + key.split('.')[1] + '"',
    },
  });
};
