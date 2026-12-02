import type { AddressInfo } from 'node:net';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createApp } from './app.js';

let base = '';
let close: () => void;

beforeAll(async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => {
    server.closeAllConnections();
    server.close();
  };
});

afterAll(() => close());

const control = (body: unknown) =>
  fetch(`${base}/_control`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

describe('fake target', () => {
  it('answers 200 by default', async () => {
    const res = await fetch(`${base}/anything`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('status 200\n');
  });

  it('switching to 503 and back takes effect on the next request', async () => {
    expect((await control({ status: 503 })).status).toBe(200);
    expect((await fetch(base)).status).toBe(503);

    await control({ status: 200 });
    expect((await fetch(base)).status).toBe(200);
  });

  it('can simulate a redirect', async () => {
    await control({ status: 302, location: 'http://127.0.0.1/' });
    const res = await fetch(base, { redirect: 'manual' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('http://127.0.0.1/');
    await control({ status: 200 });
  });

  it('can simulate a timeout', async () => {
    await control({ status: 200, delay_ms: 300 });
    await expect(fetch(base, { signal: AbortSignal.timeout(100) })).rejects.toThrow();
    await control({ status: 200, delay_ms: 0 });
  });

  it('rejects bad control requests', async () => {
    const badJson = await fetch(`${base}/_control`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{nope',
    });
    expect(badJson.status).toBe(400);
    expect((await control({ status: 700 })).status).toBe(400);
    expect((await control({ status: 199 })).status).toBe(400);
  });
});
