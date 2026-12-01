import ledger from '@/lib/runtime.cjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ path: string[] }> };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET(_request: Request, context: Context) {
  try {
    const name = (await context.params).path.join('/');
    if (!['config', 'markets', 'pools', 'vault', 'positions', 'stats', 'feed'].includes(name)) return json({ error: 'Not found' }, 404);
    await ledger.refresh();
    return json(ledger.get(name));
  } catch (error) {
    console.error('[delta] GET failed', error);
    return json({ error: 'Unable to read the ledger.' }, 500);
  }
}

export async function POST(request: Request, context: Context) {
  // Address-only accounts intentionally preserve the reference's simulation
  // behavior. They are not authenticated accounts and must never hold real funds.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Cross-origin writes are not permitted.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'Expected application/json.' }, 415);
  try {
    if (Number(request.headers.get('content-length')) > 10000) return json({ error: 'Request too large.' }, 413);
    // Bound streamed bodies as well as requests declaring Content-Length.
    const reader = request.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 10000) { await reader.cancel(); return json({ error: 'Request too large.' }, 413); }
        chunks.push(value);
      }
    }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { return json({ error: 'Invalid JSON.' }, 400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Expected a JSON object.' }, 400);
    const name = (await context.params).path.join('/');
    // Balance preflight is read-only, including market history persistence.
    if (name !== 'trade/check' && !(name === 'account' && body.checkTrade !== undefined)) await ledger.refresh();
    const result = ledger.post(name, body);
    if (!result) return json({ error: 'Not found' }, 404);
    return json(result, result.error ? 400 : 200);
  } catch (error) {
    console.error('[delta] POST failed', error);
    return json({ error: 'Unable to update the ledger. No change was committed.' }, 500);
  }
}
