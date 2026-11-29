/**
 * The files to upload to the stores, in dist/store (ignored by git).
 *
 *   npm run package
 *
 * One zip per browser with manifest.json at its root, and the source
 * archive Firefox Add-ons asks for because the build bundles and minifies:
 * https://extensionworkshop.com/documentation/publish/source-code-submission/
 * The source archive is HEAD, so commit first. It refuses a dirty tree, which
 * would ship a package the source does not rebuild.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'dist', 'store');
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, stdio: 'inherit' });

const dirty = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
if (dirty.trim()) {
  console.error(`Commit first: the source archive is HEAD, and these differ from it:\n${dirty}`);
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const target of ['chromium', 'firefox']) {
  run('node', ['build.mjs', ...(target === 'firefox' ? ['--firefox'] : [])]);
  run('zip', ['-q', '-r', '-X', join(out, `quick-lookup-${version}-${target}.zip`), '.'], join(root, 'dist', target));
}
run('git', ['archive', '--format=zip', '-o', join(out, `quick-lookup-${version}-source.zip`), 'HEAD']);

console.log(`packaged → ${out}`);
