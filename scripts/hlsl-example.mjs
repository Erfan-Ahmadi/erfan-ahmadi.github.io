// Builds the HTML fragments that <HlslSpirv> shows, from plain-text specs.
// Usage: node scripts/hlsl-example.mjs <post slug> [example name]
// Specs live in notes/hlsl-examples/<slug>/<name>.txt and are written to the post's examples/<name>.html.
//
// A spec is a list of sections, each starting with an @ line:
//   @ce devsh             Compiler Explorer to open: "org" (godbolt.org, DXC trunk, the default) or "devsh" (godbolt.devsh.eu, Nabla's NSC).
//   @flags -T cs_6_8 ...  Compiler flags, when the defaults for that Compiler Explorer don't fit.
//   @pane HLSL            A code pane. Lines are numbered by where they are in @full, so they must match it exactly.
//                         "> " in front marks a focused line, a line of "..." is a fold.
//   @pane SPIR-V excerpt  The same, with a quiet note after the language. Lines written "code ## note" make it an annotated pane.
//   @sketch HLSL          A pane of simplified code that isn't taken from @full: no line numbers, nothing is checked.
//   @user HLSL Title      A sketch of what the reader writes, and
//   @impl HLSL Title      a sketch of what the library does with it. These are stacked, the user's on top and
//                         standing out, each under its title instead of its language.
//   @error                A compiler error, shown in a red verdict block.
//   @full                 The whole source the "Try it out yourself" link opens.
// In code, {{1:text}} links text to every other piece with key 1: hovering one lights up all of them.
import fs from 'node:fs';
import path from 'node:path';

const POSTS = 'src/content/posts';
const [slug, only] = process.argv.slice(2);
const folder = slug && fs.readdirSync(POSTS).find((f) => f.replace(/^\d{4}-\d{2}-\d{2}-/, '') === slug);
if (!folder) {
  console.error('Usage: node scripts/hlsl-example.mjs <post slug> [example name]');
  process.exit(1);
}
const specDir = path.join('notes/hlsl-examples', slug);
const outDir = path.join(POSTS, folder, 'examples');

const CE = {
  org: { flags: '-spirv -T cs_6_8 -E main -HV 202x -fspv-target-env=vulkan1.3' },
  devsh: {
    host: 'https://godbolt.devsh.eu',
    compiler: 'nsc_release_upstream',
    flags: '-spirv -Zpr -enable-16bit-types -fvk-use-scalar-layout -Wno-c++11-extensions -Wno-c++1z-extensions -Wno-c++14-extensions -Wno-gnu-static-float-init -Wno-local-type-template-args -HV 202x -fspv-target-env=vulkan1.3 -T cs_6_8 -E main',
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const span = (cls, s) => `<span class="${cls}">${esc(s)}</span>`;

const TYPES = /^(?:u?int(?:8|16|32|64)_t|float(?:16|32|64)_t|float|u?int|bool)(?:[1-4](?:x[1-4])?)?$|^(?:RW)?(?:StructuredBuffer|ByteAddressBuffer|Texture[123]D)$|^(?:ConstantBuffer|vector|matrix)$/;
const KEYWORDS = new Set('template typename struct class return void const static using namespace for if else while do break continue inout in out true false groupshared operator sizeof'.split(' '));

// One alternation per language; the group that matched names the token.
const HLSL = /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*")|(#\w+)|(\bvk::\w+)|(\b\d[\w.]*\b)|([A-Za-z_]\w*)/g;
const SPIRV = /(;.*$)|("(?:[^"\\]|\\.)*")|(\bOp[A-Z]\w*)/g;

function highlight(text, lang) {
  if (lang === 'spirv') {
    return esc(text).replace(/&quot;/g, '"').replace(SPIRV, (m, comment, string, op) => (comment ? `<span class="cm">${m}</span>` : string ? `<span class="str">${m}</span>` : `<span class="op">${op}</span>`));
  }
  let out = '';
  let last = 0;
  for (const m of text.matchAll(HLSL)) {
    out += esc(text.slice(last, m.index));
    last = m.index + m[0].length;
    const [all, comment, string, directive, attribute, number, word] = m;
    if (comment) out += span('cm', all);
    else if (string) out += span('str', all);
    else if (directive) out += span('kw', all);
    else if (attribute) out += span('at', all);
    else if (number) out += span('nu', all);
    else if (KEYWORDS.has(word)) out += span('kw', all);
    else if (TYPES.test(word)) out += span('ty', all);
    else out += esc(all);
  }
  return out + esc(text.slice(last));
}

// Highlights one line of code, turning {{key:text}} into linked spans.
function code(line, lang, hover) {
  return line
    .split(/(\{\{\w+:|\}\})/)
    .map((part) => {
      if (part === '}}') return '</span>';
      const open = part.match(/^\{\{(\w+):$/);
      return open ? `<span class="${hover ? 'hov ' : ''}lnk" data-k="${open[1]}">` : highlight(part, lang);
    })
    .join('');
}

const note = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

function pane({ label, lines, sketch, role }, full) {
  const [lang, ...rest] = label.split(' ');
  const kind = lang.toUpperCase().startsWith('SPIR') ? 'spirv' : 'hlsl';
  const title = rest.join(' ');
  // The bold first label is the language, or for a user / implementation pane its title.
  const labels = role ? [title, lang] : [lang, title];
  const head = `<div class="pane-label">${labels.filter(Boolean).map((l) => `<span>${esc(l)}</span>`).join('')}</div>`;
  if (lines.some((l) => l.includes(' ## '))) {
    const items = lines.map((l) => {
      if (l.trim() === '--') return '        <div class="gap"></div>';
      const [c, why] = l.split(' ## ');
      return `        <div class="item"><div class="cl">${code(c, kind, true)}</div>${why ? `<div class="why">${note(why)}</div>` : ''}</div>`;
    });
    return `${head}\n      <div class="acode">\n${items.join('\n')}\n      </div>`;
  }
  let from = 0;
  const rows = lines.map((raw) => {
    if (raw.trim() === '...') return '<div class="ln fold"><span class="no">⋮</span><span>…</span></div>';
    const focus = raw.startsWith('> ');
    const line = focus ? raw.slice(2) : raw;
    const plain = line.replace(/\{\{\w+:|\}\}/g, '');
    let no = '';
    if (full && !sketch) {
      const at = full.findIndex((f, i) => i >= from && f === plain);
      if (at < 0) throw new Error(`"${plain}" isn't a line of @full (or is out of order)`);
      from = at + 1;
      no = at + 1;
    }
    return `<div class="ln${focus ? ' focus' : ''}"><span class="no">${no}</span><span>${code(line, kind, kind === 'spirv') || ' '}</span></div>`;
  });
  return `${head}\n      <div class="lines${sketch ? ' plain' : ''}">\n${rows.join('\n')}\n      </div>`;
}

const TRY = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>';

function build(spec) {
  const sections = [];
  for (const line of spec.replace(/\r/g, '').split('\n')) {
    const m = line.match(/^@(\w+) ?(.*)$/);
    if (m) sections.push({ kind: m[1], arg: m[2].trim(), lines: [] });
    else if (sections.length) sections.at(-1).lines.push(line);
  }
  // Blank lines around a section's content are only there to make the spec readable.
  for (const s of sections) {
    while (s.lines.length && !s.lines[0].trim()) s.lines.shift();
    while (s.lines.length && !s.lines.at(-1).trim()) s.lines.pop();
  }
  const get = (kind) => sections.find((s) => s.kind === kind);
  const ce = CE[get('ce')?.arg || 'org'];
  if (!ce) throw new Error('@ce must be "org" or "devsh"');
  const full = get('full')?.lines;
  const shown = sections.filter((s) => ['pane', 'sketch', 'user', 'impl'].includes(s.kind));
  const roles = shown.map((s) => (s.kind === 'user' || s.kind === 'impl' ? s.kind : ''));
  const panes = shown.map((s, i) => pane({ label: s.arg, lines: s.lines, sketch: s.kind !== 'pane', role: roles[i] }, full));
  const errors = sections.filter((s) => s.kind === 'error');

  let html = '';
  if (panes.length) {
    const attrs = [`data-flags="${esc(get('flags')?.arg || ce.flags)}"`];
    if (ce.host) attrs.push(`data-ce="${ce.host}"`, `data-compiler="${ce.compiler}"`);
    html += `<div class="example" ${attrs.join(' ')}>\n`;
    html += roles.some(Boolean)
      ? `  <div class="stack">\n${panes.map((p, i) => `    <div class="pane ${roles[i]}">\n      ${p}\n    </div>`).join('\n')}\n  </div>\n`
      : panes.length > 1
      ? `  <div class="duo bleed">\n${panes.map((p) => `    <div class="pane">\n      ${p}\n    </div>`).join('\n')}\n  </div>\n`
      : `  <div class="pane bleed">\n      ${panes[0]}\n  </div>\n`;
    if (full) {
      html += `  <p class="try"><a class="try-btn try-link" href="${ce.host ?? 'https://godbolt.org'}/" target="_blank" rel="noopener">${TRY}Try it out yourself</a></p>\n`;
      html += `  <script type="text/plain" class="full-src">\n${full.join('\n')}\n</script>\n`;
    }
    html += '</div>\n';
  }
  for (const e of errors) {
    html += `<div class="verdicts">\n  <div class="verdict bad">\n    <span class="vmark" role="img" aria-label="Error">✕</span>\n    <div class="vbody">\n      <pre class="vcode verr">${esc(e.lines.join('\n'))}</pre>\n    </div>\n  </div>\n</div>\n`;
  }
  return html;
}

fs.mkdirSync(outDir, { recursive: true });
for (const file of fs.readdirSync(specDir).filter((f) => f.endsWith('.txt'))) {
  const name = file.replace(/\.txt$/, '');
  if (only && only !== name) continue;
  try {
    fs.writeFileSync(path.join(outDir, `${name}.html`), build(fs.readFileSync(path.join(specDir, file), 'utf8')));
    console.log(`${path.join(outDir, `${name}.html`)}`);
  } catch (e) {
    console.error(`${file}: ${e.message}`);
    process.exitCode = 1;
  }
}
