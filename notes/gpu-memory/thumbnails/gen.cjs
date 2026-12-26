// node gen.cjs: local previews of the six designs (out/<file>.html), and a sheet of all six
const fs = require('node:fs'); const designs = require('./designs.cjs')((n) => `../assets/${n}.png`);
const page = (d) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${d.title}</title><link href="https://fonts.googleapis.com/css2?family=Anton&display=block" rel="stylesheet"><style>body{margin:0;background:#000}</style></head><body>${d.html}</body></html>`;
for (const d of designs) fs.writeFileSync(`out/${d.file}.html`, page(d));
fs.writeFileSync('out/all.html', `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Anton&display=block" rel="stylesheet"><style>body{margin:0;background:#000;display:grid;grid-template-columns:repeat(2,1280px);gap:16px;padding:16px}</style></head><body>${designs.map((d) => d.html).join('\n')}</body></html>`);
console.log(designs.map((d) => d.file).join(' '));
