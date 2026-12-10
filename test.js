// node test.js: cada nivel muestreado tiene solución única y se resuelve por lógica sin adivinar (solucionador línea a línea),
// el bot lo gana con las mismas funciones que la interfaz (move + hintCell) sin un solo error, y cada regla de mundo existe.
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = '';
const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
// bot: pide la casilla deducible y la pone bien; nunca debe quedarse sin deducción antes de ganar
function botWins(lv) {
  const g = E.newGame(lv);
  for (let n = 0; n < lv.R * lv.C + 1 && !g.won; n++) { const i = E.hintCell(g); if (i < 0) return false; if (E.move(g, i, lv.sol[i]).k !== 'ok') return false }
  return g.won;
}
// solución única: el solucionador completo (con pistas escondidas que se destapan) llega a la solución desde las casillas de regalo
const seen = new Set();
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of [...Array.from({ length: 45 }, (_, i) => 1 + i * 7), 2, 3, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 301, 330, 450]) {
    const t = Date.now(), lv = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    seen.add(lv.name);
    chk(E.logicSolvable(lv), `lógica ${mode} ${l}`);
    chk(botWins(lv), `bot ${mode} ${l}`);
    chk(Math.max(lv.R, lv.C) <= (lv.spec.boss ? 15 : 12), `tamaño ${mode} ${l}`);
  }
// reto diario: semillas de fecha
for (let s = 20260101; s < 20260131; s++) { const t = Date.now(), lv = E.makeLevel(140, 'medio', s, true), ms = Date.now() - t;
  if (ms > worst) { worst = ms; worstAt = 'diario ' + s } chk(botWins(lv), 'diario ' + s) }
chk(worst < 300, `generación lenta: ${worst}ms`);

// solucionador de línea: casos a mano
const L = (clue, n) => [...E.lineSolve(clue, new Uint8Array(n).fill(3))].map(m => m === 1 ? '.' : m === 2 ? '#' : '?').join('');
chk(L([[3, 1]], 4) === '?##?', 'línea 3 en 4: ' + L([[3, 1]], 4));
chk(L([[2, 1], [1, 1]], 4) === '##.#', 'línea 2 1 en 4');
chk(E.lineSolve([[2, 1]], Uint8Array.from([2, 1, 3])) === null, 'contradicción');
{ const r = E.lineSolve([[2, 1], [1, 2]], new Uint8Array(3).fill(7)); chk(r[0] === 2 && r[1] === 2 && r[2] === 4, 'dos colores pegados sin hueco') }
// un dibujo ambiguo (dos soluciones) no se da por resuelto
{ const lv = E.puzzleOf(['x', ['r.', '.r']], 1, false); lv.gifts = []; lv.hidRows = []; lv.hidCols = []; chk(!E.logicSolvable(lv), 'ambiguo detectado') }

// reglas de cada mundo (news en worlds.js): existen de verdad
const lvAt = (l, m = 'facil') => E.makeLevel(l, m, l * 7919);
chk(Math.max(...[1, 5, 9, 13].map(l => lvAt(l).R)) <= 7 && Math.max(...[52, 55, 58].map(l => Math.max(lvAt(l).R, lvAt(l).C))) >= 10, 'mundo 2: más grandes');
chk([61, 65, 70].every(l => lvAt(l).gifts.length > 0) && [1, 31].every(l => !lvAt(l).gifts.length), 'mundo 3: regalos');
chk(lvAt(91).k === 2 && lvAt(61).k === 1, 'mundo 4: dos colores');
chk(lvAt(121).hidRows.length + lvAt(121).hidCols.length > 0 && !lvAt(91).hidRows.length, 'mundo 5: pistas escondidas');
chk(lvAt(151).seconds > 0 && !lvAt(121).seconds, 'mundo 6: reloj');
chk(lvAt(181).k === 3, 'mundo 7: tres colores');
chk(lvAt(215).R >= 12 || lvAt(215).C >= 12, 'mundo 8: gigantes');
chk(lvAt(241).lives === lvAt(211).lives - 1, 'mundo 9: menos corazones');
const side = lv => Math.max(lv.R, lv.C); chk(side(lvAt(30)) > side(lvAt(28)) && side(lvAt(300)) === 15, 'jefe más grande');
chk(lvAt(50, 'dificil').lives < lvAt(50).lives && lvAt(50, 'dificil').hints < lvAt(50).hints, 'modos');
// pista escondida: se destapa al rellenar bien una casilla de su línea
{ const lv = lvAt(121), g = E.newGame(lv), r = lv.hidRows.find(r => !g.rev.rows[r]);
  if (r != null) { const i = lv.sol.findIndex((v, i) => v && Math.floor(i / lv.C) === r && g.board[i] < 0); E.move(g, i, lv.sol[i]); chk(g.rev.rows[r], 'destapar') } else chk(false, 'sin fila escondida') }
// error: la casilla se corrige; línea completa: se tachan sus huecos
{ const lv = lvAt(1), g = E.newGame(lv), i = lv.sol.findIndex(v => v === 0), res = E.move(g, i, 1);
  chk(res.k === 'err' && g.board[i] === 0, 'error corrige'); chk(E.move(g, i, 1).k === 'skip', 'casilla ya puesta');
  const r = lv.rowClues.findIndex(c => c.length); for (let c = 0; c < lv.C; c++) if (lv.sol[r * lv.C + c]) E.move(g, r * lv.C + c, lv.sol[r * lv.C + c]);
  chk(g.doneRows[r] && [...Array(lv.C).keys()].every(c => g.board[r * lv.C + c] >= 0), 'fila completa tacha huecos') }
// pantalla: casillas de al menos 28 px (con zoom si no cabe) y el toque cae en la casilla correcta aunque se haya movido el tablero
for (const l of [1, 60, 120, 210, 240, 270, 300]) { const lv = lvAt(l, 'dificil'), Lz = E.layout(lv, 360, 470, true);
  chk(Lz.cs >= E.MIN_CELL, `casilla ${Lz.cs}px nivel ${l}`); chk(!Lz.needZoom || Lz.zoomed, 'zoom');
  const [px, py] = E.clampPan(Lz, -1e4, -1e4), h = E.hit(Lz, px, py, Lz.gw + px + (lv.C - .5) * Lz.cs, Lz.gh + py + (lv.R - .5) * Lz.cs);
  chk(h.zone === 'grid' && h.r === lv.R - 1 && h.c === lv.C - 1 && Lz.gw + px + lv.C * Lz.cs <= Lz.W + .01, `toque con paneo nivel ${l}: ${JSON.stringify(h)}`) }
chk(E.layout(lvAt(270), 360, 470, true).needZoom, 'tablero grande necesita zoom');
// pantalla real de 375×667: el tablero mide unos 340×400; con zoom se ven al menos 6×6 casillas
for (const l of [1, 40, 100, 200, 240, 300]) { const lv = lvAt(l, 'medio'), Z = E.layout(lv, 340, 400, true);
  chk(Z.cs >= E.MIN_CELL && (!Z.zoomed || (Z.vw / Z.cs >= 6 && Z.vh / Z.cs >= 6)), `340×400 nivel ${l}: ${Z.cs}px, ${(Z.vw / Z.cs).toFixed(1)}×${(Z.vh / Z.cs).toFixed(1)} casillas`) }

// colección: cada dibujo se resuelve por lógica sin regalos con 1, 2 y 3 colores (y en espejo), tiene tamaño de tablero,
// nombre único y cabe en un móvil (casillas ≥ 28 px y, con zoom, al menos 6×6 a la vista)
const names = new Set();
for (const a of E.ARTS) { const w = a[1][0].length; chk(a[1].every(r => r.length === w) && E.TIERS.includes(E.artSize(a)), 'forma ' + a[0]); chk(!names.has(a[0]), 'nombre repetido ' + a[0]); names.add(a[0]);
  for (let k = 1; k <= 3; k++) for (const m of [false, true]) { const lv = E.puzzleOf(a, k, m); lv.gifts = []; lv.hidRows = []; lv.hidCols = []; chk(E.logicSolvable(lv), `sin lógica: ${a[0]} k${k}${m ? ' espejo' : ''}`) }
  for (let k = 1; k <= 3; k++) { const Z = E.layout(E.puzzleOf(a, k, false), 340, 400, true); chk(Z.cs >= E.MIN_CELL && (!Z.zoomed || (Z.vw / Z.cs >= 6 && Z.vh / Z.cs >= 6)), `pantalla ${a[0]} k${k}`) } }
// repetición: en 1–300 de cada modo un dibujo no vuelve antes de 20 niveles; en 60 diarios seguidos, no antes de 30 días; entre todo salen todos
const gapOf = seq => { const last = {}; let g = Infinity; seq.forEach((n, i) => { if (n in last) g = Math.min(g, i - last[n]); last[n] = i }); return g };
const used = new Set(), gaps = [];
for (const mode of ['facil', 'medio', 'dificil']) { const seq = Array.from({ length: 300 }, (_, i) => E.makeLevel(i + 1, mode, (i + 1) * 7919).name); seq.forEach(n => used.add(n)); gaps.push(gapOf(seq)) }
const days = Array.from({ length: 60 }, (_, i) => { const d = new Date(2026, 11, 20 + i); return E.makeLevel(140, 'medio', d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), true).name });
days.forEach(n => used.add(n)); gaps.push(gapOf(days));
chk(gaps.slice(0, 3).every(g => g >= 20) && gaps[3] >= 30, 'repetición cercana: ' + gaps);
chk(used.size === E.ARTS.length, `salen ${used.size}/${E.ARTS.length}: faltan ${E.ARTS.map(a => a[0]).filter(n => !used.has(n))}`);
console.log(`dibujos: ${E.ARTS.length} · usados ${used.size} · distancia mínima entre repeticiones (fácil, medio, difícil, diario): ${gaps.join(', ')}`);
for (let w = 0; w < 10; w++) { const p = E.levelSpec(w * 30 + 5); console.log(`mundo ${w + 1}: ${p.size}×, ${p.k} color(es), regalos ${p.gift >= 0 ? 'sí' : 'no'}, ocultas ${p.hide}, reloj ${p.timer}, vidas ${p.lives}`) }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
