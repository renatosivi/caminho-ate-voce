/* Mapas e regras de movimento.
   T pinheiro · P pinheiro enfeitado · . neve · = trilha · , moitas de neve
   ~ água · I gelo · r pedra · L poste · m boneco de neve · c bengala doce */
const FASES = [
  {
    nome: 'VILA DOS PINHEIROS', musica: 'vila', noite: 0,
    mapa: [
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TTTTTTTTT..==..TTTTTTTTT',
      'TTTTTTTTTT.==.TTTTTTTTTT',
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'T..........==..........T',
      'T..........==..........T',
      'T.......m..==..m.......T',
      'T.........L==L.........T',
      'T.........====.........T',
      'T,,..=====....=====..,,T',
      'T,,..=............=....T',
      'T....=............=....T',
      'T....=............=....T',
      'T....==============....T',
      'T..........==..........T',
      'T..........==..........T',
      'T......L...==.......,,.T',
      'TTT..,,....==...c.c.,,.T',
      'TTTT.......==........TTT',
      'TTTTT......==......TTTTT',
      'TTTTTT.....==.....TTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    inicio: [11, 19],
    portao: [[11, 3], [12, 3]],
    objetivo: { tipo: 'presente', total: 5, rotulo: 'Presentes' },
    itens: [[8, 14], [2, 8], [21, 8], [7, 5], [19, 18]],
    casas: [[2, 4, 'vermelha'], [17, 4, 'azul'], [2, 14, 'verde'], [17, 14, 'marrom']],
    arvore: [10, 10],
    npcs: [
      { x: 13, y: 5, tipo: 'noel' }, { x: 8, y: 17, tipo: 'duende' },
      { x: 6, y: 18, tipo: 'boneco' }, { x: 15, y: 12, tipo: 'pinguim', fala: 'pinguim' },
    ],
    placas: [{ x: 13, y: 19, fala: 'placa1' }],
  },
  {
    nome: 'BOSQUE CONGELADO', musica: 'bosque', noite: 0.14,
    mapa: [
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TTTT.......==.......TTTT',
      'TTT..,,....==....,,..TTT',
      'TT.........==.........TT',
      'TT....L...........L...TT',
      'TTTTT..............TTTTT',
      'TTTTTIIIIIIIIIIIrIITTTTT',
      'TTTTTIrIIIIIIIIIIIITTTTT',
      'TTTTTIIIIIIrIIIIIIITTTTT',
      'TTTTTIIIIIIIIIIIIrITTTTT',
      'TTTTTIIIrIIIIIIIIIITTTTT',
      'TTTTTIIIIIIIIrIIIIITTTTT',
      'TT...,.....==.....,...TT',
      'T..........==..........T',
      'T~~~~~TTT..==..TTTT....T',
      'T....~.TT..==..TT..TT..T',
      'T....~.....==.......T..T',
      'T....~.TT..==..TTTT.T..T',
      'T~~~~~TTT..==..T....T..T',
      'TTTTTTTTT..==..T.TTTT..T',
      'TTTTTTTTTT.==..........T',
      'TTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    inicio: [11, 22],
    portao: [[11, 2], [12, 2]],
    objetivo: { tipo: 'sino', total: 3, rotulo: 'Sinos' },
    penas: [[4, 15], [20, 14], [16, 20]], // levam até a coelhinha (só nesta fase)
    itens: [[2, 18], [14, 10], [19, 20]],
    npcs: [{ x: 13, y: 4, tipo: 'rena' }, { x: 9, y: 14, tipo: 'pinguim', fala: 'pinguimGelo' }],
    placas: [{ x: 13, y: 15, fala: 'placa2' }],
  },
  {
    nome: 'MONTANHA DA ESTRELA', musica: 'montanha', noite: 0.6,
    mapa: [
      'TTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTTT..........TTTTTTT',
      'TTTTTT............TTTTTT',
      'TTTTTT.P........P.TTTTTT',
      'TTTTTT............TTTTTT',
      'TTTTTT............TTTTTT',
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TTTT.......==.......TTTT',
      'TT....,,...==...,,....TT',
      'T..........==..........T',
      'Trrrrrrrr..==..rrrrrrrrT',
      'T..........==..........T',
      'T..........==..........T',
      'T~~~~~~~~~~==~~~~~~~~~~T',
      'T..........==..........T',
      'T..,,......==......,,..T',
      'Trrrr......==......rrrrT',
      'T..........==..........T',
      'T....TTTT..==..TTTT....T',
      'T..........==..........T',
      'TT.........==.........TT',
      'TTTT.......==.......TTTT',
      'TTTTTTTT...==...TTTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    inicio: [11, 22],
    portao: [[11, 6], [12, 6]],
    objetivo: { tipo: 'lampiao', total: 3, rotulo: 'Lamparinas' },
    itens: [[2, 9], [21, 12], [3, 17]],
    cabana: [9, 1],
    npcs: [{ x: 13, y: 20, tipo: 'coruja' }, { x: 12, y: 4, tipo: 'renato' }],
    placas: [{ x: 10, y: 20, fala: 'placa3' }],
  },
];

const Regras = (() => {
  const SOLIDOS = 'TP~rLmc';
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const chave = (x, y) => x + ',' + y;

  /* Cria o estado de uma fase a partir da definição. */
  function montar(def) {
    const f = { def, w: def.mapa[0].length, h: def.mapa.length, ocupado: new Set(), aberto: !def.portao };
    const ocupar = (x, y, w = 1, h = 1) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) f.ocupado.add(chave(x + i, y + j));
    };
    (def.casas || []).forEach(([x, y]) => ocupar(x, y, 4, 3));
    if (def.arvore) ocupar(def.arvore[0], def.arvore[1], 4, 2);
    if (def.cabana) ocupar(def.cabana[0], def.cabana[1], 6, 3);
    def.npcs.forEach(n => ocupar(n.x, n.y));
    def.placas.forEach(p => ocupar(p.x, p.y));
    if (def.objetivo.tipo === 'lampiao') def.itens.forEach(([x, y]) => ocupar(x, y));
    return f;
  }

  function tile(f, x, y) {
    if (y < 0 && f.def.mapa[0][x] === '=') return '=';
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) return 'T';
    return f.def.mapa[y][x];
  }

  const noPortao = (f, x, y) => (f.def.portao || []).some(p => p[0] === x && p[1] === y);

  function bloqueado(f, x, y) {
    if (y < 0 || SOLIDOS.includes(tile(f, x, y))) return true;
    if (f.ocupado.has(chave(x, y))) return true;
    return !f.aberto && noPortao(f, x, y);
  }

  /* Um passo (no gelo, desliza até bater). Devolve a lista de casas percorridas. */
  function andar(f, x, y, dir) {
    const [dx, dy] = DIRS[dir];
    let cx = x + dx, cy = y + dy;
    if (bloqueado(f, cx, cy)) return null;
    const caminho = [[cx, cy]];
    while (tile(f, cx, cy) === 'I' && !bloqueado(f, cx + dx, cy + dy)) {
      cx += dx; cy += dy;
      caminho.push([cx, cy]);
    }
    return caminho;
  }

  /* Voo por cima de até 2 casas de água. */
  function voar(f, x, y, dir) {
    const [dx, dy] = DIRS[dir];
    if (tile(f, x + dx, y + dy) !== '~') return null;
    let n = 1;
    while (n <= 2 && tile(f, x + dx * n, y + dy * n) === '~') n++;
    const fx = x + dx * n, fy = y + dy * n;
    return bloqueado(f, fx, fy) ? null : [[fx, fy]];
  }

  /* Busca o caminho mais curto até que alvo(x, y) seja verdadeiro. */
  function buscar(f, x, y, alvo, podeVoar) {
    const visto = new Set([chave(x, y)]);
    const fila = [{ x, y, rota: [] }];
    while (fila.length) {
      const a = fila.shift();
      for (const dir in DIRS) {
        const p = andar(f, a.x, a.y, dir) || (podeVoar ? voar(f, a.x, a.y, dir) : null);
        if (!p) continue;
        const [nx, ny] = p[p.length - 1];
        const rota = a.rota.concat(p);
        if (p.some(([px, py]) => alvo(px, py))) return rota;
        if (visto.has(chave(nx, ny))) continue;
        visto.add(chave(nx, ny));
        fila.push({ x: nx, y: ny, rota });
      }
    }
    return null;
  }

  return { montar, tile, bloqueado, noPortao, andar, voar, buscar, DIRS, chave };
})();

if (typeof module !== 'undefined') module.exports = { FASES, Regras };
