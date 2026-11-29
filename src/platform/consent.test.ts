import assert from 'node:assert/strict';
import { test } from 'node:test';

let manifest: object = {};
let granted: string[] = [];
const asked: string[][] = [];

(globalThis as { chrome?: unknown }).chrome = {
  runtime: { getManifest: () => manifest },
  permissions: {
    request: async ({ data_collection }: { data_collection: string[] }) => {
      asked.push(data_collection);
      return false;
    },
    getAll: async () => ({ data_collection: granted }),
  },
};

const { CHAT_DATA, hasDataConsent, requestDataConsent } = await import('./consent.ts');

const firefox = {
  browser_specific_settings: { gecko: { data_collection_permissions: { required: [] } } },
};

test('a browser with no data consent is never asked and never refuses', async () => {
  manifest = {};
  assert.equal(await requestDataConsent(CHAT_DATA), true);
  assert.equal(await hasDataConsent(CHAT_DATA), true);
  assert.deepEqual(asked, []);
});

test('where the manifest declares it, the request is made before anything is awaited', async () => {
  manifest = firefox;
  const answer = requestDataConsent(CHAT_DATA);
  // A user gesture does not survive an await, so the call must already be out.
  assert.deepEqual(asked, [CHAT_DATA]);
  assert.equal(await answer, false);
});

test('nothing to send is nothing to ask about', async () => {
  manifest = firefox;
  asked.length = 0;
  assert.equal(await requestDataConsent([]), true);
  assert.deepEqual(asked, []);
});

test('every wanted type has to be granted', async () => {
  manifest = firefox;
  granted = ['authenticationInfo'];
  assert.equal(await hasDataConsent(CHAT_DATA), false);
  granted = ['authenticationInfo', 'browsingActivity'];
  assert.equal(await hasDataConsent(CHAT_DATA), true);
});
