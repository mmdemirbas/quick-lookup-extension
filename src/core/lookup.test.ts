import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localCard, rankingContext, runLookup, selectProviders } from './lookup.ts';
import type { HttpClient, LookupRequest, Provider } from './types.ts';
import type { Decision } from './intent/router.ts';

const decision = (intent: Decision['intent'], alsoFetch: Decision['alsoFetch'] = []): Decision => ({
  intent,
  alsoFetch,
  confidence: 1,
  reasons: [],
  ambiguous: false,
});

const request = (overrides: Partial<LookupRequest> = {}): LookupRequest => ({
  id: 'r1',
  text: 'ephemeral',
  uiLang: 'en',
  page: {},
  ...overrides,
});

const noHttp: HttpClient = {
  json: async () => {
    throw new Error('the network should not be reached in this test');
  },
};

function fakeProvider(
  id: string,
  intents: Provider['intents'],
  run: Provider['run'],
  deadlineMs = 500,
): Provider {
  return { id, label: id, intents, slots: ['senses'], deadlineMs, run };
}

test('providers are selected for the primary intent and the widened ones', () => {
  const all = [
    fakeProvider('dict', ['word'], async () => null),
    fakeProvider('wiki', ['entity', 'technical'], async () => null),
    fakeProvider('cite', ['citation'], async () => null),
  ];
  const ids = selectProviders(all, decision('word', ['technical'])).map((p) => p.id);
  assert.deepEqual(ids, ['dict', 'wiki']);
});

test('a provider serving two wanted intents still runs once', () => {
  const all = [fakeProvider('both', ['word', 'technical'], async () => null)];
  assert.equal(selectProviders(all, decision('word', ['technical'])).length, 1);
});

test('results from several providers merge into one card', async () => {
  const providers = [
    fakeProvider('a', ['word'], async () => ({
      slots: { senses: [{ definition: 'From source A.', source: 'a' }] },
    })),
    fakeProvider('b', ['word'], async () => ({
      slots: { senses: [{ definition: 'From source B.', source: 'b' }] },
    })),
  ];
  const card = await runLookup(request(), decision('word'), { http: noHttp, providers });
  assert.equal(card.slots.senses?.data?.length, 2);
  assert.equal(card.done, true);
});

test('one provider failing does not remove the card', async () => {
  const providers = [
    fakeProvider('broken', ['word'], async () => {
      throw new Error('source is down');
    }),
    fakeProvider('working', ['word'], async () => ({
      slots: { senses: [{ definition: 'Still here.', source: 'working' }] },
    })),
  ];
  const card = await runLookup(request(), decision('word'), { http: noHttp, providers });
  assert.equal(card.slots.senses?.data?.length, 1);
  assert.ok(!card.sources.includes('broken'));
});

test('a provider past its deadline is abandoned, not awaited', async () => {
  const providers = [
    fakeProvider(
      'slow',
      ['word'],
      (_req, ctx) =>
        new Promise((_resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('never')), 5_000);
          ctx.signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new Error('aborted'));
          });
        }),
      20,
    ),
    fakeProvider('fast', ['word'], async () => ({
      slots: { senses: [{ definition: 'Arrived in time.', source: 'fast' }] },
    })),
  ];
  const started = Date.now();
  const card = await runLookup(request(), decision('word'), { http: noHttp, providers });
  assert.ok(Date.now() - started < 2_000, 'must not wait for the slow provider');
  assert.equal(card.slots.senses?.data?.length, 1);
});

test('aborting a lookup stops it finalising', async () => {
  const controller = new AbortController();
  const providers = [
    fakeProvider('a', ['word'], async () => {
      controller.abort('new selection');
      return { slots: { senses: [{ definition: 'Too late.', source: 'a' }] } };
    }),
  ];
  const card = await runLookup(request(), decision('word'), { http: noHttp, providers }, {
    signal: controller.signal,
  });
  assert.equal(card.done, false);
});

test('updates are emitted before, during and after the run', async () => {
  const providers = [
    fakeProvider('a', ['word'], async () => ({
      slots: { senses: [{ definition: 'One.', source: 'a' }] },
    })),
  ];
  const seen: boolean[] = [];
  await runLookup(request(), decision('word'), { http: noHttp, providers }, {
    onUpdate: (card) => seen.push(card.done),
  });
  assert.ok(seen.length >= 3, 'skeleton, provider landing, and completion');
  assert.equal(seen.at(-1), true);
});

test('quick links are always present even with no providers at all', async () => {
  const card = await runLookup(request(), decision('word'), { http: noHttp, providers: [] });
  assert.ok((card.slots.links?.data?.length ?? 0) > 0);
});

test('ranking context excludes the selected word itself', () => {
  const context = rankingContext(
    request({
      text: 'planner',
      page: { topicTerms: ['planner', 'iceberg', 'query'], title: 'Apache Iceberg' },
    }),
  );
  assert.ok(!context.includes('planner'), 'the selection cannot be its own context');
  assert.ok(context.includes('iceberg'));
});

test('the page answers before anything is asked of the network', async () => {
  // Drawn by the content script before the worker is messaged, so it must
  // come out the same with or without a network: the only providers it runs
  // are the two that need nothing but the page.
  const card = await localCard(
    request({
      text: 'manifest',
      page: {
        sentence: 'A manifest lists the data files of a snapshot.',
        definitions: ['A manifest is a metadata file that lists data files.'],
      },
    }),
    decision('technical'),
  );

  assert.deepEqual(card.sources, ['page', 'links']);
  assert.equal(card.slots.onPage?.state, 'filled');
  assert.equal(card.slots.inContext?.state, 'filled');
  assert.equal(card.slots.inContext?.data?.term, 'manifest');
  assert.equal(card.done, false, 'the worker still has the rest to fill');

  const pending = Object.values(card.slots).filter((slot) => slot?.state === 'pending');
  assert.ok(pending.length > 0, 'everything the worker owns is still pending');
});

/**
 * Words whose everyday meaning differs from what a technical page means by
 * them. The dictionary lists the everyday one first, so only the page can
 * put the other one on top.
 */
const TWO_MEANINGS = [
  {
    word: 'driver',
    everyday: 'A person who operates a motor vehicle.',
    technical: 'A program that plans a job and coordinates its executors.',
    definedAs: 'The driver is the process that plans a job and hands tasks to executors.',
    usedAs: 'Restart the driver after a crash.',
  },
  {
    word: 'bucket',
    everyday: 'An open container with a handle, used to carry liquids.',
    technical: 'A partition of a hash table that holds the entries sharing one hash value.',
    definedAs: 'A bucket is a partition holding rows whose key has the same hash value.',
    usedAs: 'Compaction rewrites a bucket overnight.',
  },
  {
    word: 'manifest',
    everyday: 'Evident to the senses; apparent.',
    technical: 'A file containing metadata describing other files.',
    definedAs: 'A manifest is a metadata file that lists the data files making up a snapshot.',
    usedAs: 'Readers open the manifest and follow it.',
  },
];

for (const { word, everyday, technical, definedAs, usedAs } of TWO_MEANINGS) {
  const dictionary = fakeProvider('dict', ['word'], async () => ({
    slots: {
      senses: [
        { definition: everyday, source: 'dict' },
        { definition: technical, source: 'dict' },
      ],
    },
  }));
  const lead = async (page: LookupRequest['page']) => {
    const card = await runLookup(request({ text: word, page }), decision('word'), {
      http: noHttp,
      providers: [dictionary],
    });
    return card.slots.gloss?.data;
  };

  test(`"${word}" leads with the meaning the page defines, wherever it was selected`, async () => {
    // The sentence the reader selected in uses the word without explaining
    // it, and neither the title nor a heading says anything about it.
    assert.equal(
      await lead({ title: 'Larkspur guide', sentence: usedAs, definitions: [definedAs] }),
      technical,
    );
  });

  test(`"${word}" keeps the dictionary's order on a page that says nothing about it`, async () => {
    assert.equal(await lead({ title: 'Larkspur guide' }), everyday);
  });
}
