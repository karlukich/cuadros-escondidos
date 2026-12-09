// Historia de Cuadros Escondidos: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (debe existir en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const PIXH = c => `<g fill="${c}">${[[-2, -2], [0, -2], [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [-2, 1], [-1, 1], [0, 1], [-1, 2]].map(([x, y]) => `<rect x="${x * 4 + 2}" y="${y * 4 - 2}" width="3.6" height="3.6"/>`).join('')}</g>`;
const YARN = c => `<circle r="10" fill="${c}"/><path d="M-8 -5 Q0 2 8 -6 M-9 2 Q0 8 9 1 M-4 -9 Q-2 0 -6 8" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/><path d="M9 5 q8 4 4 10" stroke="${c}" stroke-width="2" fill="none"/>`;
const BUTTON = c => `<circle r="8" fill="${c}"/><circle r="5.5" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>${range(4, i => `<circle cx="${i % 2 ? 2 : -2}" cy="${i < 2 ? -2 : 2}" r="1.2" fill="#fff"/>`)}`;
const FLOWER = c => `<path d="M0 14 V2" stroke="#2F9E44" stroke-width="2.5"/>${range(5, i => `<circle cx="${(Math.cos(i * 1.26) * 5).toFixed(1)}" cy="${(Math.sin(i * 1.26) * 5 - 2).toFixed(1)}" r="4" fill="${c}"/>`)}<circle cy="-2" r="3" fill="#FFD43B"/>`;
const FRAME = (c, inner) => `<rect x="-14" y="-12" width="28" height="24" rx="2" fill="#C08A4A"/><rect x="-10" y="-8" width="20" height="16" fill="#FFF8EE"/><g transform="scale(.5)">${inner || PIXH(c)}</g>`;
const GRIDSIGN = `<rect x="-12" y="-12" width="24" height="24" rx="3" fill="#fff"/>${range(9, i => `<rect x="${-9 + (i % 3) * 6.3}" y="${-9 + Math.floor(i / 3) * 6.3}" width="5.4" height="5.4" fill="${[1, 3, 4, 5, 7].includes(i) ? 'var(--t2)' : '#E9E2F5'}"/>`)}`;
const hills = (a, b) => `<path d="M0 118 Q100 82 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const stall = (x, c) => `<g transform="translate(${x} 70)"><rect x="-28" y="20" width="56" height="40" fill="#C08A4A"/><path d="M-34 20 L-28 0 H28 L34 20z" fill="${c}"/>${range(4, i => `<rect x="${-28 + i * 14}" y="0" width="7" height="20" fill="#fff" opacity=".7"/>`)}</g>`;

const WORLD_DATA = [
  { name: 'El Costurero', c: '#9775FA', theme: ['#B197FC', '#F783AC', '#FFD43B'], news: 'lo básico',
    intro: 'La abuela Rosa guardaba sus dibujos de punto de cruz en un libro mágico. Una noche de viento, el libro se abrió y los dibujos se escondieron en cuadrículas de números. Ovillo, su gatita de lana, te pide ayuda. Cada número dice cuántas casillas seguidas van rellenas en esa fila o columna. Si hay varios, entre ellos va al menos un hueco.',
    mid: 'Ovillo ronronea al ver el primer corazón: «¡Así eran! Mira bien los números grandes: casi siempre te dicen por dónde empezar».',
    outro: 'El costurero está en orden, pero por la ventana se ve un dibujo enorme escondido entre las flores del jardín.',
    scene: () => `<rect x="0" y="0" width="400" height="160" fill="color-mix(in srgb, var(--t1) 25%, #FFF8EE)"/><path d="M0 128 H400 V160 H0z" fill="#C08A4A"/>` +
      `<g transform="translate(110 96)"><rect x="-50" y="0" width="100" height="32" rx="6" fill="var(--t1)"/><path d="M-50 0 Q0 -26 50 0z" fill="var(--t2)"/></g>` +
      range(3, i => `<g transform="translate(${240 + i * 50} ${110 - (i % 2) * 6}) scale(1.4)">${YARN(['#F783AC', '#74C0FC', '#FFD43B'][i])}</g>`),
    decos: [YARN('var(--t2)'), BUTTON('var(--t1)'), PIXH('var(--t2)'), `<path d="M-12 12 L12 -12" stroke="#ADB5BD" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="9" cy="-9" rx="1.6" ry="3" transform="rotate(45 9 -9)" fill="none" stroke="#868E96"/>`],
    landmark: ['El costurero', `<rect x="-20" y="-4" width="40" height="22" rx="4" fill="var(--t1)"/><path d="M-20 -4 Q0 -24 20 -4z" fill="var(--t2)"/>${BUTTON('#fff').replace('<circle r="8"', '<circle r="5"')}`] },
  { name: 'El Jardín de la Abuela', c: '#40C057', theme: ['#69DB7C', '#F783AC', '#FFD43B'], news: 'cuadros más grandes',
    intro: 'En el jardín los dibujos son más grandes: hasta diez casillas por lado. Empieza siempre por las filas con números grandes y arrastra el dedo para rellenar de una vez.',
    mid: 'Una mariquita se posa en el hombro de Ovillo. «Ella también estaba en el libro», susurra la gatita. «Vamos a devolverla a su página».',
    outro: 'El jardín florece. Un rastro de hilo rojo sale por la verja hacia el mercadillo del pueblo.',
    tip: 'Los cuadros son más grandes: empieza por los números más altos.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + range(8, i => `<g transform="translate(${30 + i * 48} ${118 - (i % 3) * 8}) scale(1.5)">${FLOWER(['#F783AC', '#FFD43B', '#9775FA', '#FF8787'][i % 4])}</g>`),
    decos: [FLOWER('#F783AC'), FLOWER('#9775FA'), PIXH('#E8434B'), `<ellipse rx="9" ry="7" fill="#E8434B"/><path d="M0 -7 V7" stroke="#333"/><circle cx="-4" cy="-1" r="1.6" fill="#333"/><circle cx="4" cy="2" r="1.6" fill="#333"/>`],
    landmark: ['El rosal', `<circle cx="-7" cy="-4" r="8" fill="#2F9E44"/><circle cx="7" cy="-4" r="8" fill="#2F9E44"/><circle cy="-12" r="8" fill="#2F9E44"/>${range(4, i => `<circle cx="${[-8, 6, -1, 9][i]}" cy="${[-8, -12, -2, 0][i]}" r="3" fill="#F06595"/>`)}<rect x="-2" y="2" width="4" height="14" fill="#8B5A2B"/>`] },
  { name: 'El Mercadillo', c: '#FF922B', theme: ['#FFA94D', '#E8434B', '#FFD43B'], news: 'casillas de regalo',
    intro: 'Los tenderos del mercadillo son muy generosos: en cada cuadro te regalan unas casillas ya resueltas, marcadas con un puntito. Úsalas para empezar.',
    mid: 'La frutera te da una manzana: «Ayer vi pasar una urraca con un papel lleno de cuadritos en el pico».',
    outro: 'La urraca se ha posado en un huerto a las afueras. ¡Allí los dibujos tienen dos colores!',
    tip: 'Las casillas con un puntito vienen resueltas de regalo.',
    scene: () => `<path d="M0 130 H400 V160 H0z" fill="color-mix(in srgb, var(--t1) 40%, #8B5A2B)"/>` + stall(80, 'var(--t2)') + stall(200, 'var(--t1)') + stall(320, 'var(--t3)'),
    decos: [`<circle r="8" fill="#E8434B"/><path d="M0 -8 q2 -5 5 -5" stroke="#2F9E44" stroke-width="2" fill="none"/>`, `<circle r="8" fill="#FF922B"/>`, GRIDSIGN, BUTTON('var(--t2)')],
    landmark: ['El puesto', `<rect x="-18" y="0" width="36" height="18" fill="#C08A4A"/><path d="M-22 0 L-18 -14 H18 L22 0z" fill="var(--t2)"/>`] },
  { name: 'El Huerto', c: '#2B8A3E', theme: ['#40C057', '#FF922B', '#E8434B'], news: 'dos colores',
    intro: 'En el huerto los dibujos tienen dos colores. Cada número viene en su color: elige el color arriba antes de rellenar. Dos tramos de colores distintos pueden ir pegados, sin hueco.',
    mid: 'Ovillo persigue a la urraca entre las tomateras. «¡Se llama Clotilde!», maúlla. «Dice que solo quería los dibujos más bonitos para su nido».',
    outro: 'Clotilde se escapa volando hacia el río, donde por las mañanas hay niebla.',
    tip: 'Elige el color arriba: cada número tiene el suyo.',
    scene: () => `<path d="M0 112 H400 V160 H0z" fill="#8B5A2B"/>` + range(4, i => `<path d="M0 ${120 + i * 10} H400" stroke="#6B4430" stroke-width="3"/>`) + range(9, i => `<g transform="translate(${25 + i * 44} 108)"><path d="M0 0 q-8 -16 0 -24 q8 8 0 24" fill="var(--t1)"/><circle cy="-6" r="5" fill="${i % 2 ? 'var(--t2)' : 'var(--t3)'}"/></g>`),
    decos: [`<path d="M0 -12 q10 0 6 14 q-6 6 -12 0 q-4 -14 6 -14z" fill="#FF922B"/><path d="M0 -12 l-3 -6 M0 -12 l3 -6" stroke="#2F9E44" stroke-width="2"/>`, `<circle r="8" fill="#E8434B"/><path d="M-4 -8 l4 3 l4 -3" stroke="#2F9E44" stroke-width="2" fill="none"/>`, PIXH('var(--t1)'), FLOWER('#FFD43B')],
    landmark: ['El espantapájaros', `<path d="M0 -10 V18 M-14 0 H14" stroke="#8B5A2B" stroke-width="3"/><circle cy="-14" r="6" fill="#FFE0B8"/><path d="M-9 -18 H9 L0 -26z" fill="#E8434B"/><rect x="-7" y="-4" width="14" height="12" fill="#339AF0"/>`] },
  { name: 'La Niebla del Río', c: '#748FFC', theme: ['#91A7FF', '#ADB5BD', '#FFFFFF'], news: 'pistas escondidas',
    intro: 'La niebla del río tapa algunos números: en su lugar ves un «?». Se destapan en cuanto rellenas bien una casilla de esa fila o columna. Empieza por las líneas que sí se ven.',
    mid: 'Entre la niebla aparece una barca. La barquera te enseña una pluma negra: «Clotilde pasó por aquí. Iba hacia la estación».',
    outro: 'La niebla se levanta. Al otro lado del puente silba un tren.',
    tip: 'Los «?» se destapan al rellenar bien una casilla de su línea.',
    scene: () => `<path d="M0 116 Q200 100 400 116 V160 H0Z" fill="var(--t1)"/>` + range(5, i => `<ellipse cx="${i * 100}" cy="${60 + (i % 2) * 24}" rx="90" ry="18" fill="#fff" opacity=".55"/>`) + `<path d="M150 120 q50 -40 100 0" fill="none" stroke="#8B5A2B" stroke-width="6"/>`,
    decos: [`<g fill="#fff" opacity=".8"><ellipse rx="14" ry="6"/><ellipse cx="6" cy="-4" rx="8" ry="5"/></g>`, `<text y="6" text-anchor="middle" font-size="18" font-weight="800" fill="var(--t1)">?</text>`, `<path d="M-14 4 h28 l-5 7 h-18z" fill="#8B5A2B"/><path d="M0 4 V-12 l10 12z" fill="#fff"/>`, YARN('var(--t1)')],
    landmark: ['El puente', `<path d="M-22 12 q22 -28 44 0" fill="none" stroke="#8B5A2B" stroke-width="5"/><path d="M-22 4 H22" stroke="#8B5A2B" stroke-width="3"/>`] },
  { name: 'La Estación', c: '#E8590C', theme: ['#FF922B', '#495057', '#FFD43B'], news: 'reloj',
    intro: 'En la estación los trenes salen puntuales: cada cuadro tiene una cuenta atrás. Hay tiempo de sobra si no te paras demasiado. El reloj se para cuando abres una ventana.',
    mid: 'El jefe de estación consulta su reloj: «Una urraca se coló en el tren de la feria. ¡Llevaba un fajo de dibujos!».',
    outro: 'Subes al tren con Ovillo en el regazo. Al final de la vía brillan las luces de la feria.',
    tip: 'Hay cuenta atrás: tienes tiempo de sobra si no te paras mucho.',
    scene: () => `<path d="M0 126 H400 V160 H0z" fill="#868E96"/><path d="M0 134 H400 M0 146 H400" stroke="#495057" stroke-width="3"/>` + range(10, i => `<rect x="${i * 40 + 6}" y="130" width="8" height="20" fill="#8B5A2B"/>`) +
      `<g transform="translate(150 84)"><rect x="0" y="0" width="120" height="40" rx="8" fill="var(--t1)"/><rect x="90" y="-22" width="30" height="24" fill="var(--t2)"/><rect x="14" y="10" width="16" height="14" fill="#fff"/><rect x="40" y="10" width="16" height="14" fill="#fff"/><circle cx="25" cy="42" r="8" fill="#333"/><circle cx="95" cy="42" r="8" fill="#333"/></g>`,
    decos: [`<circle r="10" fill="#fff" stroke="var(--t2)" stroke-width="2"/><path d="M0 0 V-6 M0 0 H5" stroke="#333" stroke-width="2"/>`, `<rect x="-10" y="-6" width="20" height="14" rx="3" fill="var(--t1)"/><circle cx="-5" cy="9" r="3" fill="#333"/><circle cx="5" cy="9" r="3" fill="#333"/>`, PIXH('var(--t3)'), BUTTON('var(--t1)')],
    landmark: ['El reloj', `<rect x="-2" y="0" width="4" height="18" fill="#495057"/><circle cy="-6" r="11" fill="#fff" stroke="var(--t2)" stroke-width="3"/><path d="M0 -6 V-13 M0 -6 H5" stroke="#333" stroke-width="2"/>`] },
  { name: 'La Feria', c: '#F06595', theme: ['#F783AC', '#339AF0', '#FFD43B'], news: 'tres colores',
    intro: 'En la feria todo tiene más colores: los dibujos llegan a tres. Fíjate en el color de cada número y cambia de color arriba cuando haga falta.',
    mid: 'Desde lo alto de la noria ves a Clotilde en el tejado de la biblioteca, con su nido lleno de papeles.',
    outro: 'Bajas de la noria con un algodón de azúcar. Ovillo ya corre hacia la biblioteca.',
    tip: 'Hasta tres colores: mira el color de cada número.',
    scene: () => `<g transform="translate(130 70)"><circle r="54" fill="none" stroke="var(--t2)" stroke-width="5"/>${range(8, i => `<path d="M0 0 L${(Math.cos(i * .785) * 54).toFixed(1)} ${(Math.sin(i * .785) * 54).toFixed(1)}" stroke="var(--t2)" stroke-width="2"/><circle cx="${(Math.cos(i * .785) * 54).toFixed(1)}" cy="${(Math.sin(i * .785) * 54).toFixed(1)}" r="7" fill="${['var(--t1)', 'var(--t3)'][i % 2]}"/>`)}</g>` +
      `<path d="M240 130 L290 60 L340 130z" fill="var(--t1)"/><path d="M240 130 L290 60 L300 130z" fill="var(--t3)"/><path d="M0 130 H400 V160 H0z" fill="color-mix(in srgb, var(--t1) 40%, #6B4430)"/>`,
    decos: [`<circle r="9" fill="var(--t1)"/><path d="M0 9 v10" stroke="#333"/>`, `<circle r="9" fill="var(--t2)"/><path d="M0 9 v10" stroke="#333"/>`, `<circle cy="-4" r="9" fill="#FCC2D7"/><path d="M-4 4 L0 16 L4 4z" fill="#C08A4A"/>`, PIXH('var(--t2)')],
    landmark: ['La noria', `<circle r="14" fill="none" stroke="var(--t2)" stroke-width="3"/>${range(6, i => `<circle cx="${(Math.cos(i * 1.05) * 14).toFixed(1)}" cy="${(Math.sin(i * 1.05) * 14).toFixed(1)}" r="3.5" fill="var(--t1)"/>`)}<path d="M-8 20 L0 0 L8 20" stroke="#495057" stroke-width="2" fill="none"/>`] },
  { name: 'La Biblioteca', c: '#7950F2', theme: ['#9775FA', '#C08A4A', '#FFF3BF'], news: 'cuadros gigantes',
    intro: 'Los dibujos de la biblioteca son gigantes y no caben enteros en la pantalla. Arrastra los números del borde para mover el cuadro, y toca «Ver todo» para verlo entero.',
    mid: 'Clotilde baja del tejado avergonzada: «Es que mi nido era tan feo…». Ovillo le promete un dibujo para ella sola si ayuda a recuperar los demás.',
    outro: 'Con Clotilde de vuestra parte, solo queda llevar los dibujos a casa de la abuela… pero el cielo se está poniendo negro.',
    tip: 'Mueve el cuadro arrastrando los números del borde.',
    scene: () => range(5, i => `<g transform="translate(${20 + i * 80} 20)"><rect width="66" height="110" fill="#8B5A2B"/>${range(3, j => `<path d="M4 ${34 + j * 36} H62" stroke="#6B4430" stroke-width="4"/>` + range(6, k => `<rect x="${6 + k * 9}" y="${10 + j * 36}" width="7" height="22" fill="${['var(--t1)', 'var(--t3)', '#E8434B', '#339AF0'][(i + j + k) % 4]}"/>`))}</g>`) + `<path d="M0 132 H400 V160 H0z" fill="color-mix(in srgb, var(--t1) 30%, #6B4430)"/>`,
    decos: [`<rect x="-8" y="-11" width="16" height="22" rx="2" fill="var(--t1)"/><path d="M-4 -11 V11" stroke="#fff" opacity=".6"/>`, GRIDSIGN, `<path d="M-10 -6 q10 -6 10 0 q0 -6 10 0 v14 q-10 -6 -10 0 q0 -6 -10 0z" fill="#fff" stroke="var(--t1)" stroke-width="1.5"/>`, `<path d="M-8 6 q8 -18 16 0 q-8 -6 -16 0z" fill="#333"/>`],
    landmark: ['La biblioteca', `<rect x="-18" y="-4" width="36" height="22" fill="#fff"/><path d="M-22 -4 L0 -20 L22 -4z" fill="var(--t1)"/>${range(4, i => `<rect x="${-14 + i * 8}" y="0" width="4" height="18" fill="var(--t2)"/>`)}`] },
  { name: 'La Tormenta', c: '#495057', theme: ['#748FFC', '#FFD43B', '#343A40'], news: 'menos corazones',
    intro: 'Estalla una tormenta y hay que darse prisa en ordenar los dibujos antes de que se mojen. Aquí tienes un corazón menos: piensa cada casilla antes de tocarla.',
    mid: 'Un rayo ilumina el camino. Clotilde abre las alas para tapar el libro de la lluvia, y Ovillo se acurruca dentro de tu bolsillo.',
    outro: 'La tormenta pasa. A lo lejos, en casa de la abuela, ya cuelgan farolillos para una exposición.',
    tip: 'Un corazón menos: piensa antes de tocar.',
    scene: () => `<rect width="400" height="160" fill="#343A40" opacity=".25"/>` + range(5, i => `<g fill="#ADB5BD"><circle cx="${i * 90 + 10}" cy="30" r="26"/><circle cx="${i * 90 + 40}" cy="24" r="22"/></g>`) +
      `<path d="M250 46 l-14 30 h12 l-10 30 l28 -40 h-12 l10 -20z" fill="var(--t2)"/>` + range(24, i => `<path d="M${(i * 37) % 400} ${60 + (i * 23) % 60} l-4 10" stroke="var(--t1)" stroke-width="2"/>`) + hills('#495057', '#343A40'),
    decos: [`<path d="M2 -12 l-8 12 h6 l-4 12 l12 -16 h-6 l4 -8z" fill="var(--t2)"/>`, `<path d="M0 -10 q8 10 0 16 q-8 -6 0 -16z" fill="var(--t1)"/>`, `<path d="M-12 0 q12 -14 24 0z" fill="#E8434B"/><path d="M0 0 v12 q0 3 3 3" stroke="#333" stroke-width="2" fill="none"/>`, PIXH('#E8434B')],
    landmark: ['El paraguas', `<path d="M-16 0 q16 -20 32 0z" fill="#E8434B"/><path d="M0 0 v14 q0 4 4 4" stroke="#333" stroke-width="2" fill="none"/>`] },
  { name: 'La Gran Exposición', c: '#E64980', theme: ['#F06595', '#FFD43B', '#9775FA'], news: 'el gran final',
    intro: 'La abuela Rosa ha colgado todos los dibujos recuperados en el salón. Faltan los últimos, los más difíciles, con todas las reglas juntas. ¡Ánimo!',
    mid: 'Los vecinos pasean entre los cuadros. Clotilde enseña orgullosa su nido nuevo, bordado con un corazón.',
    outro: 'El último dibujo vuelve al libro. La abuela Rosa te abraza y Ovillo se enrosca en su cesta, feliz. ¡Fin de la historia!',
    scene: () => `<rect width="400" height="160" fill="color-mix(in srgb, var(--t1) 15%, #FFF8EE)"/>` + range(4, i => `<g transform="translate(${60 + i * 95} 60) scale(1.8)">${FRAME(['#E8434B', '#40C057', '#339AF0', '#FFD43B'][i])}</g>`) +
      `<path d="M0 6 Q100 26 200 6 T400 6" fill="none" stroke="var(--t3)" stroke-width="2"/>` + range(9, i => `<circle cx="${20 + i * 45}" cy="${12 + (i % 2) * 6}" r="5" fill="${['var(--t1)', 'var(--t2)', 'var(--t3)'][i % 3]}"/>`) + `<path d="M0 132 H400 V160 H0z" fill="#C08A4A"/>`,
    decos: [FRAME('#E8434B'), FRAME('#339AF0'), YARN('var(--t1)'), `<circle r="9" fill="var(--t2)"/><path d="M0 9 v10" stroke="#333"/>`],
    landmark: ['La exposición', `<g transform="scale(1.2)">${FRAME('var(--t1)')}</g>`] },
  { name: 'Cuadros sin Fin', c: '#7950F2', theme: ['#9775FA', '#F783AC', '#FFF3BF'],
    intro: 'El libro de la abuela tiene páginas sin fin. Aquí siguen los cuadros, con todas las reglas mezcladas, para quien quiera más.',
    scene: () => range(24, i => `<rect x="${(i * 97) % 400}" y="${(i * 53) % 110 + 6}" width="${6 + i % 3 * 3}" height="${6 + i % 3 * 3}" rx="1.5" fill="${['#F783AC', '#FFD43B', '#9775FA', '#69DB7C', '#fff'][i % 5]}"/>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [PIXH('#F783AC'), PIXH('#9775FA'), YARN('#FFD43B'), GRIDSIGN], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Ovillo: gatita hecha de lana (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g><path d="M-15 -10 L-13 -26 L-3 -17z M15 -10 L13 -26 L3 -17z" fill="#F783AC" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>` +
  `<circle r="18" fill="#F783AC" stroke="#fff" stroke-width="3"/><path d="M-14 -6 Q0 2 14 -8 M-16 4 Q0 12 16 2 M-8 -15 Q-4 0 -10 14" stroke="#fff" stroke-width="1.4" fill="none" opacity=".45"/>` +
  `<circle cx="-6" cy="-1" r="2.8" fill="#2B1F3F"/><circle cx="6" cy="-1" r="2.8" fill="#2B1F3F"/><path d="M-2 5 l2 2 l2 -2" stroke="#2B1F3F" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
  `<path d="M-9 4 h-9 M-9 7 l-8 3 M9 4 h9 M9 7 l8 3" stroke="#fff" stroke-width="1.2"/><path d="M16 12 q12 4 8 14 q-3 5 -7 1" stroke="#F783AC" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
