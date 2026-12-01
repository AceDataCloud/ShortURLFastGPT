import { afterEach, expect, test, vi } from 'vitest';
import { shorten } from './client.js';

const input = { url: 'https://example.com/public/article?p=2', confirmed: true };
afterEach(() => vi.unstubAllGlobals());

test('creates one short link and returns its trace ID', async () => {
  const mock = vi.fn().mockResolvedValue(Response.json({ success: true, data: { url: 'https://suro.id/fixture' } }, { headers: { 'x-trace-id': 'trace-fixture' } }));
  vi.stubGlobal('fetch', mock);
  await expect(shorten(input, 'fixture-key')).resolves.toEqual({ shortUrl: 'https://suro.id/fixture', traceId: 'trace-fixture' });
  expect(mock).toHaveBeenCalledTimes(1);
  const [url, options] = mock.mock.calls[0]!;
  expect(url).toBe('https://api.acedata.cloud/shorturl');
  expect(options.method).toBe('POST');
  expect(options.redirect).toBe('error');
  expect(options.headers.Authorization).toBe('Bearer fixture-key');
  expect(JSON.parse(options.body)).toEqual({ content: input.url });
});

test('requires confirmation, one valid destination and a raw key before calling', async () => {
  const mock = vi.fn();
  vi.stubGlobal('fetch', mock);
  await expect(shorten({ ...input, confirmed: false }, 'fixture-key')).rejects.toThrow('Confirm');
  await expect(shorten({ ...input, url: 'https://name:password@example.com/' }, 'fixture-key')).rejects.toThrow('without embedded credentials');
  await expect(shorten({ ...input, url: 'javascript:alert(1)' }, 'fixture-key')).rejects.toThrow('HTTP or HTTPS');
  await expect(shorten(input, 'Bearer fixture-key')).rejects.toThrow('without the Bearer prefix');
  expect(mock).not.toHaveBeenCalled();
});

test('rejects unexpected short-link origins and does not retry transport errors', async () => {
  const mock = vi.fn().mockResolvedValueOnce(Response.json({ success: true, data: { url: 'https://suro.id.example.com/fixture' } }))
    .mockResolvedValueOnce(Response.json({ error: 'private service diagnostics' }, { status: 403 }));
  vi.stubGlobal('fetch', mock);
  await expect(shorten(input, 'fixture-key')).rejects.toThrow('usable short link');
  await expect(shorten(input, 'fixture-key')).rejects.toThrow('Ace Data Cloud HTTP 403');
  expect(mock).toHaveBeenCalledTimes(2);
});
