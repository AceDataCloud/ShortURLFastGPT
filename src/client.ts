const endpoint = 'https://api.acedata.cloud/shorturl';

export type ShortUrlInput = { url: string; confirmed: boolean };
export type ShortUrlOutput = { shortUrl: string; traceId: string };

function httpUrl(value: unknown): URL | undefined {
  if (typeof value !== 'string' || !/^https?:\/\/[^\s\\]+$/i.test(value)) return;
  try {
    const url = new URL(value);
    if (!url.username && !url.password) return url;
  } catch {
    return;
  }
}

export async function shorten(input: ShortUrlInput, apiKey: string): Promise<ShortUrlOutput> {
  const key = apiKey.trim();
  if (!key || /^Bearer\s/i.test(key)) throw new Error('Enter the application API key without the Bearer prefix.');
  const content = input.url.trim();
  if (!httpUrl(content)) throw new Error('Enter one absolute HTTP or HTTPS URL without embedded credentials.');
  if (!input.confirmed) throw new Error('Confirm that you want to create a shareable short link.');

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
      redirect: 'error',
      signal: AbortSignal.timeout(30000)
    });
  } catch {
    throw new Error('Could not confirm short link creation. Check the original request record.');
  }
  if (!response.ok) throw new Error(`Ace Data Cloud HTTP ${response.status}. Check application access and request history.`);

  let result: { success?: unknown; data?: { url?: unknown }; trace_id?: unknown } | null;
  try { result = await response.json(); } catch { throw new Error('Ace Data Cloud returned invalid JSON.'); }
  const short = httpUrl(result?.data?.url);
  if (result?.success !== true || short?.origin !== 'https://suro.id' || short.pathname === '/') {
    throw new Error('Ace Data Cloud did not return a usable short link.');
  }
  return { shortUrl: short.href, traceId: typeof result.trace_id === 'string' ? result.trace_id : response.headers.get('x-trace-id') ?? '' };
}
