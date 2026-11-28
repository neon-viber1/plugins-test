// Dependency-free checks for the static Orbit site: every page is a complete
// document, uses the shared stylesheet, and links only to files that exist.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';

const root = process.cwd();
const pages = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith('.html')) pages.push(path);
  }
};
walk(root);

const problems = [];
for (const page of pages) {
  const name = page.slice(root.length + 1);
  const html = readFileSync(page, 'utf8');
  if (!/<html[^>]*\slang=/i.test(html)) problems.push(`${name}: <html> has no lang`);
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) problems.push(`${name}: no viewport meta`);
  if (!/<title>[^<]+<\/title>/i.test(html)) problems.push(`${name}: no <title>`);
  if (!/href=["'][^"']*styles\.css["']/i.test(html)) problems.push(`${name}: does not use styles.css`);
  for (const [, link] of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/gi)) {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(link)) continue;
    const target = normalize(join(dirname(page), decodeURIComponent(link.split(/[?#]/)[0])));
    if (link.split(/[?#]/)[0] && !existsSync(target)) problems.push(`${name}: broken link ${link}`);
  }
}
if (pages.length === 0) problems.push('no HTML pages found');
for (const problem of problems) console.error(problem);
console.log(`Checked ${pages.length} pages: ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
