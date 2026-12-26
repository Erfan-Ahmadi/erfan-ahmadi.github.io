// node dc.cjs <root>: the six designs as artboards of the design canvas (project/*.dc.html) and its index
const fs = require('node:fs'); const path = require('node:path'); const root = process.argv[2];
const BLOB = { 'castle-flicker-big': '/_blob/93f512949d10eb7b3b6451b159343f2f', 'castle-clean': '/_blob/7aed97abecf5aa59a034665dba3c08c1', 'castle-solid': '/_blob/7b763290d1fc431c35d067adcbe68339', 'castle-side-solid': '/_blob/3d0918a8ffae54a433d7b615af6d1fe5', figure: '/_blob/d356794664e31270f4f1afc744f0ee0e' };
const designs = require('./designs.cjs')((n) => { if (!BLOB[n]) throw new Error('no upload for ' + n); return BLOB[n]; });
const page = (d) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${d.title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Anton&display=swap" rel="stylesheet">
<style>
body{margin:0}
</style>
</helmet>
${d.html}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":720}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
const boards = {}, order = [];
designs.forEach((d, i) => { const f = d.file + '.dc.html'; fs.writeFileSync(path.join(root, 'project', f), page(d)); boards[f] = { x: (i % 3) * 1360, y: Math.floor(i / 3) * 840, w: 1280, h: 720, title: `${i + 1}. ${d.title}` }; order.push(f); });
const index = { v: 3, createdOnFiles: { v: 1, at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') }, title: 'GPU memory video thumbnails', launch: { view: 'canvas' }, pages: [], boards, order, notes: { head: { x: 0, y: -300, text: 'GPU memory video: six thumbnails', kind: 'title1', maxW: 4000 } }, designSystems: [] };
fs.writeFileSync(path.join(root, 'project', 'canvas.json'), JSON.stringify(index, null, 1));
console.log(order.join(' '), '|', fs.readdirSync(path.join(root, 'project')).map((f) => f + ' ' + fs.statSync(path.join(root, 'project', f)).size).join(', '));
