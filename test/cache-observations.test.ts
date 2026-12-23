import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequest, onResponse } from '../src/context.hooks.js';
import { bodyFor, fixture, progress } from './helpers.js';

for (const protocol of ['chat', 'responses'] as const) {
  test(`${protocol}: append-only unmarked history and OpenAI cache hints remain stable`, async () => {
    await fixture(async ({ context }) => {
      const input = { ...bodyFor(protocol, 'Completed unmarked answer. '.repeat(300)),
        prompt_cache_key: 'synthetic', prompt_cache_retention: '24h' };
      const current = { ...context, options: { delayRequests: 0 }, state: {} };
      const first = await onRequest(input, current) as Record<string, unknown>;
      const next = await onRequest(progress(input, protocol), { ...current, state: {} }) as Record<string, unknown>;
      const field = protocol === 'chat' ? 'messages' : 'input';
      const previous = first[field] as unknown[];
      assert.deepEqual((next[field] as unknown[]).slice(0, previous.length), previous);
      assert.deepEqual(next.instructions, first.instructions);
      assert.deepEqual(next.tools, first.tools);
      for (const output of [first, next]) {
        assert.equal(output.prompt_cache_key, input.prompt_cache_key);
        assert.equal(output.prompt_cache_retention, input.prompt_cache_retention);
      }
      assert.deepEqual(await onRequest(input, { ...current, options: { observeOnly: true }, state: {} }), input);
    }, protocol);
  });

  test(`${protocol}: omitted provider cached_tokens differs from explicit zero`, async () => {
    await fixture(async ({ context, store, scope }) => {
      const input = bodyFor(protocol);
      const usage = protocol === 'chat' ? { prompt_tokens: 101, completion_tokens: 17 }
        : { input_tokens: 101, output_tokens: 17 };
      const cacheField = protocol === 'chat' ? 'prompt_tokens_details' : 'input_tokens_details';
      for (const [i, fields] of [usage, { ...usage, [cacheField]: { cached_tokens: 0 } }].entries()) {
        const current = { ...context, options: { observeOnly: true }, state: {} };
        const request = await onRequest(input, current);
        assert.deepEqual(request, input);
        const reply = { usage: fields };
        const original = structuredClone(reply);
        await onResponse(reply, { ...current, success: true, request });
        assert.deepEqual(reply, original);
        const metrics = (await store.readStats(scope)).metrics;
        assert.equal(metrics.responseUsageRequests, i + 1);
        assert.equal(metrics.responseCacheReadUsageRequests, i);
        assert.equal(metrics.responseCacheReadTokens, '0');
      }
    }, protocol);
  });
}
