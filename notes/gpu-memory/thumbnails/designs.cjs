// The six thumbnails: each a 1280 x 720 root <div> of plain markup with inline styles. img(name) gives a picture's address.
const BG = '#171614', FG = '#F2EEE5', OR = '#F0784F', MINT = '#6FD3A3', BLUE = '#74A6EA', PINK = '#D67FCC', AMBER = '#EDB24E';
const H = (px, extra = '') => `margin: 0; font-family: Anton, Impact, sans-serif; font-weight: 400; font-size: ${px}px; line-height: 0.98; letter-spacing: 0.01em; text-transform: uppercase; color: ${FG}; ${extra}`;
const root = (inner, extra = '') => `<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: ${BG}; ${extra}">\n${inner}\n</div>`;
const padlock = (w, style) => `<svg width="${w}" height="${Math.round(w * 1.25)}" viewBox="0 0 200 250" role="img" aria-label="Padlock" style="position: absolute; ${style}"><path d="M48 116 V80 a52 52 0 0 1 104 0 V116" fill="none" stroke="${FG}" stroke-width="27" stroke-linecap="round"/><rect x="12" y="106" width="176" height="136" rx="24" fill="${OR}"/><circle cx="100" cy="160" r="18" fill="${BG}"/><rect x="91" y="164" width="18" height="46" rx="8" fill="${BG}"/></svg>`;
const ring = (w, h, style, color = OR, sw = 7) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="position: absolute; ${style}"><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - sw}" ry="${h / 2 - sw}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="24 16" stroke-linecap="round"/></svg>`;
const cell = (fill, w = 44, h = 52) => `<div style="width: ${w}px; height: ${h}px; box-sizing: border-box; border: 2px solid #5A564D; border-radius: 6px; background: ${fill || '#26241F'}"></div>`;
const list = (cols, style = '') => `<div style="display: flex; gap: 5px; padding: 6px; border: 4px solid ${MINT}; border-radius: 12px; background: #1F1E1B; ${style}">${cols.map((c) => cell(c)).join('')}</div>`;

// a dashed curve from (x0,y0) to (x1,y1) by two control points, with a head at its end; coordinates in its own box
const arrow = (w, h, pts, color, style) => { const [x0, y0, ax, ay, bx, by, x1, y1] = pts, ang = Math.atan2(y1 - by, x1 - bx), c = Math.cos(ang), s = Math.sin(ang), hx = x1 + 30 * c, hy = y1 + 30 * s, L = 34, Wd = 22;
  const p = (dx, dy) => `${(hx + dx * c - dy * s).toFixed(1)},${(hy + dx * s + dy * c).toFixed(1)}`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="position: absolute; ${style}"><path d="M${x0} ${y0} C${ax} ${ay} ${bx} ${by} ${x1} ${y1}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="22 16"/><polygon points="${p(0, 0)} ${p(-L, -Wd)} ${p(-L, Wd)}" fill="${color}"/></svg>`; };
const box = (x, y, w, h, inner) => `<div style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; box-sizing: border-box; border: 4px solid #8A8477; border-radius: 18px; background: #1F1E1B; display: flex; align-items: center; justify-content: center; gap: 6px">${inner}</div>`;
const bigCell = (fill) => cell(fill, 54, 62);
const bigList = (cols, style = '') => `<div style="display: flex; gap: 6px; padding: 7px; border: 5px solid ${MINT}; border-radius: 14px; background: #1F1E1B; ${style}">${cols.map((c) => bigCell(c)).join('')}</div>`;

module.exports = (img) => [
  { file: 'Main', title: 'Locked, still broken', html: root(`
<img src="${img('castle-flicker-big')}" alt="A castle of colored glass bricks, its middle a noise of wrong colors" style="position: absolute; left: 572px; top: 108px; width: 750px">
${padlock(206, 'left: 838px; top: 354px; transform: rotate(-7deg); filter: drop-shadow(0 14px 22px rgba(0,0,0,0.6))')}
<h1 style="${H(164, 'position: absolute; left: 60px; top: 108px; text-shadow: 0 6px 30px rgba(0,0,0,0.6)')}">GPU<br>Memory<br><span style="color: ${OR}">Castle</span></h1>`) },

  { file: 'Split', title: 'Broken half, fixed half', html: root(`
<h1 style="${H(138, 'position: absolute; left: 0; top: 28px; width: 1280px; text-align: center')}">GPU Memory <span style="color: ${OR}">Castle</span></h1>
<img src="${img('castle-flicker-big')}" alt="The castle, flickering" style="position: absolute; left: 290px; top: 176px; width: 700px; clip-path: inset(0 50% 0 0)">
<img src="${img('castle-clean')}" alt="The castle, as it should look" style="position: absolute; left: 290px; top: 176px; width: 700px; clip-path: inset(0 0 0 50%)">
<div style="position: absolute; left: 637px; top: 192px; width: 0; height: 520px; border-left: 6px dashed ${FG}"></div>
<svg width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="Wrong" style="position: absolute; left: 122px; top: 372px"><path d="M30 30 L140 140 M140 30 L30 140" fill="none" stroke="${OR}" stroke-width="28" stroke-linecap="round"/></svg>
<svg width="190" height="170" viewBox="0 0 190 170" role="img" aria-label="Right" style="position: absolute; left: 990px; top: 372px"><path d="M26 92 L74 140 L164 32" fill="none" stroke="${MINT}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></svg>`) },

  { file: 'Foundations', title: 'The castle on its caches and memory', html: root(`
<h1 style="${H(150, 'position: absolute; left: 60px; top: 44px')}">GPU<br>Memory<br><span style="color: ${OR}">Castle</span></h1>
${box(60, 608, 1160, 96, Array.from({ length: 5 }, () => bigCell('')).join('') + bigList([BLUE, '', ''], 'margin: 0 4px') + Array.from({ length: 5 }, () => bigCell('')).join(''))}
<div style="position: absolute; left: 736px; top: 552px; width: 5px; height: 58px; background: #8A8477"></div>
<div style="position: absolute; left: 1056px; top: 552px; width: 5px; height: 58px; background: #8A8477"></div>
${box(596, 462, 290, 96, bigList([BLUE, '', '']))}
${box(916, 462, 290, 96, bigList(['', '', '']))}
<img src="${img('castle-side-solid')}" alt="The castle" style="position: absolute; left: 610px; top: 6px; width: 590px">
${ring(270, 170, 'left: 926px; top: 425px', OR, 8)}`) },

  { file: 'ButWhy', title: 'The stick figure wonders', html: root(`
<h1 style="${H(128, 'position: absolute; left: 0; top: 30px; width: 1280px; text-align: center')}">GPU Memory <span style="color: ${OR}">Castle</span></h1>
<img src="${img('castle-flicker-big')}" alt="The castle, flickering" style="position: absolute; left: 610px; top: 178px; width: 680px">
<img src="${img('figure')}" alt="A stick figure" style="position: absolute; left: 70px; top: 262px; height: 440px">
<svg width="370" height="270" viewBox="0 0 340 250" aria-hidden="true" style="position: absolute; left: 232px; top: 150px"><path d="M70 196 C28 196 14 150 48 132 C30 92 76 60 110 80 C124 34 196 30 214 72 C258 50 312 86 290 130 C330 148 318 200 270 198 Z" fill="#1F1E1B" stroke="${FG}" stroke-width="7" stroke-linejoin="round"/><circle cx="56" cy="228" r="11" fill="#1F1E1B" stroke="${FG}" stroke-width="6"/></svg>
<div style="position: absolute; left: 252px; top: 316px; width: 26px; height: 26px; box-sizing: border-box; border: 5px solid ${FG}; border-radius: 50%; background: #1F1E1B"></div>
<div style="${H(128, `position: absolute; left: 336px; top: 204px; color: ${OR}`)}">?!</div>`) },

  { file: 'OnePixel', title: 'Three threads, one pixel', html: root(`
<h1 style="${H(128, 'position: absolute; left: 0; top: 30px; width: 1280px; text-align: center')}">GPU Memory <span style="color: ${OR}">Castle</span></h1>
<img src="${img('castle-clean')}" alt="The castle" style="position: absolute; left: 560px; top: 168px; width: 700px">
<img src="${img('castle-flicker-big')}" alt="" style="position: absolute; left: 560px; top: 168px; width: 700px; clip-path: circle(74px at 343px 262px)">
${arrow(700, 520, [0, 62, 250, -10, 470, 60, 566, 196], BLUE, 'left: 232px; top: 190px')}
${arrow(700, 520, [0, 250, 200, 236, 400, 232, 556, 240], PINK, 'left: 232px; top: 190px')}
${arrow(700, 520, [0, 438, 250, 470, 470, 400, 572, 292], AMBER, 'left: 232px; top: 190px')}
<div style="position: absolute; left: 104px; top: 190px; width: 124px; height: 124px; border-radius: 26px; background: ${BLUE}"></div>
<div style="position: absolute; left: 104px; top: 378px; width: 124px; height: 124px; border-radius: 26px; background: ${PINK}"></div>
<div style="position: absolute; left: 104px; top: 566px; width: 124px; height: 124px; border-radius: 26px; background: ${AMBER}"></div>
${ring(176, 176, 'left: 815px; top: 342px; filter: drop-shadow(0 0 10px rgba(0,0,0,0.9))', FG, 9)}`) },

  { file: 'Cells', title: 'Memory, spelled in memory cells', html: root(`
<img src="${img('castle-solid')}" alt="The castle" style="position: absolute; left: 650px; top: 214px; width: 650px">
<h1 style="${H(190, 'position: absolute; left: 60px; top: 30px')}">GPU</h1>
<div style="position: absolute; left: 60px; top: 258px; display: flex; gap: 10px">${'MEMORY'.split('').map((ch) => `<div style="width: 122px; height: 170px; box-sizing: border-box; border: 5px solid ${MINT}; border-radius: 16px; background: #1F1E1B; display: flex; align-items: center; justify-content: center; ${H(138)}">${ch}</div>`).join('')}</div>
<div style="${H(190, `position: absolute; left: 60px; top: 470px; color: ${OR}; text-shadow: 0 6px 30px rgba(0,0,0,0.6)`)}">Castle</div>
${ring(200, 244, 'left: 417px; top: 221px', OR, 8)}`) },
];
