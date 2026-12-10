// Casillas con Sorpresa: tablero, pistas, arrastre, zoom y paneo. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg';
const GLYPH = ['', '', '<circle cx=".5" cy=".5" r=".13" class="gl"/>', '<path d="M.5 .33L.67 .5 .5 .67 .33 .5z" class="gl"/>']; // forma extra para el 2.º y 3.er color
let lv, g, L, px = 0, py = 0, zoom = true, tool = 1, lives = 0, hints = 0, hintsUsed = 0, errors = 0, lastHint = -1, over = false, endT = 0, ink = '#5B3E8E', W = 360, H = 470;
let wrap, bar, svgEl, gridG, rowsG, colsG, vps = [], drag = null, toolBtns = [];

const el = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); return e };
const inkOf = v => lv.k === 1 ? ink : lv.inks[v - 1];
const light = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 255000 > .62 };

function renderGrid() {
  let s = '';
  for (let i = 0; i < lv.R * lv.C; i++) {
    const r = Math.floor(i / lv.C), c = i % lv.C, v = g.board[i], tr = `transform="translate(${c} ${r})"`;
    if (over) { const ch = lv.pic[i]; s += ch === '.' ? '' : `<rect class="pic" ${tr} width="1" height="1" style="fill:${PAL[ch]}"/>`; continue }
    s += v > 0 ? `<g ${tr}><rect class="f" width="1" height="1" style="fill:${inkOf(v)}"/>${lv.k > 1 ? GLYPH[v] : ''}</g>`
      : `<g ${tr}><rect class="u" width="1" height="1"/>${v === 0 ? '<path class="x" d="M.3 .3L.7 .7M.7 .3L.3 .7"/>' : ''}</g>`;
    if (lv.gifts.includes(i)) s += `<circle class="gift" cx="${c + .82}" cy="${r + .18}" r=".07"/>`;
    if (i === lastHint) s += `<rect class="hintc" x="${c + .06}" y="${r + .06}" width=".88" height=".88" rx=".12"/>`;
  }
  if (!over) { let d = ''; for (let c = 5; c < lv.C; c += 5) d += `M${c} 0V${lv.R}`; for (let r = 5; r < lv.R; r += 5) d += `M0 ${r}H${lv.C}`;
    s += `<path class="g5" d="${d}"/><rect class="edge" width="${lv.C}" height="${lv.R}"/>` }
  gridG.innerHTML = s;
}
function clueHTML(cl, x, y, hid) {
  if (hid) return `<text class="n hid" x="${x}" y="${y}">?</text>`;
  if (lv.k === 1) return `<text class="n" x="${x}" y="${y}">${cl[0]}</text>`;
  const c = inkOf(cl[1]), sz = L.q * .86;
  return `<rect class="chip" x="${x - sz / 2}" y="${y - sz / 2}" width="${sz}" height="${sz}" rx="${sz * [0, .28, .5, .08][cl[1]]}" style="fill:${c}"/><text class="n" x="${x}" y="${y}" style="fill:${light(c) ? '#3B1F3F' : '#fff'}">${cl[0]}</text>`;
}
function renderClues() {
  const { cs, q, gw, gh } = L, fs = `style="font-size:${Math.min(q * .7, 15).toFixed(1)}px"`;
  rowsG.innerHTML = lv.rowClues.map((cl, r) => { const y = (r + .5) * cs, hid = !g.rev.rows[r], list = cl.length ? cl : [[0, 1]];
    return `<g class="line${g.doneRows[r] ? ' done' : ''}" ${fs}>` + (hid ? clueHTML(0, gw - 4 - q / 2, y, true) : list.map((k, j) => clueHTML(k, gw - 4 - (list.length - j - .5) * q, y)).join('')) + '</g>' }).join('');
  colsG.innerHTML = lv.colClues.map((cl, c) => { const x = (c + .5) * cs, hid = !g.rev.cols[c], list = cl.length ? cl : [[0, 1]];
    return `<g class="line${g.doneCols[c] ? ' done' : ''}" ${fs}>` + (hid ? clueHTML(0, x, gh - 4 - q / 2, true) : list.map((k, j) => clueHTML(k, x, gh - 4 - (list.length - j - .5) * q)).join('')) + '</g>' }).join('');
}
function place() {
  gridG.setAttribute('transform', `translate(${px} ${py}) scale(${L.cs})`);
  rowsG.setAttribute('transform', `translate(0 ${py})`); colsG.setAttribute('transform', `translate(${px} 0)`);
}
function relayout(keepCenter) {
  L = layout(lv, W, H, zoom);
  if (!L.zoomed) px = py = 0; else if (keepCenter) [px, py] = [L.vw / 2 - keepCenter[1] * L.cs, L.vh / 2 - keepCenter[0] * L.cs];
  [px, py] = clampPan(L, px, py);
  const [gv, rv, cv] = vps; svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
  for (const [v, x, y, w, h] of [[gv, L.gw, L.gh, L.vw, L.vh], [rv, 0, L.gh, L.gw, L.vh], [cv, L.gw, 0, L.vw, L.gh]])
    for (const [k, n] of [['x', x], ['y', y], ['width', w], ['height', h]]) v.setAttribute(k, Math.max(0, n));
  renderGrid(); renderClues(); place(); drawBar();
}
function drawBar() {
  const swatch = v => `<svg viewBox="0 0 1 1" aria-hidden="true"><rect width="1" height="1" rx=".2" style="fill:${inkOf(v)}"/>${lv.k > 1 ? GLYPH[v] : ''}</svg>`;
  const items = [...Array.from({ length: lv.k }, (_, i) => [i + 1, swatch(i + 1) + (lv.k === 1 ? 'Rellenar' : ''), lv.k === 1 ? 'Rellenar' : `Rellenar con el color ${i + 1}`]),
    [0, '<svg viewBox="0 0 1 1" aria-hidden="true"><path class="x" d="M.2 .2L.8 .8M.8 .2L.2 .8"/></svg>' + (lv.k === 1 ? 'Marcar' : ''), 'Marcar casilla vacía con una X']];
  if (L.needZoom) items.push(['z', `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>${L.zoomed ? '<path d="M7 10h6"/>' : '<path d="M7 10h6M10 7v6"/>'}</svg>${L.zoomed ? 'Ver todo' : 'Acercar'}`, L.zoomed ? 'Ver el dibujo entero' : 'Acercar el tablero']);
  bar.innerHTML = ''; toolBtns = items.map(([v, html, label]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tool' + (v === 'z' ? ' zoom' : '');
    b.innerHTML = html; b.setAttribute('aria-label', label); if (v !== 'z') b.setAttribute('aria-pressed', String(v === tool));
    b.addEventListener('click', () => v === 'z' ? toggleZoom() : setTool(v)); bar.appendChild(b); return b });
}
function setTool(v) { tool = v; S.sfx('tap'); toolBtns.forEach((b, i) => i <= lv.k && b.setAttribute('aria-pressed', String((i < lv.k ? i + 1 : 0) === v))) }
function toggleZoom() { const c = [(L.vh / 2 - py) / L.cs, (L.vw / 2 - px) / L.cs]; zoom = !L.zoomed; S.sfx('spin'); relayout(L.zoomed ? null : c) }

const counts = () => { let n = 0, t = 0; lv.sol.forEach((v, i) => { if (v) { t++; if (g.board[i] > 0) n++ } }); return [n, t] };
function hud(lost) { const [n, t] = counts(); S.hud({ lives, maxLives: lv.lives, lost, progress: n / t, count: `${n}/${t}`, badge: hints, actionOff: !hints || over }) }
// pone una casilla (lo usan el dedo, la pista y las pruebas). Devuelve false si fue un error (el arrastre se para).
function put(i, v) {
  if (over || S.done) return false;
  const res = move(g, i, v); if (res.k === 'skip') return true;
  if (res.k === 'err') {
    errors++; lives--; S.sfx('bump'); S.buzz([20, 30, 20]); S.shake(); lastHint = -1;
    if (lives <= 0) { renderGrid(); renderClues(); hud(true); S.end(false, { why: 'lives', sub: 'Si no lo ves claro, usa la X para apuntar las casillas vacías o pide una pista.' }); return false }
    S.tip(`Esa casilla ${lv.sol[i] ? 'iba rellena' : 'iba vacía'}. Te ${lives === 1 ? 'queda 1 corazón' : `quedan ${lives} corazones`}.`);
  } else { if (v > 0) S.stat('cells'); S.sfx(v > 0 ? 'tap' : 'soft'); S.buzz(5) }
  if (res.rows.length || res.cols.length) { S.sfx('clear'); S.stat('lines', res.rows.length + res.cols.length) }
  if (res.revealed.length) { S.sfx('pop'); S.tip('¡Se ha destapado un número!') }
  renderGrid(); renderClues(); hud(res.k === 'err');
  if (g.won) win();
  return res.k !== 'err';
}
function win() {
  over = true; S.stat('pics'); drag = null; renderGrid(); hud(); S.sfx('pop'); S.tip(`¡Es ${lv.name}!`);
  const m = errors + hintsUsed, stars = m === 0 ? 3 : m <= 2 ? 2 : 1, name = lv.name[0].toUpperCase() + lv.name.slice(1);
  const extra = [errors && `${errors} ${errors === 1 ? 'fallo' : 'fallos'}`, hintsUsed && `${hintsUsed} ${hintsUsed === 1 ? 'pista' : 'pistas'}`].filter(Boolean).join(' y ');
  endT = setTimeout(() => S.end(true, { stars, sub: `${name}${extra ? `, con ${extra}` : ''}.` }), S.reduce ? 200 : 900);
}
function hint() {
  if (!hints || over || S.done) return;
  const i = hintCell(g); if (i < 0) return;
  hints--; hintsUsed++; lastHint = i; S.sfx('pop');
  if (L.zoomed) relayout([Math.floor(i / lv.C) + .5, i % lv.C + .5]);
  S.tip('Esta casilla sale de los números de su fila y su columna.'); put(i, lv.sol[i]);
}

// ---------- dedo: rellenar arrastrando en línea recta, mover el tablero desde las pistas, tocar para acercar ----------
function local(e) { const r = svgEl.getBoundingClientRect(); return [(e.clientX - r.left) * W / (r.width || W), (e.clientY - r.top) * H / (r.height || H)] }
function stroke(r, c) { // aplica la herramienta desde la casilla de salida hasta (r, c), en la fila o columna fijada
  const d = drag; if (!d.dir && (r !== d.r || c !== d.c)) d.dir = Math.abs(r - d.r) > Math.abs(c - d.c) ? 'v' : 'h';
  if (!d.dir) return; const t = d.dir === 'h' ? c - d.c : r - d.r, s = Math.sign(t);
  for (let k = s; k !== t + s && !d.stop; k += s) { const rr = d.dir === 'v' ? d.r + k : d.r, cc = d.dir === 'h' ? d.c + k : d.c;
    if (rr < 0 || cc < 0 || rr >= lv.R || cc >= lv.C) break; if (!put(rr * lv.C + cc, d.tool)) d.stop = true }
}
function listen() {
  svgEl.addEventListener('pointerdown', e => {
    if (over || S.done || drag) return; e.preventDefault();
    const box = svgEl.getBoundingClientRect(); if (box.width > 50 && (Math.abs(box.width - W) > 1 || Math.abs(box.height - H) > 1)) { W = box.width; H = box.height; relayout() } // giro de pantalla, barra que cambia…
    const [x, y] = local(e), h = hit(L, px, py, x, y);
    try { svgEl.setPointerCapture(e.pointerId) } catch {}
    if (h.zone !== 'grid') { if (L.zoomed) drag = { id: e.pointerId, pan: [x, y] }; return }
    if (h.r < 0 || h.c < 0 || h.r >= lv.R || h.c >= lv.C) return;
    if (L.needZoom && !L.zoomed) { zoom = true; S.sfx('spin'); return relayout([h.r + .5, h.c + .5]) }
    drag = { id: e.pointerId, r: h.r, c: h.c, tool, dir: null, stop: false };
    if (!put(h.r * lv.C + h.c, tool)) drag.stop = true;
  });
  svgEl.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const [x, y] = local(e);
    if (drag.pan) { [px, py] = clampPan(L, px + x - drag.pan[0], py + y - drag.pan[1]); drag.pan = [x, y]; return place() }
    if (drag.stop) return;
    stroke(Math.max(-1, Math.min(lv.R, Math.floor((y - L.gh - py) / L.cs))), Math.max(-1, Math.min(lv.C, Math.floor((x - L.gw - px) / L.cs))));
  });
  const stop = e => { if (drag && e.pointerId === drag.id) drag = null };
  svgEl.addEventListener('pointerup', stop); svgEl.addEventListener('pointercancel', stop);
}

return {
  key: 'cuadros', title: 'Casillas con Sorpresa', logo: 'Casillas con<br>Sorpresa', tagline: 'Rellena casillas con los números y descubre el dibujo',
  worldLen: WORLD_LEN, dailyLevel: 140,
  firstTip: 'Cada número dice cuántas casillas seguidas van rellenas en su fila o columna. Arrastra el dedo para rellenar varias y marca con la X las que van vacías.',
  modeInfo: { facil: '5 corazones · 3 pistas', medio: '4 corazones · 2 pistas', dificil: '3 corazones · 1 pista' },
  actionLabel: 'Pista',
  stats: [{ key: 'cells', label: 'casillas rellenas' }, { key: 'lines', label: 'líneas completas' }, { key: 'pics', label: 'dibujos descubiertos' }],
  medals: [
    { id: 'c1k', name: 'Pincel fino', desc: 'Rellena 1.000 casillas', ok: s => s.cells >= 1000 },
    { id: 'c10k', name: 'Mano maestra', desc: 'Rellena 10.000 casillas', ok: s => s.cells >= 10000 },
    { id: 'p50', name: 'Galería', desc: 'Descubre 50 dibujos', ok: s => s.pics >= 50 },
    { id: 'p300', name: 'Museo entero', desc: 'Descubre 300 dibujos', ok: s => s.pics >= 300 },
  ],
  skins: [
    { id: 'lavanda', name: 'Lavanda', colors: ['#6C4BC9', '#E8434B', '#B197FC', '#FFD43B', '#F783AC'], need: null },
    { id: 'tinta', name: 'Tinta china', colors: ['#2B2D42', '#D90429', '#8D99AE', '#EDF2F4', '#EF233C'], need: { stars: 30 } },
    { id: 'bosque', name: 'Bosque', colors: ['#2B8A3E', '#C92A2A', '#69DB7C', '#FFD43B', '#A0612B'], need: { stars: 100 } },
    { id: 'mar', name: 'Mar', colors: ['#1971C2', '#E8590C', '#74C0FC', '#99E9F2', '#FFD43B'], need: { medal: 'd7' } },
    { id: 'fresa', name: 'Fresa', colors: ['#D6336C', '#5C940D', '#FAA2C1', '#FFE3E3', '#FFD43B'], need: { medal: 'w5' } },
    { id: 'oro', name: 'Oro', colors: ['#B07A00', '#7048E8', '#FFD43B', '#FFF3BF', '#F08C00'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><g fill="${c}">${[[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [2, 4]].map(([x, y]) => `<rect x="${5 + x * 6}" y="${6 + y * 6}" width="5.4" height="5.4" rx="1"/>`).join('')}</g></svg>`,
  build(ctx) {
    lv = makeLevel(ctx.level, ctx.mode, ctx.seed, ctx.daily); g = newGame(lv);
    lives = lv.lives; hints = ctx.daily ? 2 : lv.hints; hintsUsed = 0; errors = 0; lastHint = -1; over = false; drag = null; tool = 1; zoom = true; px = py = 0;
    clearTimeout(endT); ink = S.skin().colors[0];
    ctx.el.innerHTML = '';
    wrap = document.createElement('div'); wrap.className = 'cuadros';
    bar = document.createElement('div'); bar.className = 'tools'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Herramientas');
    svgEl = el('svg', 'grid'); svgEl.setAttribute('role', 'img'); svgEl.setAttribute('aria-label', `Cuadro de ${lv.R} filas y ${lv.C} columnas`);
    vps = [el('svg', 'vp'), el('svg', 'vp'), el('svg', 'vp')]; gridG = el('g', 'cells'); rowsG = el('g', 'clues rows'); colsG = el('g', 'clues cols');
    vps[0].appendChild(gridG); vps[1].appendChild(rowsG); vps[2].appendChild(colsG); vps.forEach(v => svgEl.appendChild(v));
    wrap.appendChild(bar); wrap.appendChild(svgEl); ctx.el.appendChild(wrap);
    const r = svgEl.getBoundingClientRect(); W = r.width > 50 ? r.width : ctx.width || 360; H = r.height > 50 ? r.height : (ctx.height || 520) - 60;
    L = layout(lv, W, H, zoom); relayout(); listen(); hud();
    return { seconds: lv.seconds, tip: L.needZoom && (ctx.daily || (ctx.level - 1) % 30 >= 3) ? 'Tablero grande: arrastra los números del borde para moverte; «Ver todo» lo enseña entero.' : undefined };
  },
  action: hint,
  skin(k) { ink = k.colors[0]; if (lv && gridG) { renderGrid(); renderClues(); drawBar() } },
  leave() { drag = null; clearTimeout(endT) },
  // SOLO para uitest.js
  dbg: () => ({ lv, g, lives, hints, hintsUsed, errors, tool, L, pan: [px, py], over }), put, setTool, svg: () => svgEl, tools: () => toolBtns,
};
})();
