# Review fields: Quick Lookup

## Single purpose (Chrome, Privacy tab)

```text
Help a reader understand what they are reading: show the meaning of the text they select in a card on the page and, when they ask, answer a question about that same page.
```

## Permission justifications (Chrome, Privacy tab)

| Permission | Paste |
|---|---|
| storage | Saves the reader's settings, per-site rules, recent lookups, a cache of answers and their own API key. |
| unlimitedStorage | Dictionary files the reader installs for offline lookup are about 5 MB each, more than the default quota allows in total. |
| contextMenus | Adds right-click items to look up the selection, open the panel and ask about the current page. |
| activeTab | The toolbar popup reads the current tab's address so the reader can change how the card opens on that site. |
| sidePanel | Shows the current card, the recent lookups and the page conversation beside the page. |

Host permission (one field for all of them):

```text
Each host is a data source that answers a lookup: wikipedia.org (summaries), wiktionary.org and freedictionaryapi.com (definitions), api.datamuse.com (related words and frequency), tatoeba.org (example sentences), api.stackexchange.com (descriptions of programming terms), registry.npmjs.org, pypi.org, crates.io (package facts, on pages about those ecosystems), developer.mozilla.org (web reference), api.mymemory.translated.net and translate.googleapis.com (translation, only when switched on), api.anthropic.com (questions about a page, only with the reader's own key). The content script runs on all sites because the reader can select text on any page; it only listens for a selection until they make one.
```

## Remote code

"No, I am not using remote code." Every script is in the package; the sources
above return data.

## Data usage (Chrome checkboxes)

| Category | Tick | Why |
|---|---|---|
| Personally identifiable information | Yes | An email address, only if typed for MyMemory |
| Authentication information | Yes | The reader's own Anthropic API key |
| Web history | Yes | The host name kept with recent lookups; a page's address when the reader asks about it |
| Website content | Yes | Selected text; page text when asked about |
| Health, financial, personal communications, location, user activity | No | |

Tick all three certifications: no sale or transfer outside the approved uses,
no use unrelated to the single purpose, no use for creditworthiness or lending.

## Test instructions (Chrome) and notes for reviewers (Firefox)

```text
No account is needed.
1. Open any English article and double-click a word. A card opens under it; sources answer within a few seconds.
2. Right-click the page > "Open the Quick Lookup panel" to see the card and recent lookups.
3. The toolbar popup changes how the card opens on the current site; Settings holds the rest.
Optional feature: right-click > "Discuss this page with Claude" needs the reader's own Anthropic API key, entered in Settings. Test key: <PASTE A SPEND-LIMITED KEY HERE, NEVER COMMIT IT>
```

Add for Chrome only:

```text
Settings also offers a "local bridge" as the chat backend. It is an optional program from the public repository that the reader runs on their own computer (127.0.0.1). It is off by default and nothing else depends on it.
```

Add for Firefox only:

```text
The "local bridge" option in Settings does not work in this Firefox build; the API key path is the supported one.
Source: the attached source archive. Build steps are below.
```

## Firefox source build (paste into the notes)

```text
Requirements: Node.js 22 or later, npm, network access to the npm registry. Built on macOS 15 with the versions in package-lock.json.
1. unzip the source archive and enter the folder
2. npm ci
3. node build.mjs --firefox
The output in dist/firefox matches the uploaded package. The only bundler is esbuild; there are no third-party runtime libraries.
```

## Policy pages these answers follow

- https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- https://developer.chrome.com/docs/webstore/program-policies/policies
- https://developer.chrome.com/docs/webstore/program-policies/limited-use
- https://developer.chrome.com/docs/webstore/program-policies/user-data-faq
- https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements
- https://developer.chrome.com/docs/webstore/images
- https://extensionworkshop.com/documentation/publish/add-on-policies/
- https://extensionworkshop.com/documentation/publish/source-code-submission/
- https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/
