// Motor de Casillas con Sorpresa (nonogramas): dibujos, solucionador línea a línea, reglas de juego y generador, sin DOM.
// Casilla del tablero del jugador: -1 sin tocar, 0 marcada con X (vacía), 1..k rellena con ese color.
// Dominio de una casilla para el solucionador: máscara de bits (bit 0 = vacía, bit c = color c).
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// Colores de los dibujos (letra → color). '.' = vacía.
const PAL = { r: '#E8434B', o: '#FF922B', y: '#FFD43B', g: '#40C057', d: '#2B8A3E', b: '#339AF0', c: '#99E9F2', p: '#F783AC',
  v: '#9775FA', n: '#A0612B', k: '#3B3B4F', w: '#FFFFFF', s: '#ADB5BD', e: '#FFE0B8' };
// Colección escrita a mano: [nombre con artículo, filas]. El tamaño de un dibujo es su lado mayor.
const ARTS = [
  // 5 casillas
  ['un corazón', ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..']],
  ['una seta', ['.rrr.', 'rwrwr', 'rrrrr', '..e..', '.eee.']],
  ['un árbol', ['.ggg.', 'ggggg', '.ggg.', '..n..', '.nnn.']],
  ['una estrella', ['..y..', 'yyyyy', '.yyy.', 'yy.yy', 'y...y']],
  ['un gatito', ['oo.oo', 'ooooo', 'okoko', 'ooooo', '.ooo.']],
  ['una casita', ['..r..', '.rrr.', 'rrrrr', '.ene.', '.ene.']],
  ['un barquito', ['..r..', '..rr.', '..r..', 'nnnnn', '.nnn.']],
  ['una margarita', ['.p.p.', 'ppypp', '.p.p.', '..g..', '.ggg.']],
  ['una gota', ['..b..', '.bbb.', 'bbbbb', 'bbwbb', '.bbb.']],
  ['un fantasma', ['.vvv.', 'vkvkv', 'vvvvv', 'vvvvv', 'v.v.v']],
  ['una calabaza', ['..g..', 'ooooo', 'okoko', 'ooooo', '.ooo.']],
  ['una camiseta', ['bb.bb', 'bbbbb', '.bbb.', '.bbb.', '.bbb.']],
  ['un regalo', ['.r.r.', '..r..', 'yyryy', 'yyryy', 'yyryy']],
  ['un sombrero', ['.kkk.', '.kkk.', '.rrr.', 'kkkkk']],
  ['una cereza', ['...g.', '..g.g', '.gg.g', 'rr.rr', 'rr.rr']],
  // 7 casillas
  ['una manzana', ['...gg..', '...n...', '.rr.rr.', 'rrrrrrr', 'rrrrrrr', 'rrrrrrr', '.rr.rr.']],
  ['una pera', ['...n...', '...g...', '..ggg..', '..ggg..', '.ggggg.', 'ggggggg', '.ggggg.']],
  ['un patito', ['.yyy...', 'okyy...', '.yyy...', '..yyyyy', '.yyyyyy', '..yyyy.', 'bbbbbbb']],
  ['el sol', ['.y.y.y.', '..ooo..', 'yoooooy', '.ooooo.', 'yoooooy', '..ooo..', '.y.y.y.']],
  ['la luna', ['..yyyy.', '.yyy...', 'yyy....', 'yyy....', 'yyy....', '.yyy...', '..yyyy.']],
  ['un cactus', ['...g...', '...g.g.', 'g..g.g.', 'g..ggg.', 'gggg...', '...g...', '.nnnnn.']],
  ['un helado', ['..ppp..', '.ppppp.', '.ppppp.', '.ooooo.', '..ooo..', '..ooo..', '...o...']],
  ['una campana', ['...y...', '..yyy..', '.yyyyy.', '.yyyyy.', '.yyyyy.', 'yyyyyyy', '...n...']],
  ['un pulpo', ['..vvv..', '.vvvvv.', '.vkvkv.', '.vvvvv.', 'vvvvvvv', 'v.v.v.v', 'v.v.v.v']],
  ['un robot', ['...r...', '.sssss.', '.sksks.', '.sssss.', 'sbbbbbs', '.bbbbb.', '.ss.ss.']],
  ['una tarta', ['.y.y.y.', '.r.r.r.', 'ppppppp', 'pwwwwwp', 'ppppppp', 'nnnnnnn']],
  ['un caramelo', ['p.....p', 'pprrrpp', 'prrrrrp', 'pprrrpp', 'p.....p']],
  ['una corona', ['y..y..y', 'yy.y.yy', 'yyyyyyy', 'yryyyby', 'yyyyyyy']],
  ['una pelota', ['..rrr..', '.rrrrr.', 'yyyyyyy', 'yyyyyyy', 'bbbbbbb', '.bbbbb.', '..bbb..']],
  ['un pollito', ['..yyy..', '.yykyy.', 'yyyyyoo', 'yyyyyy.', 'yyyyyy.', '.yyyy..', '..o.o..']],
  ['un trozo de queso', ['......y', '....yyy', '..yyyyy', 'yyyyyyy', 'yyoyyyy', 'yyyyyoy', 'yyyyyyy']],
  ['una hoja', ['....ggg', '..ggggg', '.ggdggg', '.gdgggg', 'ggdggg.', 'gdgg...', 'd......']],
  ['una magdalena', ['...r...', '.ppppp.', 'ppppppp', 'ppppppp', '.nnnnn.', '.nnnnn.', '..nnn..']],
  // 8 casillas
  ['una fresa', ['..gggg..', '...gg...', '.rrrrrr.', 'rryrryrr', 'rrrrrrrr', '.ryrrry.', '..rrrr..', '...rr...']],
  ['un gato', ['.o....o.', 'oo....oo', 'oooooooo', 'okooooko', 'oooooooo', 'oooppooo', '.oooooo.', '..oooo..']],
  ['un pez', ['...bb...', '.bbbbb.b', 'bkbbbbbb', 'bbbbbbbb', 'bbbbbbbb', '.bbbbb.b', '...bb...']],
  ['una mariposa', ['vv....vv', 'vvv..vvv', 'vvvkkvvv', 'vpvkkvpv', '.vvkkvv.', 'vvvkkvvv', 'vv.kk.vv', 'v..kk..v']],
  ['un cerdito', ['pp....pp', 'ppp..ppp', 'pppppppp', 'pkppppkp', 'pppppppp', 'pprkrkpp', '.pppppp.', '..pppp..']],
  ['una maceta', ['...rr...', '..rrrr..', '...rr...', '.g.gg.g.', '..gggg..', 'oooooooo', '.oooooo.', '..oooo..']],
  ['un paraguas', ['...vv...', '.vvvvvv.', 'vvvvvvvv', '...k....', '...k....', '...k....', '.kkk....', '..k.....']],
  ['una ballena', ['..c.c..b', '...c..bb', '.bbbbbb.', 'bkbbbbb.', 'bbbbbbb.', '.wwwww..']],
  ['una zanahoria', ['.g.g.', '..g..', 'ooooo', 'ooooo', '.ooo.', '.ooo.', '..o..', '..o..']],
  ['una cometa', ['...r....', '..ryr...', '.rryrr..', 'yyyyyyy.', '.rryrr..', '..ryr...', '...r....', '...bb.b.']],
  ['un reloj', ['..kkkk..', '.kwwwwk.', 'kwwkwwwk', 'kwwkwwwk', 'kwwkkkwk', 'kwwwwwwk', '.kwwwwk.', '..kkkk..']],
  ['un sombrero de bruja', ['....kk..', '...kkk..', '...kkk..', '..kkkk..', '..vvvv..', '.kkkkkk.', 'kkkkkkkk']],
  ['una bellota', ['...n....', '.nnnnnn.', 'nnnnnnnn', '.oooooo.', '.oooooo.', '..oooo..', '...oo...']],
  ['un pájaro', ['..bb....', '.bkbbb..', 'obbbb..b', '..bbbbbb', '..bbbbb.', '...bbb..', '...o.o..']],
  ['una abeja', ['.cc..cc.', '..c..c..', '..yyyy..', '.kkkkkk.', '.yyyyyy.', '.kkkkkk.', '..yyyy..', '...kk...']],
  ['un camión', ['rrrrr...', 'rrrrrbb.', 'rrrrrbcb', 'rrrrrbbb', 'rrrrrbbb', '.kk...k.']],
  ['un ratón', ['ss....ss', 'spssssps', '.ssssss.', '.skssks.', '.ssssss.', '..sppss.', '...ss...']],
  ['un globo', ['..rrrr..', '.rrrrrr.', '.rwrrrr.', '.rrrrrr.', '..rrrr..', '...rr...', '...kk...', '...k....']],
  // 10 casillas
  ['una sandía', ['rrrrrrrrrr', 'rkrrrrkrrr', 'rrrrkrrrkr', 'grrrrrrrrg', '.grrkrrrg.', '.ggrrrrgg.', '..gggggg..', '...gggg...']],
  ['un búho', ['n........n', 'nn......nn', '.nnnnnnnn.', 'nwwwnnwwwn', 'nwkwnnwkwn', 'nwwwoowwwn', 'nnnnoonnnn', 'nneeeeeenn', '.neeeeeen.', '..oo..oo..']],
  ['una rana', ['.gg....gg.', 'gwkg..gwkg', 'gggggggggg', 'gggggggggg', 'ggrrrrrrgg', 'gggggggggg', '.gggggggg.', 'gg.gggg.gg', 'g........g']],
  ['una casa', ['....rr....', '...rrrr...', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', '.eeeeeeee.', '.ebbeenne.', '.ebbeenne.', '.eeeeenne.', 'gggggggggg']],
  ['un perro', ['.nn....nn.', 'nnneeeennn', 'nneeeeeenn', 'nnekeekenn', 'nneeeeeenn', 'nneekkeenn', '..eeeeee..', '..eerree..', '...eeee...']],
  ['una mariquita', ['...kkkk...', '..kkkkkk..', '.rrrkkrrr.', 'rrkrkkrkrr', 'rrrrkkrrrr', 'rkrrkkrrkr', 'rrrrkkrrrr', '.rrrkkrrr.', '..rrkkrr..', '...rkkr...']],
  ['un caracol', ['kk.k......', '.kk..ooo..', '.ee.oonoo.', '.eeoonnnoo', '.eeonoonno', '.eeonnnono', '.eeoonooo.', 'eeeeeeeeee', 'eeeeeeeee.']],
  ['un coche', ['..rrrrr...', '.rccrccr..', 'rrrrrrrrrr', 'rrrrrrrrry', 'rkkrrrrkkr', '.kk....kk.']],
  ['un cohete', ['...rr...', '..rrrr..', '..wwww..', '..wccw..', '..wccw..', '..wwww..', '..wwww..', '.rwwwwr.', 'rr.ww.rr', '...oo...']],
  ['un pingüino', ['...kkkk...', '..kkkkkk..', '..kwkkwk..', '..kkookk..', '.kkwwwwkk.', 'kkwwwwwwkk', 'k.wwwwww.k', '..wwwwww..', '...wwww...', '..oo..oo..']],
  ['un tulipán', ['..r.rr.r..', '..rrrrrr..', '..rrrrrr..', '..rrrrrr..', '...rrrr...', '....gg....', '....gg..g.', '.gg.gg.gg.', '..gggggg..', '....gg....']],
  ['una seta grande', ['...rrrr...', '.rrwrrrrr.', 'rrrrrrwrrr', 'rwrrrrrrrr', 'rrrrwrrrwr', '.rrrrrrrr.', '...eeee...', '...eeee...', '...eeee...', '..eeeeee..']],
  ['un faro', ['....kk....', '...kyyk...', '...kkkk...', '...rrrr...', '...wwww...', '..rrrrrr..', '..wwwwww..', '..rrrrrr..', '.nnnnnnnn.', 'bbbbbbbbbb']],
  ['un elefante', ['.ssss.....', 'ssppsssss.', 'skppssssss', 'ssppssssss', 's.ssssssss', 's.ssssssss', 's..ss..ss.', '...ss..ss.']],
  ['un oso', ['.nn....nn.', 'nnnnnnnnnn', '.nnnnnnnn.', '.nknnnnkn.', '.nnnnnnnn.', '.nneeeenn.', '.nnekkenn.', '..neeeen..', '...nnnn...']],
  ['un zorro', ['oo......oo', 'ooo....ooo', 'oooooooooo', 'ookooookoo', 'oooooooooo', 'wwwoooowww', '.wwwwwwww.', '..wwkkww..', '...wwww...', '....ww....']],
  ['un panda', ['kk......kk', 'kkwwwwwwkk', '.wwwwwwww.', 'wkkwwwwkkw', 'wkkwwwwkkw', 'wwwwkkwwww', '.wwwwwwww.', '..wwkkww..', '...wwww...']],
  ['un dinosaurio', ['.....gggg.', '.....gkggg', '.....ggggg', '.....ggg..', 'g...ggggg.', 'gg.gdgdgg.', '.gggggggg.', '..gggggg..', '...g..g...', '...gg.gg..']],
  ['un delfín', ['.....b....', '....bb....', '.bbbbbbb..', '.bkbbbbbb.', 'bbbbbbbbbb', '..wwwwbbbb', '.......bb.', '......b..b']],
  ['una medusa', ['...pppp...', '.pppppppp.', 'pppppppppp', 'ppkppppkpp', 'pppppppppp', 'v.v.vv.v.v', 'v.v.vv.v.v', '.v..vv..v.', '.v......v.']],
  ['un cangrejo', ['rr......rr', 'r.r....r.r', 'rr.k..k.rr', '.r.k..k.r.', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', '.rrrrrrrr.', 'r.r.rr.r.r', 'r.r....r.r']],
  ['una hamburguesa', ['..oooooo..', '.oowooooo.', 'oooooowooo', 'gggggggggg', 'rrrrrrrrrr', 'nnnnnnnnnn', 'yyyyyyyyyy', 'nnnnnnnnnn', 'oooooooooo', '.oooooooo.']],
  ['una porción de pizza', ['nnnnnnnnnn', 'yyryyyyryy', '.yyyyryyy.', '.yryyyyyy.', '..yyyyry..', '..yyyyyy..', '...yryy...', '...yyyy...', '....yy....']],
  ['un dónut', ['...pppp...', '.ppbpppyp.', 'pyppppppbp', 'ppp....ppp', 'pbp....pyp', 'ppp....ppp', 'pppppbpppp', '.yppppppb.', '..nnnnnn..', '...nnnn...']],
  ['un tren', ['.kk.......', '.kk...rrrr', '.kk...rccr', 'rrrrrrrccr', 'rrrrrrrrrr', 'rrrrrrrrrr', 'yrrrrrrrrr', '.kk.kk.kk.', '.kk.kk.kk.']],
  ['un avión', ['....bb....', '...bccb...', '...bbbb...', '.bbbbbbbb.', 'bbbbbbbbbb', '....bb....', '....bb....', '....bb....', '..bbbbbb..', '....bb....']],
  ['un castillo', ['....krr...', '....k.....', 's.s.ss.s.s', 'ssssssssss', 'skssssssks', 'ssssssssss', 'sssnnnnsss', 'sssnnnnsss', 'sssnnnnsss', 'gggggggggg']],
  ['una guitarra', ['..nn..', '..kk..', '..kk..', '..kk..', '.oooo.', 'oooooo', '.okko.', 'ookkoo', 'oooooo', '.oooo.']],
  ['una televisión', ['..k....k..', '..kk..kk..', '....kk....', 'nnnnnnnnnn', 'nccccccnsn', 'nccccccnnn', 'nccccccnsn', 'nccccccnnn', 'nnnnnnnnnn', '.nn....nn.']],
  ['un muñeco de nieve', ['...kkkk...', '...kkkk...', '..kkkkkk..', '..wwwwww..', '..wkwwkw..', '..wwwoooo.', '...wwww...', '.wwwwwwww.', 'wwwwkwwwww', '.wwwwwwww.']],
  ['un árbol de Navidad', ['....yy....', '....gg....', '...gggg...', '..ggrggg..', '...gggg...', '..ggggyg..', '.grgggggg.', 'gggggggrgg', '....nn....', '...nnnn...']],
  ['un racimo de uvas', ['....n.....', '....n.gg..', '.vvvvvgg..', 'vvpvvvvv..', 'vvvvvpvvv.', '.vvvvvvv..', '.vpvvvpv..', '..vvvvv...', '...vpv....', '....v.....']],
  ['un plátano', ['.........n', '........yy', '.......yyy', '......yyy.', '.....yyyy.', 'y...yyyy..', 'yyyyyyy...', '.yyyyy....']],
  ['una cámara de fotos', ['.kkk...r..', 'kkkkkkkkkk', 'kkksssskkk', 'kksbbbbskk', 'kksbcbbskk', 'kksbbbbskk', 'kkksssskkk', 'kkkkkkkkkk']],
  ['un submarino', ['.....k....', '.....kk...', '....yyyy..', '.yyyyyyyy.', 'ycyycyycyy', 'yyyyyyyyyy', '.yyyyyyyy.']],
  ['un polo', ['.pppp.', 'pppppp', 'pppppp', 'oooooo', 'oooooo', 'yyyyyy', 'yyyyyy', '.yyyy.', '..nn..', '..nn..']],
  ['un autobús', ['.yyyyyyyyy', 'yccyccyccy', 'yccyccyccy', 'yyyyyyyyyy', 'yyyyyyyyyy', 'ykkyyyykky', '.kk....kk.']],
  ['un tractor', ['.gggg.....', '.gccg..k..', '.gccg..k..', 'gggggggggg', 'gggggggggg', '.kkk...kk.', 'kkkkk..kk.', '.kkk......']],
  ['un erizo', ['..n.n.n...', '.nnnnnnn..', 'nnnnnnnee.', 'nnnnnnneke', 'nnnnnneeek', '.nnnnneee.', '..e..e....']],
  // 12 casillas
  ['una tetera', ['.....kk.....', '...bbbbbb...', 'b.bbbbbbbb..', 'bbbbwbbbbb.b', 'b.bbwbbbbbbb', 'b.bbbbbbbbb.', 'bbbbbbbbbb..', '..bbbbbbbb..', '...bbbbbb...']],
  ['un girasol', ['..y.yy.y..', '.yyyyyyyy.', 'yyynnnnyyy', '.ynnnnnny.', 'yynnnnnnyy', '.ynnnnnny.', 'yyynnnnyyy', '.yyyyyyyy.', '..y.yy.y..', '....gg....', '.gg.gg.gg.', '..gggggg..']],
  ['una piña', ['...g.gg.g...', '....gggg....', '.....gg.....', '...yyyyyy...', '..yoyyyyoy..', '.yyyoyyoyyy.', '.yyyyooyyyy.', '.yyyoyyoyyy.', '.yyoyyyyoyy.', '..yyyyyyyy..', '...yyyyyy...']],
  ['un conejo', ['..ss....ss..', '..sps..sps..', '..sps..sps..', '..ssssssss..', '.ssssssssss.', '.ssksssskss.', '.ssssppssss.', '.sssskkssss.', '..ssssssss..', '...ssssss...', '....ssss....']],
  ['una lámpara', ['...oooooo...', '..oooooooo..', '.oooooooooo.', 'oooooooooooo', '.....nn.....', '.....nn.....', '.....nn.....', '.....nn.....', '....nnnn....', '..nnnnnnnn..']],
  ['una oveja', ['..ww.ww.....', '.wwwwwwww...', 'wwwwwwwwwkk.', 'wwwwwwwwkkkk', 'wwwwwwwwkwkk', '.wwwwwwwkkk.', '..wwwwwww...', '..k.k..k.k..', '..k.k..k.k..']],
  ['una taza', ['...s.s.s....', '....s.s.....', 'bbbbbbbbbb..', 'bbbbbbbbbbbb', 'bbbbbbbbbb.b', 'bbbbbbbbbb.b', 'bbbbbbbbbbbb', '.bbbbbbbb...', '..bbbbbb....', '.kkkkkkkkkk.']],
  ['un león', ['..oooooooo..', '.oooooooooo.', 'oooyyyyyyooo', 'ooyyyyyyyyoo', 'ooykyyyykyoo', 'ooyyyyyyyyoo', 'ooyyynnyyyoo', 'ooyyyyyyyyoo', 'oooyykkyyooo', '.ooyyyyyyoo.', '..oooooooo..', '....oooo....']],
  ['un mono', ['...nnnnnn...', '..nnnnnnnn..', '.nnnnnnnnnn.', 'eneekeekeene', 'eneeeeeeeene', '.neeeeeeeen.', '.neeekkeeen.', '..neeeeeen..', '..nekkkken..', '...neeeen...', '....nnnn....']],
  ['un ovni', ['....cccc....', '...ccggcc...', '...cgkkgc...', '.ssssssssss.', 'syssyssyssys', '.ssssssssss.', '....yyyy....', '...yyyyyy...', '..yyyyyyyy..', '.yyyyyyyyyy.']],
  ['un planeta', ['....oooo....', '..oooooooo..', '.oooooooooo.', 'yyyyyyyyyyyy', '.oooooooooo.', '.orrrrrrrro.', '..oooooooo..', '....oooo....']],
  ['un arcoíris', ['....rrrr....', '.rrrrrrrrrr.', 'rroooooooorr', 'ooooyyyyoooo', 'oyyyyyyyyyyo', 'yyyggggggyyy', 'wwwg....gwww', 'www......www']],
  ['un tiburón', ['.....b......', '....bb......', '..bbbb......', '.bbbbbbbbb.b', 'bkbbbbbbbbbb', 'wwwwwwwbbbbb', '.wwwwwwbbb.b', '...bb....b..']],
  ['un barco pirata', ['.....kkk....', '.....k......', '..wwwkwwww..', '..wwwkwwww..', '..wwwkwwww..', '.....k......', '.....k......', 'nnnnnnnnnnnn', 'nnynnynnynnn', '.nnnnnnnnnn.', '..nnnnnnnn..', 'bbbbbbbbbbbb']],
  ['un helicóptero', ['kkkkkkkkkk..', '....k.......', '..rrrrr.....', '.rcccrrr....', 'rccccrrrrrrr', 'rrrrrrrr..rk', '.rrrrrr.....', '..k...k.....', 'kkkkkkkk....']],
  ['un despertador', ['.kk......kk.', 'kkk.rrrr.kkk', '..rrwwwwrr..', '.rwwwkwwwwr.', '.rwwwkwwwwr.', '.rwwwkwwwwr.', '.rwwwkkkkwr.', '.rwwwwwwwwr.', '..rrwwwwrr..', '...rrrrrr...', '..kk....kk..']],
  ['una tarta de cumpleaños', ['..y..yy..y..', '..r..rr..r..', '..r..rr..r..', 'pppppppppppp', 'ppwppwppwppw', 'pppppppppppp', 'nnnnnnnnnnnn', 'wwwwwwwwwwww', 'nnnnnnnnnnnn', '.ssssssssss.']],
  ['un koala', ['.sss....sss.', 'spppssssppps', 'sspsssssspss', '.ssssssssss.', '.ssksssskss.', '.ssssssssss.', '.sssskkssss.', '..sskkkkss..', '...sskkss...', '....ssss....']],
  ['un camión de bomberos', ['ssssssss....', 'rrrrrrrrrr..', 'rrrrrrrrrcc.', 'rwrrwrrrrccr', 'rrrrrrrrrrrr', 'rrrrrrrrrrry', '.kk....kk...', '.kk....kk...']],
  ['un tucán', ['..kkkk......', '.kkkkkkooo..', 'kkwwkkoooooo', 'kwkwkkoooor.', 'kwwwkkrr....', 'kyyyykk.....', 'kyyyykk.....', '.kkkkkk.....', '.kkkkkk.....', '..kkkkk.....', '..kkk.......', '...oo.......']],
  ['un helado de tres bolas', ['.....rr.....', '....pppp....', '...pppppp...', '..ggggyyyy..', '.gggggyyyyy.', '.gggggyyyyy.', '..oooooooo..', '..onoonoon..', '...oooooo...', '...onoono...', '....oooo....', '.....oo.....']],
  ['un loro', ['....rrrr....', '...rrrrrr...', '..rwkrrrr...', '.ssrrrrrr...', 'ssssrrrrr...', '.ss.rrrrrr..', '....rryyrr..', '....rryybb..', '.....ryybbb.', '.....rrbbbb.', '......bbbb..', '.......bb...']],
  ['un payaso', ['.....bb.....', '....bbbb....', '...bbbbbb...', 'rr.wwwwww.rr', 'rrwwkwwkwwrr', 'rrwwwwwwwwrr', '.rwwwrrwwwr.', '..wwwrrwww..', '..wrwwwwrw..', '...wrrrrw...', '....wwww....']],
  // 15 casillas
  ['un manzano', ['.....ggggg.....', '...ggggggggg...', '..gggrggggrgg..', '.ggggggggggggg.', '.ggrgggggggrgg.', 'ggggggrgggggggg', 'gggggggggggrggg', '.ggrgggggggggg.', '..gggggrggggg..', '....ggnnngg....', '......nnn......', '......nnn......', '......nnn......', '.....nnnnn.....', '...ggnnnnngg...']],
  ['una gallina', ['....rr.........', '...rrr.........', '..wwww.........', '.wkwww.........', 'owwwww.......ww', '.rwwww......www', '..wwwww....wwww', '..wwwwwwwwwwww.', '..wwwwwwwwwwww.', '...wwwwwwwwww..', '....wwwwwwww...', '.....wwwwww....', '......o..o.....', '......o..o.....', '.....oo.oo.....']],
  ['una tortuga', ['....ddddddd....', '...ddggdggdd...', '..ddggdddggdd..', '.ddddddddddd...', '.ddggddddggddgg', 'dddggddddggdgkg', 'ggggggggggggggg', '..gg......gg...', '..gg......gg...']],
  ['un velero', ['.......k.......', '.......krr.....', '......wk.......', '.....wwkw......', '....wwwkww.....', '...wwwwkwww....', '..wwwwwkwwww...', '.wwwwwwkwwwww..', '.......k.......', 'nnnnnnnnnnnnnnn', '.nnnnnnnnnnnnn.', '..nnnnnnnnnnn..', 'b.bb.bb.bb.bb.b']],
  ['una flor', ['....ppp.ppp....', '...ppppppppp...', '...pppyyyppp...', '....ppyyypp....', '...pppyyyppp...', '...ppppppppp...', '....ppp.ppp....', '.......g.......', '..ggg..g...gg..', '...gg..g..gg...', '....ggggggg....', '..ooooooooooo..', '...ooooooooo...', '...ooooooooo...', '....ooooooo....']],
  ['un pez payaso', ['....wooowo.....', '..oowooowok..oo', '.ooowooowookooo', 'ookowooowookoo.', 'oooowooowookoo.', '.ooowooowookooo', '..oowooowok..oo', '....wooowo.....']],
  ['una jirafa', ['.n.n......', '.yyyy.....', 'yykyyy....', 'yyyyyy....', '..yny.....', '..yyy.....', '..nyy.....', '..yyn.....', '..yyyyyyy.', '..ynyyynyy', '..yyyynyyy', '..yyyyyyy.', '..y.y.y.y.', '..y.y.y.y.', '..n.n.n.n.']],
];
const artSize = a => Math.max(a[1].length, a[1][0].length);
const TIERS = [5, 7, 8, 10, 12, 15];

// ---------- pistas y solucionador ----------
// pistas de una línea: [[longitud, color], …]; dos tramos seguidos del mismo color necesitan al menos un hueco entre ellos
function cluesOf(line) {
  const out = []; let i = 0;
  while (i < line.length) { const c = line[i]; if (!c) { i++; continue } let n = 0; while (i < line.length && line[i] === c) { n++; i++ } out.push([n, c]) }
  return out;
}
// Resuelve una línea: con las pistas y los dominios actuales, devuelve lo que puede ser cada casilla (o null si es imposible).
function lineSolve(clue, dom) {
  const L = dom.length, m = clue.length, cnt = {};
  for (const [, c] of clue) if (!cnt[c]) { const a = cnt[c] = new Int16Array(L + 1), bit = 1 << c; for (let i = L - 1; i >= 0; i--) a[i] = dom[i] & bit ? a[i + 1] + 1 : 0 }
  const gapAfter = j => j + 1 < m && clue[j + 1][1] === clue[j][1] ? 1 : 0;
  // suf[j][i]: los tramos j… caben en las casillas i…
  const suf = []; for (let j = 0; j <= m; j++) suf.push(new Uint8Array(L + 2));
  suf[m][L] = 1; for (let i = L - 1; i >= 0; i--) suf[m][i] = dom[i] & 1 && suf[m][i + 1] ? 1 : 0;
  const placeOk = (j, i) => { const [n, c] = clue[j], e = i + n; if (cnt[c][i] < n) return false;
    return gapAfter(j) ? e < L && (dom[e] & 1) && suf[j + 1][e + 1] : suf[j + 1][e] };
  for (let j = m - 1; j >= 0; j--) for (let i = L - 1; i >= 0; i--) suf[j][i] = (dom[i] & 1 && suf[j][i + 1]) || placeOk(j, i) ? 1 : 0;
  if (!suf[0][0]) return null;
  const out = new Uint8Array(L), reach = []; for (let j = 0; j <= m; j++) reach.push(new Uint8Array(L + 2)); reach[0][0] = 1;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= L; i++) {
    if (!reach[j][i] || !suf[j][i]) continue;
    if (j === m) { for (let k = i; k < L; k++) out[k] |= 1; break }
    if (i < L && dom[i] & 1 && suf[j][i + 1]) { out[i] |= 1; reach[j][i + 1] = 1 }
    if (i < L && placeOk(j, i)) { const [n, c] = clue[j], e = i + n; for (let k = i; k < e; k++) out[k] |= 1 << c;
      if (gapAfter(j)) { out[e] |= 1; reach[j + 1][e + 1] = 1 } else reach[j + 1][e] = 1 }
  }
  return out;
}
const single = m => m && !(m & (m - 1));
const lineIdx = (lv, t, x) => t ? Array.from({ length: lv.R }, (_, r) => r * lv.C + x) : Array.from({ length: lv.C }, (_, c) => x * lv.C + c);
// Pasa el solucionador línea a línea hasta que no avanza. rev = { rows: [bool], cols: [bool] } pistas visibles (se modifican al destaparse).
// Una pista escondida se destapa cuando se sabe de qué color es alguna casilla rellena de su línea. Devuelve false si hay contradicción.
function propagate(lv, dom, rev, maxPasses = 1e9) {
  for (let pass = 0, changed = true; changed && pass < maxPasses; pass++) {
    changed = false;
    for (let t = 0; t < 2; t++) { const n = t ? lv.C : lv.R, vis = t ? rev.cols : rev.rows, clues = t ? lv.colClues : lv.rowClues;
      for (let x = 0; x < n; x++) { const idx = lineIdx(lv, t, x);
        if (!vis[x]) { if (idx.some(i => single(dom[i]) && dom[i] !== 1)) { vis[x] = true; changed = true } else continue }
        const res = lineSolve(clues[x], idx.map(i => dom[i])); if (!res) return false;
        idx.forEach((i, k) => { if (res[k] !== dom[i]) { dom[i] = res[k]; changed = true } }) } }
  }
  return true;
}
const solvedDom = dom => dom.every(single);

// ---------- nivel ----------
const full = k => (1 << (k + 1)) - 1;
// Monta el puzle de un dibujo: k colores (los menos frecuentes se juntan en el último), espejo opcional.
function puzzleOf(art, k, mirror) {
  const rows = art[1].map(r => mirror ? [...r].reverse().join('') : r), R = rows.length, C = rows[0].length;
  const freq = {}; for (const r of rows) for (const ch of r) if (ch !== '.') freq[ch] = (freq[ch] || 0) + 1;
  const order = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || (a < b ? -1 : 1)); k = Math.max(1, Math.min(k, order.length));
  const group = ch => ch === '.' ? 0 : Math.min(order.indexOf(ch), k - 1) + 1;
  const sol = []; for (const r of rows) for (const ch of r) sol.push(group(ch));
  // al jugar, el blanco se pinta gris para distinguirlo de una casilla vacía (el dibujo final sí sale en blanco)
  const lv = { name: art[0], R, C, k, sol, pic: rows.join(''), inks: order.slice(0, k).map(ch => ch === 'w' ? '#CED4DA' : PAL[ch]) };
  lv.rowClues = Array.from({ length: R }, (_, r) => cluesOf(sol.slice(r * C, (r + 1) * C)));
  lv.colClues = Array.from({ length: C }, (_, c) => cluesOf(sol.filter((_, i) => i % C === c)));
  return lv;
}
// Dominios de salida: casillas de regalo ya resueltas, el resto abiertas.
function startDom(lv) { const d = new Uint8Array(lv.R * lv.C).fill(full(lv.k)); for (const i of lv.gifts) d[i] = 1 << lv.sol[i]; return d }
const revealOf = lv => ({ rows: lv.rowClues.map((_, r) => !lv.hidRows.includes(r)), cols: lv.colClues.map((_, c) => !lv.hidCols.includes(c)) });
const logicSolvable = lv => { const d = startDom(lv), rev = revealOf(lv); return propagate(lv, d, rev) && solvedDom(d) && d.every((m, i) => m === 1 << lv.sol[i]) };

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija corazones, pistas y regalos.
const WORLD_LEN = 30;
const MECH_AT = { big: 1, gift: 2, two: 3, hidden: 4, timer: 5, three: 6, huge: 7, hearts: 8 };
const MODE_TUNE = { facil: { off: 0, lives: 5, hints: 3, gift: .06, hide: .2, sec: 2.6 }, medio: { off: 20, lives: 4, hints: 2, gift: .03, hide: .3, sec: 2 },
  dificil: { off: 45, lives: 3, hints: 1, gift: 0, hide: .4, sec: 1.5 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), k0 = (l - 1) % WORLD_LEN, boss = k0 === WORLD_LEN - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const cap = has('huge') ? 4 : has('big') ? 3 : 1, byD = d < 12 ? 0 : d < 35 ? 1 : d < 50 ? 2 : d < 150 ? 3 : 4;
  const tier = boss ? Math.min(cap + 1, 5) : Math.max(0, Math.min(cap, byD) - (k0 >= 3 && l % 3 === 0 ? 1 : 0));
  const mix = k0 >= 3 && !boss && l % 4 === 1; // de vez en cuando, un nivel con una regla menos para descansar
  const k = 1 + (has('two') ? 1 : 0) + (has('three') ? 1 : 0) - (mix ? 1 : 0);
  return { world: w, boss, tier, size: TIERS[tier], k: Math.max(1, k), gift: has('gift') ? M.gift + (boss ? .02 : 0) : -1,
    hide: has('hidden') && !(mix && !has('three')) ? M.hide : 0, timer: has('timer'), sec: M.sec,
    lives: M.lives - (has('hearts') ? 1 : 0), hints: M.hints + (boss ? 1 : 0) };
}
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
// Prepara un dibujo con las reglas del nivel; devuelve null si sin regalos no se puede resolver por lógica.
function dress(art, p, mirror, r) {
  const lv = puzzleOf(art, p.k, mirror), N = lv.R * lv.C; lv.gifts = []; lv.hidRows = []; lv.hidCols = [];
  if (p.gift >= 0) { // regalos: unas cuantas casillas al azar y, si hace falta, las justas para que se pueda resolver sin adivinar
    const cells = shuffle([...Array(N).keys()], r).sort((a, b) => (lv.sol[b] > 0) - (lv.sol[a] > 0)); lv.gifts = cells.slice(0, Math.max(2, Math.round(N * p.gift)));
    const d = startDom(lv); propagate(lv, d, revealOf(lv));
    while (!solvedDom(d)) { const open = [...d.keys()].filter(i => !single(d[i])), i = open.find(i => lv.sol[i]) ?? open[0];
      lv.gifts.push(i); d[i] = 1 << lv.sol[i]; propagate(lv, d, revealOf(lv)) }
  } else if (!logicSolvable(lv)) return null;
  if (p.hide) { // pistas escondidas: se prueba a tapar líneas y se destapan las que impiden resolverlo
    const lines = shuffle([...lv.rowClues.map((c, i) => c.length ? [0, i] : null), ...lv.colClues.map((c, i) => c.length ? [1, i] : null)].filter(Boolean), r);
    let hid = lines.slice(0, Math.round(lines.length * p.hide));
    for (;;) { lv.hidRows = hid.filter(h => !h[0]).map(h => h[1]); lv.hidCols = hid.filter(h => h[0]).map(h => h[1]);
      if (!hid.length || logicSolvable(lv)) break; hid = hid.slice(1) }
  }
  return lv;
}
// Reparto: dibujos del tamaño del nivel con colores suficientes para sus reglas
const nColors = a => new Set(a[1].join('').replace(/\./g, '')).size;
function poolOf(p) { const pool = [...ARTS.keys()].filter(i => artSize(ARTS[i]) === TIERS[p.tier]), many = pool.filter(i => nColors(ARTS[i]) >= p.k); return [pool, many.length ? many : pool] }
// Historia: en cada nivel sale el dibujo de su tamaño que lleva más tiempo sin salir (la 2.ª vez, en espejo). Cada modo empieza
// la colección por un sitio distinto para que entre los tres salgan todos. Se calcula desde el nivel 1 y se guarda.
const DEALS = {};
function dealArt(l, mode) {
  const D = DEALS[mode] || (DEALS[mode] = { picks: [null], last: ARTS.map(() => -1), uses: ARTS.map(() => 0) }), mi = Object.keys(MODE_TUNE).indexOf(mode);
  for (let j = D.picks.length; j <= l; j++) {
    const [pool, cand] = poolOf(levelSpec(j, mode)), off = Math.round(pool.length * mi / 3), rank = i => (pool.indexOf(i) - off + pool.length) % pool.length;
    const i = cand.reduce((b, i) => D.last[i] < D.last[b] || (D.last[i] === D.last[b] && rank(i) < rank(b)) ? i : b);
    D.picks.push([i, D.uses[i]++ % 2 === 1]); D.last[i] = j;
  }
  return D.picks[l];
}
// Reto diario: la semilla es la fecha (AAAAMMDD); cada día sale el siguiente dibujo de la colección, así no se repite hasta darle la vuelta.
function dailyArt(p, seed) {
  const day = Math.floor(Date.UTC(Math.floor(seed / 1e4), Math.floor(seed / 100) % 100 - 1, seed % 100) / 864e5), [, cand] = poolOf(p), n = cand.length;
  return [cand[((day % n) + n) % n], Math.floor(day / n) % 2 === 1];
}
function makeLevel(l, mode, seed, daily = false) {
  if (!MODE_TUNE[mode]) mode = 'facil';
  const p = levelSpec(l, mode), r = rng(seed), [i, mirror] = daily ? dailyArt(p, seed) : dealArt(l, mode);
  // todos los dibujos se resuelven sin regalos (lo comprueba test.js); por si acaso, con gift 0 se regalan las casillas justas
  const lv = dress(ARTS[i], p, mirror, r) || dress(ARTS[i], { ...p, gift: 0 }, mirror, r);
  lv.spec = p; lv.lives = p.lives; lv.hints = p.hints;
  lv.seconds = p.timer ? Math.ceil(lv.R * lv.C * p.sec / 5) * 5 + 30 : 0;
  return lv;
}

// ---------- partida (la usan la interfaz, el bot de pruebas y la pista) ----------
function newGame(lv) {
  const g = { lv, board: new Int8Array(lv.R * lv.C).fill(-1), rev: revealOf(lv), doneRows: lv.rowClues.map(() => false), doneCols: lv.colClues.map(() => false), won: false };
  for (const i of lv.gifts) g.board[i] = lv.sol[i];
  checkLines(g, [...Array(lv.R * lv.C).keys()]); return g;
}
const boardDom = g => Uint8Array.from(g.board, v => v < 0 ? full(g.lv.k) : 1 << v);
// tras cambiar casillas: destapar pistas, dar por hechas las líneas completas (se tachan sus huecos) y ver si está ganado
function checkLines(g, cells) {
  const { lv } = g, rows = new Set(cells.map(i => Math.floor(i / lv.C))), cols = new Set(cells.map(i => i % lv.C)), out = { rows: [], cols: [], revealed: [] };
  for (const [t, set] of [[0, rows], [1, cols]]) for (const x of set) { const idx = lineIdx(lv, t, x), vis = t ? g.rev.cols : g.rev.rows, done = t ? g.doneCols : g.doneRows;
    if (!vis[x] && idx.some(i => g.board[i] > 0)) { vis[x] = true; out.revealed.push([t, x]) }
    if (!done[x] && idx.every(i => !lv.sol[i] || g.board[i] > 0)) { done[x] = true; (t ? out.cols : out.rows).push(x);
      for (const i of idx) if (g.board[i] < 0) g.board[i] = 0 } }
  g.won = lv.sol.every((v, i) => !v || g.board[i] === v);
  return out;
}
// El jugador pone v (0 = X, 1..k = color) en la casilla i. 'skip' si ya estaba puesta; 'err' si no era así (la casilla se corrige).
function move(g, i, v) {
  if (g.won || g.board[i] >= 0) return { k: 'skip' };
  const ok = g.lv.sol[i] === v; g.board[i] = g.lv.sol[i];
  // una X automática por línea completa puede tachar otras casillas: se devuelven también esas líneas
  return { k: ok ? 'ok' : 'err', ...checkLines(g, [i]) };
}
// Pista: una casilla sin tocar que se deduce con la lógica de filas y columnas (primero las que van rellenas).
function hintCell(g) {
  const d = boardDom(g), rev = { rows: g.rev.rows.slice(), cols: g.rev.cols.slice() };
  for (const passes of [1, 1e9]) { const e = d.slice(); propagate(g.lv, e, { rows: rev.rows.slice(), cols: rev.cols.slice() }, passes);
    const open = [...e.keys()].filter(i => g.board[i] < 0 && single(e[i]));
    if (open.length) return open.find(i => e[i] !== 1) ?? open[0] }
  return -1;
}

// ---------- pantalla (pura, para poder probarla): tamaño de casilla, márgenes de pistas y zoom ----------
const MIN_CELL = 28;
function layout(lv, W, H, zoom) {
  const rd = Math.max(1, ...lv.rowClues.map(c => c.length)), cd = Math.max(1, ...lv.colClues.map(c => c.length));
  const fit = q => Math.min((W - rd * q - 6) / lv.C, (H - cd * q - 6) / lv.R);
  let q = 22, cs = fit(q); if (cs < 30) { q = 17; cs = fit(q) } if (cs < MIN_CELL) { q = 14; cs = fit(q) }
  const needZoom = cs < MIN_CELL, zoomed = needZoom && zoom;
  if (zoomed) { cs = 30; q = 16 } else cs = Math.min(cs, 52);
  const gw0 = rd * q + 6, gh0 = cd * q + 6, gridW = lv.C * cs, gridH = lv.R * cs;
  // sin zoom se centra el conjunto; con zoom las pistas quedan pegadas al borde y el tablero se mueve debajo
  const ex = zoomed ? 0 : Math.max(0, (W - gw0 - gridW) / 2), ey = zoomed ? 0 : Math.max(0, (H - gh0 - gridH) / 2);
  return { cs, q, needZoom, zoomed, gw: gw0 + ex, gh: gh0 + ey, vw: W - gw0 - ex, vh: H - gh0 - ey, gridW, gridH, W, H };
}
const clampPan = (L, px, py) => [Math.min(0, Math.max(Math.min(0, L.vw - L.gridW), px)), Math.min(0, Math.max(Math.min(0, L.vh - L.gridH), py))];
// punto de la pantalla (en píxeles del svg) → { zone: 'grid' | 'rows' | 'cols' | 'corner', r, c }
function hit(L, px, py, x, y) {
  if (x < L.gw && y < L.gh) return { zone: 'corner' };
  if (x < L.gw) return { zone: 'rows', r: Math.floor((y - L.gh - py) / L.cs) };
  if (y < L.gh) return { zone: 'cols', c: Math.floor((x - L.gw - px) / L.cs) };
  return { zone: 'grid', r: Math.floor((y - L.gh - py) / L.cs), c: Math.floor((x - L.gw - px) / L.cs) };
}

if (typeof module !== 'undefined') module.exports = { rng, PAL, ARTS, TIERS, artSize, cluesOf, lineSolve, propagate, puzzleOf, dress, logicSolvable, startDom, revealOf, solvedDom,
  levelSpec, makeLevel, newGame, move, hintCell, checkLines, layout, clampPan, hit, MIN_CELL, WORLD_LEN, MECH_AT, MODE_TUNE };
