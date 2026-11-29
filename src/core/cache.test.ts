import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LruCache, cardShape, lookupKey } from './cache.ts';

test('an entry survives until its time to live runs out', () => {
  let clock = 0;
  const cache = new LruCache<string>({ maxEntries: 4, ttlMs: 100, now: () => clock });
  cache.set('a', 'first');

  clock = 99;
  assert.equal(cache.get('a'), 'first');
  clock = 100;
  assert.equal(cache.get('a'), undefined, 'expiry is inclusive');
  assert.equal(cache.size, 0, 'an expired entry is dropped on read, not left behind');
});

test('the least recently used entry is the one evicted', () => {
  const cache = new LruCache<number>({ maxEntries: 2, ttlMs: 1000 });
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a'); // 'b' is now the least recently used.
  cache.set('c', 3);

  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('c'), 3);
});

test('the same word on two sites is two entries', () => {
  const on = (host: string) => lookupKey('planner', 'word', { host }, 'en');
  assert.notEqual(on('postgresql.org'), on('theknot.com'));
});

/**
 * A card carries the sentence it was met in and the page's own definition,
 * and its senses are ranked against both. Keyed by host, the second page of a
 * site showed the first page's sentence and ranking.
 */
test('the same word on two pages of one site is two entries', () => {
  const page = {
    host: 'example.org',
    title: 'The Larkspur table format',
    topicTerms: ['larkspur', 'table'],
    sentence: 'A manifest lists the data files.',
    definitions: ['A manifest lists the data files.'],
  };
  const key = (change: object) => lookupKey('manifest', 'word', { ...page, ...change }, 'en');

  for (const change of [
    { title: 'Harbour customs' },
    { topicTerms: ['harbour'] },
    { nearestHeading: 'Cargo' },
    { sentence: 'The captain hands over the manifest.' },
    { definitions: [] },
    { lang: 'de' },
  ]) {
    assert.notEqual(key(change), key({}), JSON.stringify(change));
  }
});

test('looking the same word up again in the same place is answered from the cache', () => {
  const page = { host: 'example.org', sentence: 'A manifest lists the data files.' };
  const key = (url: string) => lookupKey('manifest', 'word', { ...page, url }, 'en');

  // An address alone changes nothing on the card: no source reads it.
  assert.equal(key('https://example.org/a#one'), key('https://example.org/a#two'));
  // The sentence the reader met the word in is not readable off the key.
  assert.ok(!key('https://example.org/a').includes('data files'));
});

/**
 * The reported defect: translation was switched on and nothing changed.
 *
 * The words a reader tries first are the ones they have looked up before, so
 * every one of them was answered from a persistent cache entry composed
 * under the old settings. Reloading the page could not help — the code that
 * would have translated never ran.
 */
test('turning translation on does not reach a card cached without it', () => {
  const key = (shape: string) =>
    lookupKey('snapshot', 'word', { host: 'iceberg.apache.org' }, 'en', shape);

  const off = key(cardShape({}));
  const onDevice = key(cardShape({ glossLanguage: 'tr' }));
  const alsoOnline = key(cardShape({ glossLanguage: 'tr', onlineTranslation: true }));

  assert.notEqual(off, onDevice, 'asking for a Turkish gloss is a different card');
  assert.notEqual(onDevice, alsoOnline, 'allowing an online translator can fill a slot that was empty');
  assert.notEqual(off, alsoOnline);
});

test('a card is only re-fetched for settings that change what is in it', () => {
  // Theme and font size change how a card is drawn. Re-running every source
  // for those would be waste, so they are absent from the shape by design.
  assert.equal(cardShape({ glossLanguage: 'tr' }), cardShape({ glossLanguage: 'tr' }));
  assert.equal(cardShape({ glossLanguage: '' }), cardShape({}));
  assert.equal(
    cardShape({ onlineTranslation: true }),
    cardShape({}),
    'an online translator with no target language cannot add anything',
  );
});

test('a card composed by an older build is not reused by a newer one', () => {
  // Settings are not the only thing that changes what a card contains: so
  // does adding a slot. Without this, a reader who updates keeps seeing cards
  // with no new section for every word they had already looked up, which is
  // most of the words they use, for as long as the week-long cache lives.
  assert.notEqual(
    cardShape({ glossLanguage: 'tr', build: '0.2.0' }),
    cardShape({ glossLanguage: 'tr', build: '0.3.0' }),
  );
  // And it applies with no gloss language at all, because a new slot can be
  // one that has nothing to do with translation.
  assert.notEqual(cardShape({ build: '0.2.0' }), cardShape({ build: '0.3.0' }));
});

test('switching translation service is a different card, but only while one is in use', () => {
  const google = cardShape({ glossLanguage: 'tr', onlineTranslation: true, translationService: 'google' });
  const myMemory = cardShape({ glossLanguage: 'tr', onlineTranslation: true, translationService: 'mymemory' });
  assert.notEqual(google, myMemory, 'the two services answer differently enough to matter');

  // With the online translator off, no service is consulted, so which one is
  // named cannot change the card and must not cost a re-fetch.
  assert.equal(
    cardShape({ glossLanguage: 'tr', translationService: 'google' }),
    cardShape({ glossLanguage: 'tr', translationService: 'mymemory' }),
  );
});
