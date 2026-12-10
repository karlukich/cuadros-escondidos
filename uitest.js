// node uitest.js: el juego completo (armazón + juego) en el simulador: ganar por mundos, arrastre real, X, pista, pistas escondidas,
// zoom y paneo, perder por corazones (menos en Difícil) y por tiempo, diario, medallas.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('cuadros'));
const G = H.GAME, D = () => G.dbg();
function solveAll() { const { lv } = D(); lv.sol.forEach((v, i) => { if (v && D().g.board[i] < 0) { G.setTool(v); G.put(i, v) } }) }
function win(level) { H.play(level); solveAll(); return H.ended() && H.endTitle() }

// ganar en todos los mundos, jefes y sin fin
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { const t = win(l); chk(t && !/Casi|Sin|Ups|acabó/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['cuadros.p.Ana.max']) === 351, 'max avanza');
chk(JSON.parse(H.store['cuadros.p.Ana.stars'])['31'] === 3, 'tres estrellas sin fallos ni pistas');

// un nivel entero con el dedo: arrastrar cada tramo de cada fila (pointerdown / pointermove / pointerup sobre el svg)
const at = (r, c, id = 1) => { const { L, pan } = D(); return { clientX: L.gw + pan[0] + (c + .5) * L.cs, clientY: L.gh + pan[1] + (r + .5) * L.cs, pointerId: id } };
const swipe = (a, b, id = 1) => { const s = G.svg(); s.dispatch('pointerdown', at(...a, id)); s.dispatch('pointermove', at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, id)); s.dispatch('pointermove', at(...b, id)); s.dispatch('pointerup', at(...b, id)) };
H.play(40); {
  const { lv } = D(); chk(lv.k === 1 && !D().L.needZoom && D().L.cs >= 28, 'nivel 40: un color, sin zoom, casillas grandes');
  for (let r = 0; r < lv.R; r++) { let c = 0; for (const [n] of lv.rowClues[r]) { while (!lv.sol[r * lv.C + c]) c++; if (!H.ended()) swipe([r, c], [r, c + n - 1]); c += n } }
  chk(D().errors === 0 && H.ended() && /Perfecto|Impecable|De diez|Bordado|Fantástico/.test(H.endTitle()), 'ganar arrastrando: ' + H.endTitle());
}
// arrastrar en columna, X con el botón, error con la X y el arrastre se para en el primer error
H.play(41); {
  const { lv } = D(), col = lv.colClues.findIndex(c => c.length && c[0][0] >= 2), r0 = lv.sol.findIndex((v, i) => v && i % lv.C === col) / lv.C | 0;
  swipe([r0, col], [r0 + lv.colClues[col][0][0] - 1, col]);
  chk(Array.from({ length: lv.colClues[col][0][0] }, (_, k) => D().g.board[(r0 + k) * lv.C + col]).every(v => v === 1) && !D().errors, 'arrastre en columna');
  G.tools()[lv.k].dispatch('click'); chk(D().tool === 0, 'botón X');
  const e = lv.sol.findIndex((v, i) => !v && D().g.board[i] < 0), f = lv.sol.findIndex((v, i) => v && D().g.board[i] < 0);
  G.put(e, 0); chk(D().g.board[e] === 0 && !D().errors, 'X bien puesta');
  const lives = D().lives; G.put(f, 0); chk(D().errors === 1 && D().lives === lives - 1 && D().g.board[f] === 1, 'X mal puesta: corazón y se corrige');
  G.setTool(1); const r = lv.rowClues.findIndex((c, r) => { const row = lv.sol.slice(r * lv.C, (r + 1) * lv.C); return row.filter(v => !v).length >= 2 && row.some((v, c) => !v && D().g.board[r * lv.C + c] < 0) });
  if (r >= 0) { const before = D().errors; swipe([r, 0], [r, lv.C - 1]); chk(D().errors - before <= 1, 'un arrastre cuesta como mucho un corazón') }
}
// pista: gasta una, pone bien una casilla deducible y baja a dos estrellas
H.play(5); { const before = +H.$('hints').textContent; const set0 = D().g.board.filter(v => v >= 0).length; H.click('bAction');
  chk(+H.$('hints').textContent === before - 1 && D().hintsUsed === 1 && D().errors === 0 && D().g.board.filter(v => v >= 0).length > set0, 'pista gasta una y pone casilla');
  solveAll(); chk(/Muy bien|Qué bien|Bien hecho|Genial/.test(H.endTitle()), 'con pista, dos estrellas: ' + H.endTitle()) }
// pistas escondidas (mundo 5): se ven como «?» y se destapan al rellenar bien una casilla de su línea
H.play(122); { const { lv, g } = D(), r = lv.hidRows.find(r => !g.rev.rows[r]);
  if (r == null) chk(lv.hidCols.length, 'hay pistas escondidas'); else {
    const i = lv.sol.findIndex((v, i) => v && Math.floor(i / lv.C) === r && g.board[i] < 0); G.setTool(lv.sol[i]); G.put(i, lv.sol[i]); chk(D().g.rev.rows[r], 'destapar fila') } }
// dos colores (mundo 4): rellenar con el color equivocado es un error
H.play(92); { const { lv } = D(); chk(lv.k === 2, 'dos colores'); const i = lv.sol.findIndex((v, i) => v === 1 && D().g.board[i] < 0); G.setTool(2); G.put(i, 2); chk(D().errors === 1 && D().g.board[i] === 1, 'color equivocado') }
// zoom y paneo (jefe del mundo 8, 15×15)
H.play(240); {
  const { L, lv } = D(); chk(L.needZoom && L.zoomed && L.cs >= 28 && lv.C === 15, `zoom en tablero grande ${L.cs}px ${lv.C}`);
  const s = G.svg(), p0 = D().pan.slice(); s.dispatch('pointerdown', { clientX: 5, clientY: L.gh + 100, pointerId: 2 }); s.dispatch('pointermove', { clientX: 5, clientY: L.gh - 100, pointerId: 2 }); s.dispatch('pointerup', { clientX: 5, clientY: 0, pointerId: 2 });
  chk(D().pan[1] < p0[1] && D().g.board.every((v, i) => v < 0 || lv.gifts.includes(i) || v === 0), 'paneo desde las pistas sin pintar');
  swipe([lv.R - 1, lv.C - 1], [lv.R - 1, lv.C - 1]); chk(D().g.board[lv.R * lv.C - 1] >= 0, 'toque tras paneo cae en la última casilla');
  G.tools().at(-1).dispatch('click'); chk(!D().L.zoomed, 'ver todo');
  const n = D().g.board.filter(v => v >= 0).length; s.dispatch('pointerdown', at(3, 3)); s.dispatch('pointerup', at(3, 3));
  chk(D().L.zoomed && D().g.board.filter(v => v >= 0).length === n, 'tocar en vista entera acerca sin pintar');
  solveAll(); chk(H.ended() && !/Ups|acabó/.test(H.endTitle()), 'ganar jefe con zoom: ' + H.endTitle());
}
// perder por tiempo (mundo 6: reloj)
H.play(155); chk(H.$('meter').innerHTML.includes('Segundos'), 'hay reloj'); H.tick(5000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// perder por corazones: Fácil 5, Difícil 3
function loseAll(h) { const g = h.GAME, { lv } = g.dbg(); for (let i = 0; i < lv.sol.length && !h.ended(); i++) if (g.dbg().g.board[i] < 0) { g.setTool(lv.sol[i] ? 0 : 1); g.put(i, lv.sol[i] ? 0 : 1) } return g.dbg().errors }
H.play(20); chk(loseAll(H) === 5 && H.endTitle() === '¡Ups! Sin vidas', 'perder en Fácil con 5 fallos: ' + H.endTitle());
{ const H2 = load(__dirname, load.preset('cuadros', 'dificil')); H2.play(20); chk(loseAll(H2) === 3 && H2.endTitle() === '¡Ups! Sin vidas', 'perder en Difícil con 3 fallos') }

// reto diario y medallas
H.play(10, true); chk(H.$('lvl').textContent === 'Diario', 'diario'); solveAll();
chk(JSON.parse(H.store['cuadros.p.Ana.days']).length === 1, 'racha diaria');
const medals = JSON.parse(H.store['cuadros.p.Ana.medals']);
chk(medals.includes('first') && medals.includes('w10'), 'medallas: ' + medals);
const stats = JSON.parse(H.store['cuadros.p.Ana.stats']); chk(stats.cells > 100 && stats.pics >= 14 && stats.lines > 0, 'estadísticas ' + JSON.stringify(stats));
H.click('iExtras'); chk(H.$('mExtras').classList.contains('open'), 'extras');
H.store['cuadros.p.Ana.max'] = '351'; H.click('bLevels'); for (let w = 0; w < 12; w++) H.click('mNext'); chk(H.$('mapTitle').textContent.includes('Sin final') || H.$('mapTitle').textContent.includes('sin Fin'), 'mapa sin fin: ' + H.$('mapTitle').textContent);
chk(Object.keys(H.store).every(k => (k.startsWith('cuadros.') || k === 'juegos.current')), 'solo claves cuadros.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
