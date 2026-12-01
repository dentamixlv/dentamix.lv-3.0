import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3099';

describe('Agent Readiness & Protocol Compliance', () => {
  it('serves HTML with Vary: Accept, SSR JSON-LD, and sequential headings on /', async () => {
    const res = await fetch(`${BASE_URL}/`, {
      headers: { Accept: 'text/html' },
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/);
    assert.match(res.headers.get('vary') || '', /accept/i);

    const csp = res.headers.get('content-security-policy') || '';
    const scriptSrcMatch = csp.match(/script-src[^;]*/);
    assert.ok(scriptSrcMatch, 'CSP must include script-src');
    assert.match(scriptSrcMatch[0], /'nonce-[^']+'/);
    assert.match(scriptSrcMatch[0], /'strict-dynamic'/);
    assert.doesNotMatch(scriptSrcMatch[0], /'unsafe-inline'/);
    assert.doesNotMatch(scriptSrcMatch[0], /'unsafe-eval'/);

    const html = await res.text();
    assert.match(html, /type="application\/ld\+json"/);
    assert.match(html, /"contactPoint"/);
    assert.match(html, /"PostalAddress"/);
    assert.match(html, /"knowsAbout"/);

    // Check heading levels in raw HTML are sequential from H1 (no H1 -> H3 jump)
    const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
    assert.ok(headings.includes(1), 'Homepage HTML must contain an H1');
    for (let i = 1; i < headings.length; i++) {
      assert.ok(
        headings[i] <= headings[i - 1] + 1,
        `Heading level skipped from H${headings[i - 1]} to H${headings[i]} in sequence [${headings.join(', ')}]`
      );
    }
  });

  it('serves Markdown when Accept: text/markdown is requested on /', async () => {
    const res = await fetch(`${BASE_URL}/`, {
      headers: { Accept: 'text/markdown' },
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/markdown/);
    assert.match(res.headers.get('vary') || '', /accept/i);

    const body = await res.text();
    assert.ok(body.length > 100);
    assert.match(body, /^# Dentamix/m);
  });

  it('returns 404 with Markdown body and links on nonexistent paths', async () => {
    const res = await fetch(`${BASE_URL}/__ora-404-probe-test`, {
      headers: { Accept: 'text/markdown' },
    });
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type') || '', /text\/markdown/);

    const body = await res.text();
    assert.ok(body.length >= 20);
    assert.match(body, /llms\.txt|sitemap\.xml/);
  });

  it('serves /llms.txt with When-to-Use guidance', async () => {
    const res = await fetch(`${BASE_URL}/llms.txt`);
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.match(body, /## When to Use Dentamix/);
  });

  it('serves valid JSON manifest at /mcp.json', async () => {
    const res = await fetch(`${BASE_URL}/mcp.json`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    const json = await res.json();
    assert.equal(json.transport, 'streamable-http');
    assert.equal(json.endpoint, 'https://dentamix.lv/api/mcp');
    assert.ok(Array.isArray(json.tools) && json.tools.length >= 4);
  });

  it('handles MCP initialize, tools/list, and tools/call at /api/mcp', async () => {
    const initRes = await fetch(`${BASE_URL}/api/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }),
    });
    assert.equal(initRes.status, 200);
    const initJson = await initRes.json();
    assert.equal(initJson.result.serverInfo.name, 'dentamix-mcp');

    const listRes = await fetch(`${BASE_URL}/api/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
    });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.ok(listJson.result.tools.some((t) => t.name === 'get_clinics'));

    const callRes = await fetch(`${BASE_URL}/api/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_clinics', arguments: { locale: 'en-us' } },
      }),
    });
    assert.equal(callRes.status, 200);
    const callJson = await callRes.json();
    assert.match(callJson.result.content[0].text, /Riga|Adazi/);
  });
});
