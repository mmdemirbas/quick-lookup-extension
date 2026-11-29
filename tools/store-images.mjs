/**
 * The store images, in docs/store/images.
 *
 *   npm run build && node tools/store-images.mjs
 *
 * Screenshots are the built extension in Chromium on pages written for this
 * script; the card's content is what the real sources answer, so it needs the
 * network. Sizes: https://developer.chrome.com/docs/webstore/images
 */
import { chromium } from 'playwright';
import http from 'node:http';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iconPng } from './make-icons.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const extension = join(root, 'dist', 'chromium');
const out = join(root, 'docs', 'store', 'images');
mkdirSync(out, { recursive: true });

const page = (title, body, dark) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${title}</title><style>
  body{margin:0;background:${dark ? '#15171c' : '#fbfaf7'};color:${dark ? '#d9dbe0' : '#23252b'};
    font:19px/1.75 Georgia,serif}
  main{width:560px;margin:0 0 0 90px;padding-top:56px}
  h1{font:700 34px/1.25 system-ui,sans-serif;margin:0 0 6px}
  .by{font:15px system-ui,sans-serif;opacity:.6;margin:0 0 26px}
  ::selection{background:#ffe08a;color:#23252b}
</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`;

// Invented places, people and products throughout.
const PAGES = {
  '/garden': page(
    'Notes from the Hillside Garden',
    `<p class="by">A made-up newsletter, for this picture</p>
     <p>The poppies on the south wall are <span id="t">ephemeral</span>: they open after breakfast
     and have dropped their petals by evening.</p>
     <p>Nobody at the garden minds. The beds are planted so that something else has always opened
     by the time one colour is gone, and visitors who come twice in a week rarely see the same
     border.</p>
     <p>Seed is collected in late summer, dried on paper in the potting shed, and labelled by the
     bed it came from.</p>`,
  ),
  '/tables': page(
    'The Larkspur table format',
    `<p class="by">Documentation for an invented project</p>
     <p>A <span id="t">manifest</span> is a metadata file that lists the data files making up a
     snapshot, together with their partition values and row counts.</p>
     <p>Readers open the current snapshot and follow its list. Writers never change a file in
     place: each commit adds a new snapshot and points the table at it.</p>
     <p>Old snapshots are removed by a maintenance job, after which the files only they referred
     to can be deleted.</p>`,
  ),
  '/essay': page(
    'An evening at the reading club',
    `<p class="by">A made-up column, for this picture</p>
     <p>We had planned to talk about the novel, and spent the hour on the word
     <span id="t">serendipity</span> instead.</p>
     <p>Half the table held that it means plain good luck. The other half wanted something found
     while looking for something else, and the argument outlasted the biscuits.</p>`,
    true,
  ),
};

const server = http.createServer((request, response) => {
  const body = PAGES[request.url];
  response.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
  response.end(body ?? '');
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(tmpdir(), 'quick-lookup-store-'));
const context = await chromium.launchPersistentContext(profile, {
  channel: 'chromium',
  headless: true,
  viewport: { width: 1280, height: 800 },
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
});

try {
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
  const id = new URL(worker.url()).host;

  const card = async (path, file, scheme = 'light') => {
    const tab = await context.newPage();
    await tab.emulateMedia({ colorScheme: scheme });
    await tab.goto(base + path);
    await tab.waitForTimeout(800);
    await tab.locator('#t').dblclick();
    // The sources answer one by one; the shot waits for the slowest of them.
    await tab.waitForTimeout(9000);
    await tab.screenshot({ path: join(out, file) });
    await tab.close();
    console.log(file);
  };
  await card('/garden', 'screenshot-1-word.png');
  await card('/tables', 'screenshot-2-term-on-page.png');
  await card('/essay', 'screenshot-3-dark.png', 'dark');

  const options = await context.newPage();
  await options.goto(`chrome-extension://${id}/options.html`);
  await options.waitForTimeout(1500);
  await options.screenshot({ path: join(out, 'screenshot-4-settings.png') });
  console.log('screenshot-4-settings.png');

  const art = `data:image/png;base64,${iconPng(128).toString('base64')}`;
  const promo = async (width, height, file, scale) => {
    const tab = await context.newPage();
    await tab.setViewportSize({ width, height });
    await tab.setContent(`<body style="margin:0;width:${width}px;height:${height}px;display:flex;
      align-items:center;justify-content:center;gap:${22 * scale}px;
      background:linear-gradient(135deg,#4338ca,#635bff);color:#fff;font-family:system-ui,sans-serif">
      <div style="background:#fff;border-radius:${26 * scale}px;padding:${2 * scale}px;line-height:0">
        <img src="${art}" width="${104 * scale}" height="${104 * scale}"></div>
      <div><div style="font-size:${34 * scale}px;font-weight:700">Quick Lookup</div>
        <div style="font-size:${17 * scale}px;margin-top:${6 * scale}px;max-width:${230 * scale}px;
        line-height:1.35">Select a word, read its meaning under it</div></div></body>`);
    await tab.screenshot({ path: join(out, file) });
    await tab.close();
    console.log(file);
  };
  await promo(440, 280, 'promo-small-440x280.png', 1);
  await promo(1400, 560, 'promo-marquee-1400x560.png', 2.6);

  copyFileSync(join(extension, 'icons', '128.png'), join(out, 'icon-128.png'));
} finally {
  await context.close();
  server.close();
  rmSync(profile, { recursive: true, force: true });
}
