import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enclosingSentence, sentenceAround } from './page-context.ts';

// The string the card shows as "where you met it", the string a note quotes,
// and the string the senses are ranked against are all this one.

test('the sentence is the one the selection is in, not the first one that mentions it', () => {
  const text = 'A manifest lists data files. Each manifest belongs to a snapshot.';
  const second = text.indexOf('manifest', 30);

  assert.equal(sentenceAround(text, 'manifest', second), 'Each manifest belongs to a snapshot.');
  assert.equal(sentenceAround(text, 'manifest', text.indexOf('manifest')), 'A manifest lists data files.');
});

test('a question ends a sentence', () => {
  const text = 'What is a manifest? A manifest lists the data files.';
  const inAnswer = text.indexOf('manifest', 20);

  assert.equal(sentenceAround(text, 'manifest', inAnswer), 'A manifest lists the data files.');
});

test('an exclamation ends one too', () => {
  const text = 'Read the spec! A manifest lists the data files.';
  assert.equal(
    sentenceAround(text, 'manifest', text.indexOf('manifest')),
    'A manifest lists the data files.',
  );
});

test('prose with no terminator is cut at a space, never mid-word', () => {
  const vocabulary = ['a', 'manifest', 'and', 'some', 'more', 'prose'];
  const text = `a manifest ${'and some more prose '.repeat(30)}`;
  const cut = sentenceAround(text, 'manifest', text.indexOf('manifest'));

  assert.ok(cut);
  assert.ok(cut.length <= 320, `bounded, got ${cut.length}`);
  assert.ok(text.startsWith(cut), 'still begins where the text does');
  const last = cut.split(' ').at(-1);
  assert.ok(vocabulary.includes(last ?? ''), `ends on a whole word, got ${JSON.stringify(last)}`);
});

test('a sentence that adds nothing to the word tells the reader nothing', () => {
  assert.equal(sentenceAround('manifest', 'manifest', 0), undefined);
});

test('a position outside the text has no sentence', () => {
  assert.equal(sentenceAround('A manifest.', 'manifest', -1), undefined);
  assert.equal(sentenceAround('A manifest.', 'manifest', 99), undefined);
});

/** Just enough of a DOM node for the walk: node has no `document`. */
type Fake = {
  nodeType: number;
  tagName?: string;
  nodeValue: string | null;
  parentNode: Fake | null;
  childNodes: Fake[];
};

const words = (nodeValue: string): Fake => ({ nodeType: 3, nodeValue, parentNode: null, childNodes: [] });

const sentenceOf = (node: Fake, offset: number) =>
  enclosingSentence(node as unknown as Node, 'manifest', offset);

function element(tagName: string, ...childNodes: Fake[]): Fake {
  const node: Fake = { nodeType: 1, tagName, nodeValue: null, parentNode: null, childNodes };
  for (const child of childNodes) child.parentNode = node;
  return node;
}

test('a word in its own inline element keeps the sentence around it', () => {
  // The defect: "A <span>manifest</span> is a metadata file" gave no sentence
  // at all, so the senses were ranked as if the page had said nothing.
  for (const tag of ['SPAN', 'EM', 'STRONG', 'A', 'DFN', 'CODE']) {
    const word = words('manifest');
    element('P', words('Read this. A '), element(tag, word), words(' lists data files. Then stop.'));

    assert.equal(sentenceOf(word, 0), 'A manifest lists data files.', tag);
  }
});

test('the occurrence selected is the one kept, across inline elements', () => {
  const second = words('manifest');
  element(
    'P',
    element('B', words('manifest')),
    words(' files are small. Each '),
    second,
    words(' belongs to a snapshot.'),
  );

  assert.equal(sentenceOf(second, 0), 'Each manifest belongs to a snapshot.');
});

test('a sentence does not run on into the next block or past a line break', () => {
  const word = words('manifest');
  element(
    'DIV',
    element('H2', words('Metadata')),
    element('SPAN', words('The '), element('EM', word), words(' lists files')),
    element('BR'),
    words('Next line'),
    element('P', words('Another paragraph.')),
  );

  assert.equal(sentenceOf(word, 0), 'The manifest lists files');
});

test('script and style text is not part of the sentence', () => {
  const word = words('manifest');
  element('P', words('The '), element('SCRIPT', words('var a = 1;')), word, words(' lists files.'));

  assert.equal(sentenceOf(word, 0), 'The manifest lists files.');
});

test('a selection anchored on an element starts at the child it points to', () => {
  // The offset of an element container is a child index, not a character.
  const paragraph = element(
    'P',
    words('No manifest here. '),
    element('EM', words('manifest')),
    words(' files are listed.'),
  );

  assert.equal(sentenceOf(paragraph, 1), 'manifest files are listed.');
});
