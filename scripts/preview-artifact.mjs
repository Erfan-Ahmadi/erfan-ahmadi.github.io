// Packs one built post into a folder that works on its own, to publish as a Claude artifact
// and look at a draft as it will be on the site. Run `npm run build` first.
// Usage: node scripts/preview-artifact.mjs <post slug> <output folder>
//
// The page keeps the site's own CSS, scripts, fonts and images (copied into assets/, loaded by
// relative path: the artifact host keeps names that start with "_" for itself, so no _astro/ and
// no _slug_.css). Analytics are taken out, and links to the rest of the site point at the live site.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://erfan-ahmadi.github.io';
const [slug, out] = process.argv.slice(2);
const page = slug && path.join('dist/blog', slug, 'index.html');
if (!out || !fs.existsSync(page)) {
  console.error('Usage: node scripts/preview-artifact.mjs <post slug> <output folder>  (after npm run build)');
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });

const safe = (name) => name.replace(/^_+/, '');
// Subsets of the text fonts that an English post never asks for.
const unused = /-(cyrillic|greek|vietnamese|latin-ext)(-ext)?-/;

const copied = new Set();
const copy = (name) => {
  const from = path.join('dist/_astro', name);
  if (copied.has(name) || !fs.existsSync(from)) return;
  copied.add(name);
  if (name.endsWith('.css')) {
    // Fonts sit beside the stylesheet. Only woff2 is shipped: every browser that opens this takes it first.
    const css = fs.readFileSync(from, 'utf8').replace(/url\(\/_astro\/([^)]+)\)/g, (_, file) => {
      if (file.endsWith('.woff2') && !unused.test(file)) copy(file);
      return `url(${safe(file)})`;
    });
    fs.writeFileSync(path.join(out, 'assets', safe(name)), css);
  } else {
    fs.copyFileSync(from, path.join(out, 'assets', safe(name)));
    // A script can import other chunks from the same folder.
    if (name.endsWith('.js')) for (const m of fs.readFileSync(from, 'utf8').matchAll(/["'`]\.\/([\w.-]+\.js)["'`]/g)) copy(m[1]);
  }
};

let html = fs.readFileSync(page, 'utf8');
// No analytics from a preview.
html = html
  .replace(/<script[^>]*cloud\.umami\.is[^>]*><\/script>/g, '')
  .replace(/<script[^>]*src="\/_astro\/Analytics[^"]*"[^>]*><\/script>/g, '')
  .replace(/<script>(?:(?!<\/script>)[\s\S])*umamiBeforeSend(?:(?!<\/script>)[\s\S])*<\/script>/g, '');
// The site's own files, by relative path.
html = html.replace(/(["'(\s,])\/_astro\/([\w.@-]+)/g, (_, before, file) => {
  copy(file);
  return `${before}assets/${safe(file)}`;
});
if (fs.existsSync('dist/favicon.svg')) {
  fs.copyFileSync('dist/favicon.svg', path.join(out, 'favicon.svg'));
  html = html.replace('href="/favicon.svg"', 'href="favicon.svg"');
}
// Everything else on the site opens on the live site.
html = html.replace(/href="\/(?!\/)([^"]*)"/g, `href="${SITE}/$1"`);

fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`${out}: index.html and ${copied.size} file(s) in assets/`);
