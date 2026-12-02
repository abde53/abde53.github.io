// Publish a built static site to https://abde53.github.io/<folder>/ and push it.
// Usage: node deploy.mjs <folder> <built-site-dir>
// Sites written for a domain root keep working: "/x" links in HTML and CSS become "/<folder>/x".
import { cp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [folder, src] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(folder ?? '') || !src) throw new Error('Usage: node deploy.mjs <folder> <built-site-dir>');
const repo = dirname(fileURLToPath(import.meta.url));
const out = join(repo, folder);
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

// This repo is public: never publish anything that looks like a secret.
const secret = /\.(env|pem|key|jks|keystore|p12|p8)$|^\.env|credential|secret|service-account/i;
const netlifyOnly = new Set(['_redirects', '_headers', 'netlify.toml']);

if (git('status', '--porcelain').trim()) throw new Error('Pages repo has uncommitted changes; commit or discard them first.');
git('pull', '--ff-only', '--quiet', 'origin', 'main');
await rm(out, { recursive: true, force: true });
await cp(resolve(src), out, {
  recursive: true,
  filter: (p) => {
    const name = basename(p);
    if (secret.test(name)) throw new Error('Refusing to publish ' + p);
    return p === resolve(src) || !(name.startsWith('.') || netlifyOnly.has(name));
  },
});

for (const entry of await readdir(out, { recursive: true, withFileTypes: true })) {
  const file = join(entry.parentPath, entry.name);
  if (!entry.isFile() || !/\.(html|css)$/.test(entry.name)) continue;
  const text = await readFile(file, 'utf8');
  const fixed = text
    .replace(/(\s(?:href|src|content|action|poster)=["'])\/(?!\/)/g, `$1/${folder}/`)
    .replace(/url\((["']?)\/(?!\/)/g, `url($1/${folder}/`);
  if (fixed !== text) await writeFile(file, fixed);
}

git('add', '-A', folder);
if (!git('status', '--porcelain').trim()) { console.log(`Nothing changed; ${folder} is already up to date.`); process.exit(0); }
git('commit', '--quiet', '-m', `Deploy ${folder}`);
git('push', '--quiet', 'origin', 'main');
console.log(`Deployed https://abde53.github.io/${folder}/ (GitHub Pages updates in about a minute).`);
