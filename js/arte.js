/* Pixel art original, toda desenhada por código. */
const Arte = (() => {
  const PAL = {
    k: '#2e2a44', w: '#ffffff', s: '#dfe6f5', d: '#aab6da', p: '#f6a9c1', n: '#e06a8c',
    g: '#3fd477', G: '#14803f', r: '#d8323c', R: '#9c1f30', y: '#ffd34d', Y: '#c98a18',
    b: '#3b6fd1', B: '#263f80', h: '#2b1b22', H: '#5d3b48', f: '#ffdcc4', F: '#eeb296',
    m: '#a8525a', o: '#a06c3c', O: '#5c3a24', v: '#2f9a63', V: '#1d6b45',
    j: '#24212f', J: '#575170', c: '#cdd5e8', u: '#9a7064', z: '#121017', t: '#0e0c12', x: '#8b1a2b', X: '#63101f',
    i: '#3b241c', I: '#714b37', a: '#f5cbaa', A: '#dea887', q: '#b8735f', e: '#77829f',
  };

  function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function criar(w, h, desenho) { const c = tela(w, h); desenho(c.getContext('2d')); return c; }
  function de(linhas) {
    const w = Math.max(...linhas.map(l => l.length));
    return criar(w, linhas.length, g => linhas.forEach((l, y) => {
      for (let x = 0; x < l.length; x++) if (PAL[l[x]]) { g.fillStyle = PAL[l[x]]; g.fillRect(x, y, 1, 1); }
    }));
  }
  function espelho(src) {
    return criar(src.width, src.height, g => { g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); });
  }

  /* ---------- primitivas sem serrilhado ---------- */
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  function oval(g, cx, cy, rx, ry, c) {
    g.fillStyle = c;
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + ry * 0.8))));
      g.fillRect((cx - w) | 0, (cy + y) | 0, w * 2 + 1, 1);
    }
  }
  const bola = (g, cx, cy, rx, ry, c, borda = PAL.k) => { oval(g, cx, cy, rx + 1, ry + 1, borda); oval(g, cx, cy, rx, ry, c); };
  const caixa = (g, x, y, w, h, c, borda = PAL.k) => { rect(g, x - 1, y - 1, w + 2, h + 2, borda); rect(g, x, y, w, h, c); };
  function sorteio(semente) {
    let s = semente * 9301 + 49297;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }

  /* ======================= PERSONAGENS ======================= */
  const PERNAS = [ /* short preto */
    ['....kzzzzzzk....', '....kffkkffk....', '...kOOOkkOOOk...', '...kkkkkkkkkk...'],
    ['....kzzzzzzk....', '...kfffkkOOk....', '...kOOOk.kkk....', '...kkkkk........'],
    ['....kzzzzzzk....', '....kOOkkfffk...', '....kkk.kOOOk...', '........kkkkk...'],
  ];
  const PERNAS_LADO = [
    ['.....kzzzzk.....', '.....kffffk.....', '....kOOOOOk.....', '....kkkkkkk.....'],
    ['....kzzzzzzk....', '...kffk..kffk...', '..kOOOk..kOOk...', '..kkkkk..kkkk...'],
    ['.....kzzzzk.....', '......kffk......', '.....kOOOk......', '.....kkkkk......'],
  ];
  const CABECA = [
    '................', '.....kkkkkk.....', '...kkhhhhhhkk...', '..khhhHHhhhhhk..',
    '.khhHHhhhhhhhhk.', '.khhhhhhhhhhhhk.',
  ];
  const TOPO = CABECA.slice(0, 5);
  const KEDJA = {
    down: [...TOPO, '.krrrrrrrrrrrrk.',
      '.khhhhffffhhhhk.', '.khhffffffffhhk.', '.khhfkffffkfhhk.', '.khhfkffffkfhhk.',
      '.khhpffmmffphhk.', '.khhhffffffhhhk.', '.khhhkkkkkkhhhk.', '.khhkvvvvvvkhhk.',
      '.khhkxxvvxxkhhk.', '.khcxxxvvxxxOhk.', '.khfxxxxxxxxfhk.', '.khkxxxxxxxxkhk.', '.kkkxxxxxxxxkkk.'],
    up: [...TOPO, '.krrrrrrrrrrrrk.',
      '.khhHhhhhhhhhhk.', '.khhHhhhhhhhhhk.', '.khhHhhhhhhhhhk.', '..khhhhhhhhHhk..',
      '..khhhhhhhhHhk..', '.kvkhhhhhhhHkvk.', '.kxxkhhhhhhkxxk.', 'kxxxkhHhhhhkxxxk',
      'kcxkhhHhhhhhkxxk', 'kfkxkhhhhhhkxkfk', '.kxxxkhhhhkxxxk.', '.kxxxxkkkkxxxxk.', '.kxxxxxxxxxxxxk.'],
    left: [
      '................', '.....kkkkkk.....', '...kkhhhhhhkk...', '..khhHHhhhhhhk..',
      '..khHhhhhhhhhhk.', '.krrrrrrrrrhhhk.', '.khhfhhhhhhhhhk.', '.kfffffhhhhhhhk.',
      '.kfkffffhhhhhhk.', '.kfkffffhhhhhhk.', '.kpfffffhhhhhhk.', '..kmffffhhhhhhk.',
      '...kkkkkhhhhhhk.', '...kvvvvhhhhhhk.', '...kxxvvhhhhhhk.', '...kxxxxkhhhhhk.',
      '...kcffxxkhhhhk.', '...kxxxxxxkhhk..', '...kxxxxxxxkk...'],
  };
  const RENATO = [
    '......kkkkkk......', '....kkiiiiiikk....', '...kiiiIIIiiiik...', '..kiiIIiiiiiiiik..',
    '..kiiIiiiiiiiiik..', '..kiiiiaaaaiiiik..', '..kiiaaaaaaaaiik..', '..kiiaaaaaaaaiik..',
    '..kiiaiiaaiiaiik..', '..kiiaakaakaaiik..', '..kiiaaaaAaaaiik..', '..kiiaaiiiiaaiik..',
    '..kiiaaaaaaaaiik..', '..kiikaaaaaakiik..', '..kiikkAAAAkkiik..',
    '..kiijkttttkjiik..', '.kjiijttttttjiijk.', 'kjJjkjwtwwtwjkjJjk', 'kjjjkjwwwwwwjkjjjk',
    'kcckkctwttwtckkcck', 'kaak.kjttttjk.kaak', '.....kkkkcckkkk...',
    '....kzzzkkzzzk....', '....kzzzkkzzzk....', '....kzzzkkzzzk....', '...kjcjjkkjjcjk...',
    '...kkkkkkkkkkkk...'];

  const RENATO_LADO = [
    '......kkkkkk......', '....kkiiiiiikk....', '...kiiIIIiiiiik...', '..kiiIiiiiiiiiik..',
    '..kiiiiiiiiiiiik..', '.kiiaiiiiiiiiiik..', '.kaaaaiiiiiiiiik..', '.kaaaaaaiiiiiiik..',
    '.kaiiiaaiiiiiiik..', '.kaakaaaaiiiiiik..', 'kaaaaaaaiiiiiiik..', '.kiiiaaaaiiiiiik..',
    '.kaaaaaaaiiiiik...', '..kaaaaaakiiiik...', '...kkkkaak.kk.....',
    '....kjjttkiiik....', '...kjjttjjiiijjk..', '..kjtwtjjJiiijjk..', '..kjtwwjjJjjjjk...',
    '..kjtwtjjJjjjk....', '..kaajjjjJjjjk....', '....kkcckkkkkk....', '.....kzzzzzzk.....',
    '.....kzzzzzzk.....', '.....kzzzzzzk.....', '....kjcjjjjjk.....', '....kkkkkkkkk.....'];

  const andante = (corpo, pernas) => pernas.map(p => de([...corpo, ...p]));
  function kedja() {
    const mechas = (quadros, areas) => quadros.map(q => criar(q.width, q.height, g => {
      g.drawImage(q, 0, 0); areas.forEach(([x, y, w, h]) => rect(g, x, y, w, h, PAL.h));
    }));
    const left = mechas(andante(KEDJA.left, PERNAS_LADO), [[9, 17, 4, 3], [10, 20, 2, 1]]);
    return {
      down: mechas(andante(KEDJA.down, PERNAS), [[2, 17, 2, 4], [12, 17, 2, 4]]),
      up: mechas(andante(KEDJA.up, PERNAS), [[4, 16, 8, 3], [5, 19, 6, 2]]),
      left, right: left.map(espelho),
    };
  }

  /* ---------- coelhinha ---------- */
  const ORELHAS = c => [
    '....kk....kk....', '...kwwk..kwwk...',
    ...Array(4).fill(`...kw${c}k..k${c}wk...`), `...kw${c}wkkw${c}wk...`,
    '...kwwwwwwwwk...', '..kwwwwwwwwwwk..', '.kwwwwwwwwwwwwk.',
  ];
  const COELHA_FRENTE = [...ORELHAS('p'),
    '.kwwGwwwwwGwwwk.', '.kwwggwwwwggwwk.', '.kwwGGwwwwGGwwk.', '.kwppwwnnwwppwk.',
    '..kwwwwkkwwwwk..', '...kkwwwwwwkk...', '...kswwwwwwsk...', '..kswwwwwwwwsk..',
    '..kwwkwwwwkwwk..', '..kwwkwwwwkwwk..', '..ksskwwwwkssk..', '...kkswwwwskk...',
    '...kwwwkkwwwk...', '...kkkk..kkkk...'];
  const COELHA_COSTAS = [...ORELHAS('s'),
    '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kswwwwwwwwwwsk.', '.kswwwwwwwwwwsk.',
    '..ksswwwwwwssk..', '...kkswwwwskk...', '...kwwwwwwwwk...', '..kwwwwwwwwwwk..',
    '..kwwwkkkkwwwk..', '..kwwkwwwwkwwk..', '..kwwkswwskwwk..', '...kkwkkkkwkk...',
    '...kwwwk.kwwwk..', '...kkkk...kkkk..'];
  const COELHA_LADO = [
    '......kk..kk....', '.....kwwkkwwk...', '.....kwpkkwpk...', '.....kwpkkwpk...',
    '......kwpkkwpk..', '......kwpkkwpk..', '......kwwwwwwk..', '....kkwwwwwwwk..',
    '...kwwwwwwwwwwk.', '..kwwwwwwwwwwwk.', '..kwGwwwwwwwwwk.', '..kwggwwwwwwwwk.',
    '..kwGGwwwwwwwk..', '.knwwwwppwwwwk..', '..kwwwwwwwwwk...', '...kkwwwwwkk....',
    '....kwwwwwwsk...', '...kwwwwwwwwsk..', '...kwkwwwwwwwwk.', '...kwkwwwwwwwwsk',
    '...kwkwwwwwsswwk', '....kkwwwwwkkkk.', '...kwwwkkwwwk...', '...kkkk..kkkk...'];
  const ASA_ALTA = [
    '........kkk.', '......kkwwwk', '.....kwwwwwk', '....kwwwwwsk', '...kwwwwwwsk', '..kwwwwwsdk.',
    '.kwwwwwwwsk.', '.kwwwwsswsk.', 'kwwwwwwwsdk.', 'kwwwsswwsk..', 'kwwwwwwsdk..', 'kwwsswwsk...',
    'kwwwwwsk....', 'kwwskwsk....', '.kkk.kk.....'];
  const ASA_BAIXA = [
    'kkk.........', 'kwwkkk......', 'kwwwwwkk....', 'kwwwwwwwk...', 'kwsswwwwwk..', 'kwwwwsswwsk.',
    'kwwwwwwwwwsk', '.kwsswwsswsk', '.kwwwwwwwwsk', '..kskwwskwsk', '...k.ksk.ksk', '......k...k.'];

  function coelha() {
    const asas = [de(ASA_ALTA), de(ASA_BAIXA)], asasE = asas.map(espelho), ay = [4, 12];
    const frente = de(COELHA_FRENTE), costas = de(COELHA_COSTAS), lado = de(COELHA_LADO);
    const quadro = fn => [0, 1].map(i => criar(36, 28, g => fn(g, i)));
    const left = quadro((g, i) => { g.drawImage(lado, 9, 3); g.drawImage(asas[i], 20, ay[i]); });
    return {
      down: quadro((g, i) => { g.drawImage(asas[i], 23, ay[i] + 1); g.drawImage(asasE[i], 1, ay[i] + 1); g.drawImage(frente, 10, 3); }),
      up: quadro((g, i) => { g.drawImage(costas, 10, 3); g.drawImage(asas[i], 21, ay[i] + 2); g.drawImage(asasE[i], 3, ay[i] + 2); }),
      left, right: left.map(espelho),
    };
  }

  /* ---------- moradores ---------- */
  const NPC = {
    noel: ['......kkkk......', '....kkrrrrkk....', '...krrrrrrrrkww.', '..krrrrrrrrrrwwk', '..kwwwwwwwwwwkk.',
      '..kwwwwwwwwwwk..', '..kffffffffffk..', '..kfkffffffkfk..', '..kffffnnffffk..', '.kwwwfwwwwfwwwk.',
      '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', 'krkwwwwwwwwwwkrk', 'krrkwwwwwwwwkrrk', 'krrrkwwwwwwkrrrk',
      'kwwrrrkwwkrrrwwk', 'kffkkkkyykkkkffk', '.kkrrrrwwrrrrkk.', '..krrrrwwrrrrk..', '..kwwwwwwwwwwk..',
      '...kkkk..kkkk...', '..kOOOOk.kOOOOk.', '..kkkkk..kkkkkk.'],
    duende: ['.......kk.......', '......kvvk......', '.....kvvvvk.....', '....kvvvvvvk....', '...kvvvvvvvvk...',
      '..krrrrrrrrrrk..', 'kfkoffffffffokfk', '.kfffkffffkfffk.', '..kffkffffkffk..', '..kfpffffffpfk..',
      '...kfffmmfffk...', '....kkffffkk....', '...krrrrrrrrk...', '..kvvvrrrrvvvk..', '.kfkvvvvvvvvkfk.',
      '...kvvyyyyvvk...', '...kvvvvvvvvk...', '....kVVkkVVk....', '...krrrk.krrrk..', '...kkkkk.kkkkk..'],
    rena: ['.Ok..........kO.', '.OOk.O....O.kOO.', '..OOOO....OOOO..', '....OOk..kOO....', '.kk..kOkkOk..kk.',
      'koFk.kooook.kFok', '.kookooooookook.', '..kkooooooookk..', '...kokooookok...', '...kokooookok...',
      '...koooffoook...', '....koffffok....', '....kofkkfok....', '...krryyyyrrk...', '..kooooyyooook..',
      '..koooffffoook..', '..koooffffoook..', '..koOkkkkkkOok..', '..kOk......kOk..', '..kkk......kkk..'],
    pinguim: ['.....kkkk.....', '...kkBBBBkk...', '..kBBBBBBBBk..', '..kBwwBBwwBk..', '..kwwkwwkwwk..',
      '..kBwwyywwBk..', '..krrrrrrrrk..', '.kBkrrwwwwkBk.', 'kBBkwwwwwwkBBk', 'kBkBwwwwwwBkBk',
      'kk.kwwwwwwk.kk', '...kwwwwwwk...', '...kBwwwwBk...', '..kyyk..kyyk..', '..kkkk..kkkk..'],
    coruja: ['..kk........kk..', '..kokkkkkkkkok..', '..kooooooooook..', '.kowwwwoowwwwok.', '.kowykwoowkywok.',
      '.kowwwwyywwwwok.', '.koooooyyoooook.', '.kOkoffffffokOk.', '.kOkofofofookOk.', '.kOkoffffffokOk.',
      '.kOOkffffffkOOk.', '..kkkooooookkk..', '....kyk..kyk....', '...kOOOOOOOOk...', '...kOoOOOOoOk...',
      '...kOOOOoOOOk...', '...kkkkkkkkkk...'],
  };

  /* ========================= CHÃO ========================= */
  function neve(semente) {
    return criar(16, 16, g => {
      const r = sorteio(semente + 3);
      rect(g, 0, 0, 16, 16, '#eef4fd');
      for (let i = 0; i < 5; i++) rect(g, r() * 15, r() * 15, 2, 1, '#dce7f7');
      for (let i = 0; i < 3; i++) rect(g, r() * 15, r() * 15, 1, 1, '#ffffff');
    });
  }
  function trilha(semente) {
    return criar(16, 16, g => {
      const r = sorteio(semente + 40);
      rect(g, 0, 0, 16, 16, '#d3ddee');
      for (let i = 0; i < 9; i++) rect(g, r() * 15, r() * 15, 2, 1, '#bfcbe2');
      for (let i = 0; i < 6; i++) rect(g, r() * 15, r() * 15, 1, 1, '#e8eefa');
    });
  }
  const moitas = criar(16, 16, g => {
    g.drawImage(neve(9), 0, 0);
    [[3, 6], [10, 4], [8, 12], [13, 11], [2, 13]].forEach(([x, y]) => {
      rect(g, x - 2, y, 6, 2, '#c5d4ee'); rect(g, x - 1, y - 1, 4, 1, '#ffffff');
      rect(g, x, y - 3, 1, 3, '#5f9a86'); rect(g, x + 2, y - 2, 1, 2, '#5f9a86'); rect(g, x - 2, y - 1, 1, 1, '#5f9a86');
    });
  });
  function gelo(semente) {
    return criar(16, 16, g => {
      const r = sorteio(semente + 70);
      rect(g, 0, 0, 16, 16, '#a9daf2');
      rect(g, 0, 15, 16, 1, '#93c9ea'); rect(g, 15, 0, 1, 16, '#93c9ea');
      const x = 2 + r() * 6 | 0, y = 3 + r() * 6 | 0;
      for (let i = 0; i < 5; i++) rect(g, x + i, y + 5 - i, 2, 1, '#e4f7ff');
      for (let i = 0; i < 3; i++) rect(g, x + 4 + i, y + 7 - i, 1, 1, '#d3f0ff');
    });
  }
  const agua = [0, 1].map(q => criar(16, 16, g => {
    rect(g, 0, 0, 16, 16, '#2d66a8');
    [[1, 4], [9, 9], [3, 13], [11, 2]].forEach(([x, y]) => {
      rect(g, x + q * 2, y, 4, 1, '#5b9bd8'); rect(g, x + 1 + q * 2, y - 1, 2, 1, '#8cc4ee');
    });
  }));
  const ponte = criar(16, 16, g => {
    rect(g, 0, 0, 16, 16, '#a06c3c');
    for (let y = 0; y < 16; y += 4) { rect(g, 0, y, 16, 1, '#5c3a24'); rect(g, 0, y + 1, 16, 1, '#c99a66'); }
    rect(g, 3, 2, 1, 1, '#2e2a44'); rect(g, 12, 10, 1, 1, '#2e2a44');
  });

  /* ======================== CENÁRIO ======================== */
  function pinheiro(variante) {
    return criar(24, 36, g => {
      oval(g, 12, 33, 9, 2, 'rgba(70,90,140,.28)');
      rect(g, 10, 28, 5, 6, '#3d2617'); rect(g, 11, 28, 3, 6, '#6b4128');
      const cores = variante === 2 ? ['#1c5c4a', '#2a7c60'] : ['#1d5c3c', '#2d7d4e'];
      [[13, 30, 11], [7, 22, 9], [1, 14, 7]].forEach(([topo, base, meia], andar) => {
        for (let y = topo; y <= base; y++) {
          const t = (y - topo) / (base - topo), w = Math.round(1 + (meia - 1) * t);
          rect(g, 12 - w - 1, y, w * 2 + 3, 1, '#123528');
          rect(g, 12 - w, y, w, 1, cores[1]); rect(g, 12, y, w + 1, 1, cores[0]);
          if (t < 0.3) rect(g, 12 - w, y, w * 2 + 1, 1, '#f4f8ff');
        }
        for (let x = 12 - meia; x <= 12 + meia; x += 4) {
          rect(g, x, base - 1, 2, 2, '#f4f8ff'); rect(g, x, base + 1, 2, 1, '#123528');
        }
        if (andar === 0 && variante === 1) rect(g, 6, base - 6, 5, 1, '#f4f8ff');
      });
      if (variante === 3) {
        [[8, 26, '#ff4b55'], [15, 27, '#ffd34d'], [13, 20, '#4bc8ff'], [9, 17, '#ffd34d'], [12, 11, '#ff4b55'], [17, 24, '#ff7ad9']]
          .forEach(([x, y, c]) => { rect(g, x, y, 2, 2, c); rect(g, x, y, 1, 1, '#fff'); });
        rect(g, 11, 0, 3, 3, '#ffd34d'); rect(g, 10, 1, 5, 1, '#ffd34d'); rect(g, 12, 1, 1, 1, '#fff');
      }
    });
  }
  /* versão baixa: usada logo abaixo de um caminho, para não esconder quem passa */
  function pinheiroBaixo(variante) {
    return criar(20, 22, g => {
      oval(g, 10, 19, 8, 2, 'rgba(70,90,140,.28)');
      rect(g, 8, 17, 4, 4, '#6b4128');
      const cores = variante === 2 ? ['#1c5c4a', '#2a7c60'] : ['#1d5c3c', '#2d7d4e'];
      [[7, 18, 9], [1, 11, 6]].forEach(([topo, base, meia]) => {
        for (let y = topo; y <= base; y++) {
          const t = (y - topo) / (base - topo), w = Math.round(1 + (meia - 1) * t);
          rect(g, 10 - w - 1, y, w * 2 + 3, 1, '#123528');
          rect(g, 10 - w, y, w, 1, cores[1]); rect(g, 10, y, w + 1, 1, cores[0]);
          if (t < 0.3) rect(g, 10 - w, y, w * 2 + 1, 1, '#f4f8ff');
        }
        for (let x = 10 - meia; x <= 10 + meia; x += 4) { rect(g, x, base - 1, 2, 2, '#f4f8ff'); rect(g, x, base + 1, 2, 1, '#123528'); }
      });
    });
  }
  const pedra = criar(16, 18, g => {
    oval(g, 8, 15, 7, 2, 'rgba(70,90,140,.25)');
    bola(g, 8, 10, 6, 5, '#8d97b4'); oval(g, 9, 12, 5, 3, '#737d9d');
    oval(g, 7, 7, 5, 2, '#ffffff'); rect(g, 3, 8, 2, 2, '#fff'); rect(g, 10, 8, 2, 1, '#fff');
  });
  const poste = criar(16, 32, g => {
    oval(g, 8, 30, 5, 1, 'rgba(70,90,140,.3)');
    caixa(g, 7, 10, 2, 20, '#3a3f63');
    caixa(g, 5, 4, 6, 7, '#ffdf6b'); rect(g, 6, 5, 2, 4, '#fff6c9');
    rect(g, 3, 2, 10, 2, '#3a3f63'); rect(g, 4, 1, 8, 1, '#ffffff'); rect(g, 7, 0, 2, 1, '#3a3f63');
    oval(g, 8, 15, 4, 2, '#1f7a48'); rect(g, 6, 14, 4, 3, '#d8323c'); rect(g, 5, 17, 2, 3, '#d8323c'); rect(g, 9, 17, 2, 3, '#d8323c');
  });
  const bengala = criar(16, 24, g => {
    const pts = [[11, 9], [11, 7], [10, 5], [8, 4], [6, 4], [5, 6]];
    for (let y = 9; y <= 20; y++) pts.push([11, y]);
    pts.forEach(([x, y]) => rect(g, x - 2, y - 1, 5, 4, '#2e2a44'));
    pts.forEach(([x, y]) => rect(g, x - 1, y, 3, 2, ((x + y) >> 1) % 2 ? '#d8323c' : '#ffffff'));
    oval(g, 11, 22, 4, 1, '#ffffff');
  });
  const boneco = criar(20, 28, g => {
    oval(g, 10, 25, 8, 2, 'rgba(70,90,140,.28)');
    bola(g, 10, 20, 7, 5, '#ffffff'); oval(g, 12, 22, 4, 2, '#dfe6f5');
    bola(g, 10, 11, 5, 5, '#ffffff');
    rect(g, 4, 14, 12, 2, '#d8323c'); rect(g, 13, 15, 3, 5, '#d8323c');
    caixa(g, 6, 2, 8, 5, '#2e2a44'); rect(g, 4, 6, 12, 2, '#2e2a44'); rect(g, 6, 5, 8, 1, '#d8323c');
    rect(g, 8, 10, 1, 2, '#2e2a44'); rect(g, 12, 10, 1, 2, '#2e2a44');
    rect(g, 10, 12, 4, 2, '#f08a2c'); rect(g, 10, 19, 1, 1, '#2e2a44'); rect(g, 10, 22, 1, 1, '#2e2a44');
    rect(g, 1, 14, 3, 1, '#5c3a24'); rect(g, 17, 14, 3, 1, '#5c3a24'); rect(g, 1, 12, 1, 2, '#5c3a24'); rect(g, 19, 12, 1, 2, '#5c3a24');
  });
  const placa = criar(16, 18, g => {
    caixa(g, 7, 9, 3, 8, '#5c3a24');
    caixa(g, 2, 3, 13, 8, '#a06c3c'); rect(g, 4, 5, 9, 1, '#5c3a24'); rect(g, 4, 8, 7, 1, '#5c3a24');
    rect(g, 1, 1, 15, 3, '#ffffff'); rect(g, 3, 4, 2, 1, '#fff'); rect(g, 11, 4, 3, 1, '#fff');
  });

  /* ---------- itens ---------- */
  const presente = criar(16, 16, g => {
    caixa(g, 3, 7, 11, 8, '#d8323c'); rect(g, 10, 7, 4, 8, '#b0253a');
    caixa(g, 2, 5, 13, 3, '#e8454f');
    rect(g, 7, 5, 3, 10, '#ffd34d');
    bola(g, 5, 3, 2, 1, '#ffd34d'); bola(g, 11, 3, 2, 1, '#ffd34d'); rect(g, 7, 3, 3, 2, '#c98a18');
  });
  const pena = de(['.........kk...', '.......kkwwk..', '......kwwwsk..', '.....kwwswk...', '....kwwwswwk..',
    '....kwwswwk...', '...kwwswwwk...', '...kwswwwk....', '..kwwswwk.....', '..kwsswk......',
    '..kswkk.......', '.kdkk.........', '.kdk..........', 'kdk...........', 'kk............']);
  const sino = de(['................', '......kk........', '....krrkkrrk....', '....krrrrrrk....', '.....kkyykk.....',
    '....kyywyyYk....', '...kyywyyyyYk...', '...kywyyyyyYk...', '...kywyyyyyYk...',
    '..kyywyyyyyyYk..', '..kyyyyyyyyyYk..', '.kYYYYYYYYYYYYk.', '.kkkkkkkkkkkkkk.',
    '......kYYk......', '.......kk.......']);
  const lampiao = [false, true].map(aceso => criar(16, 30, g => {
    oval(g, 8, 28, 6, 1, 'rgba(70,90,140,.3)');
    caixa(g, 7, 15, 3, 12, '#6b4128'); caixa(g, 4, 26, 9, 2, '#8d97b4');
    caixa(g, 3, 5, 11, 10, aceso ? '#ffcf3d' : '#4b547c');
    if (aceso) { rect(g, 6, 7, 5, 6, '#fff3b0'); rect(g, 8, 8, 2, 4, '#ff8a2c'); }
    else rect(g, 5, 6, 2, 7, '#6a74a0');
    rect(g, 8, 5, 1, 10, '#2e2a44');
    rect(g, 2, 3, 13, 2, '#2e2a44'); rect(g, 4, 2, 9, 1, '#fff'); rect(g, 7, 0, 3, 2, '#2e2a44');
  }));

  function casa(cor) {
    const tons = {
      vermelha: ['#c8424a', '#a32e3c', '#2f7d55', '#23603f'], azul: ['#4a79c4', '#355b9d', '#b33a48', '#8c2838'],
      verde: ['#3f9568', '#2c714d', '#a8413c', '#832f30'], marrom: ['#b8804c', '#94623a', '#3c5f9e', '#2c467a'],
    }[cor];
    return criar(68, 68, g => {
      oval(g, 34, 65, 33, 2, 'rgba(70,90,140,.3)');
      caixa(g, 47, 5, 9, 18, '#9c5a48'); rect(g, 45, 2, 13, 4, '#fff'); rect(g, 49, 12, 6, 1, '#7a4236');
      caixa(g, 6, 34, 56, 31, tons[0]);
      for (let y = 39; y < 65; y += 5) rect(g, 6, y, 56, 1, tons[1]);
      for (let y = 10; y <= 36; y++) {
        const x = Math.round(16 - (y - 10) * 0.56);
        rect(g, x - 1, y, 70 - x * 2, 1, '#2e2a44');
        rect(g, x, y, 68 - x * 2, 1, y % 5 ? tons[2] : tons[3]);
        if (y < 23) rect(g, x, y, 68 - x * 2, 1, y < 21 ? '#ffffff' : '#dfe6f5');
      }
      rect(g, 16, 8, 36, 2, '#2e2a44'); rect(g, 17, 9, 34, 2, '#fff');
      for (let x = 10; x < 58; x += 6) oval(g, x, 23, 3, 2, '#ffffff');
      rect(g, 1, 36, 66, 2, '#2e2a44'); rect(g, 2, 35, 64, 2, '#fff');
      for (let x = 5; x < 64; x += 7) { rect(g, x, 38, 2, 2, '#eaf4ff'); rect(g, x, 40, 1, 1, '#eaf4ff'); }
      caixa(g, 27, 46, 14, 19, '#6b4128'); rect(g, 29, 48, 10, 17, '#80502f'); rect(g, 37, 56, 2, 2, '#ffd34d');
      oval(g, 33, 52, 4, 4, '#1f7a48'); oval(g, 33, 52, 1, 1, '#80502f'); rect(g, 32, 55, 3, 3, '#d8323c');
      [11, 47].forEach(x => {
        caixa(g, x, 45, 11, 10, '#ffd96b'); rect(g, x, 45, 11, 3, '#fff0b8');
        rect(g, x + 5, 45, 1, 10, '#6b4128'); rect(g, x, 50, 11, 1, '#6b4128'); rect(g, x - 2, 56, 15, 2, '#fff');
      });
      rect(g, 4, 63, 22, 3, '#fff'); rect(g, 43, 63, 21, 3, '#fff');
    });
  }
  const cabana = criar(96, 80, g => {
    oval(g, 48, 77, 46, 2, 'rgba(40,50,100,.4)');
    caixa(g, 68, 8, 10, 22, '#8d97b4'); rect(g, 66, 4, 14, 5, '#fff');
    caixa(g, 8, 40, 80, 37, '#94623a');
    for (let y = 40; y < 77; y += 6) { rect(g, 8, y, 80, 2, '#b8804c'); rect(g, 8, y + 5, 80, 1, '#5c3a24'); bola(g, 8, y + 3, 2, 2, '#c99a66'); bola(g, 88, y + 3, 2, 2, '#c99a66'); }
    for (let y = 8; y <= 42; y++) {
      const x = Math.round(44 - (y - 8) * 1.28);
      rect(g, x - 1, y, 98 - x * 2, 1, '#2e2a44'); rect(g, x, y, 96 - x * 2, 1, y % 6 ? '#8c2838' : '#6e1c2c');
      if (y < 27) rect(g, x, y, 96 - x * 2, 1, y < 24 ? '#ffffff' : '#dfe6f5');
    }
    for (let x = 24; x < 76; x += 8) oval(g, x, 27, 4, 2, '#ffffff');
    rect(g, 1, 42, 94, 2, '#2e2a44'); rect(g, 2, 41, 92, 2, '#fff');
    caixa(g, 39, 53, 18, 24, '#6b4128'); rect(g, 41, 55, 14, 22, '#80502f'); rect(g, 52, 66, 2, 2, '#ffd34d');
    oval(g, 48, 61, 5, 5, '#1f7a48'); oval(g, 48, 61, 2, 2, '#80502f'); rect(g, 46, 64, 5, 3, '#d8323c');
    [16, 66].forEach(x => {
      caixa(g, x, 52, 14, 13, '#ffd96b'); rect(g, x, 52, 14, 4, '#fff0b8');
      rect(g, x + 7, 52, 1, 13, '#5c3a24'); rect(g, x, 58, 14, 1, '#5c3a24'); rect(g, x - 2, 66, 18, 2, '#fff');
    });
  });
  const arvorona = criar(68, 88, g => {
    oval(g, 34, 84, 28, 3, 'rgba(70,90,140,.3)');
    caixa(g, 28, 72, 12, 12, '#6b4128');
    [[46, 76, 32], [32, 62, 27], [19, 46, 21], [8, 30, 15]].forEach(([topo, base, meia]) => {
      for (let y = topo; y <= base; y++) {
        const t = (y - topo) / (base - topo), w = Math.round(2 + (meia - 2) * t);
        rect(g, 34 - w - 1, y, w * 2 + 3, 1, '#123528');
        rect(g, 34 - w, y, w, 1, '#2d7d4e'); rect(g, 34, y, w + 1, 1, '#1d5c3c');
        if (t < 0.22) rect(g, 34 - w, y, w * 2 + 1, 1, '#f4f8ff');
      }
      for (let x = 34 - meia; x <= 34 + meia; x += 6) { rect(g, x, base - 2, 3, 3, '#f4f8ff'); rect(g, x, base + 1, 3, 1, '#123528'); }
      for (let x = 34 - meia + 3; x < 34 + meia - 2; x++) rect(g, x, base - 8 + Math.round(Math.sin(x / 6) * 2), 1, 1, '#ffd34d');
    });
    [[0, -8, 3, 8], [0, -5, 5, 2], [-7, 0, 15, 3], [-3, 3, 7, 3], [-5, 6, 4, 3], [2, 6, 4, 3]]
      .forEach(([x, y, w, h]) => rect(g, 33 + x, 9 + y, w, h, '#ffd34d'));
    rect(g, 33, 6, 2, 5, '#fff7c2');
    [[4, 79, '#d8323c'], [52, 78, '#3b6fd1'], [16, 81, '#ffd34d']].forEach(([x, y, c]) => {
      caixa(g, x, y - 4, 11, 9, c); rect(g, x + 5, y - 4, 2, 9, '#fff'); rect(g, x, y - 1, 11, 2, '#fff'); rect(g, x + 3, y - 7, 6, 2, '#fff');
    });
  });
  const LUZES_ARVORE = [[14, 70], [28, 73], [44, 70], [56, 73], [20, 56], [36, 58], [50, 55], [25, 41], [42, 42], [31, 27], [39, 24], [34, 17]];

  /* Portão: arco de 2 casas, fechado e aberto. */
  const portao = [false, true].map(aberto => criar(36, 36, g => {
    [1, 30].forEach(x => { caixa(g, x, 8, 5, 26, '#6b4128'); rect(g, x, 6, 5, 3, '#fff'); for (let y = 10; y < 32; y += 6) rect(g, x, y, 5, 2, '#d8323c'); });
    caixa(g, 4, 5, 28, 4, '#1f7a48'); rect(g, 4, 3, 28, 2, '#fff');
    for (let x = 7; x < 30; x += 5) rect(g, x, 6, 2, 2, x % 2 ? '#ffd34d' : '#ff4b55');
    rect(g, 15, 9, 6, 3, '#d8323c'); rect(g, 17, 9, 2, 6, '#d8323c');
    if (!aberto) {
      for (let x = 8; x < 30; x += 5) { caixa(g, x, 17, 2, 16, '#c99a66'); rect(g, x, 15, 2, 2, '#fff'); }
      caixa(g, 7, 21, 22, 2, '#a06c3c'); caixa(g, 7, 28, 22, 2, '#a06c3c');
      caixa(g, 15, 22, 6, 6, '#ffd34d'); rect(g, 17, 24, 2, 3, '#5c3a24');
    }
  }));

  /* ====================== CENA FINAL ====================== */
  function cenaFinal() {
    return criar(160, 160, g => {
      const linha = (pts, r, cor) => {
        for (const [raio, c] of [[r + 1, PAL.k], [r, cor]]) {
          if (r === 0 && c === PAL.k) continue;
          for (let i = 0; i < pts.length - 1; i++) {
            const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay));
            for (let j = 0; j <= n; j++) oval(g, Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n), raio, raio, c);
          }
        }
      };
      const olhoFeliz = (x, y) => { rect(g, x - 2, y, 1, 1, PAL.k); rect(g, x - 1, y - 1, 3, 1, PAL.k); rect(g, x + 2, y, 1, 1, PAL.k); };
      const LENTE = de(['...qqq...', '.qq...qq.', '.q.....q.', 'q.......q', 'q.......q', 'q.......q', '.q.....q.', '.qq...qq.', '...qqq...']);
      const aro = (cx, cy) => { g.drawImage(LENTE, cx - 4, cy - 4); rect(g, cx - 2, cy - 2, 1, 1, PAL.w); rect(g, cx - 3, cy - 1, 1, 1, PAL.w); };
      const fatia = (y, a, b, cor) => { rect(g, a - 1, y, b - a + 3, 1, PAL.k); rect(g, a, y, b - a + 1, 1, cor); };
      /* chão e pinheiros */
      oval(g, 80, 148, 76, 11, '#cfdcf2'); oval(g, 80, 150, 68, 9, '#eef4fd');
      g.drawImage(pinheiro(3), 0, 80, 36, 72); g.drawImage(pinheiro(3), 124, 80, 36, 72);
      g.drawImage(pinheiro(0), 20, 108); g.drawImage(pinheiro(2), 119, 108);

      /* Kedja: cabelo muito longo, até o quadril, ondulado nas pontas */
      bola(g, 63, 68, 16, 16, PAL.h); caixa(g, 48, 70, 20, 34, PAL.h);
      [[50, 0], [54, 3], [58, 1]].forEach(([x, e]) => linha([[x + 1, 98], [x - 2, 108 + e], [x + 1, 115 + e], [x - 1, 121 + e]], 2, PAL.h));
      rect(g, 48, 70, 20, 34, PAL.h); rect(g, 50, 76, 1, 24, PAL.H); rect(g, 54, 84, 1, 22, PAL.H);
      /* pernas dela: short preto e botas */
      caixa(g, 63, 116, 6, 21, PAL.f); caixa(g, 73, 116, 6, 21, PAL.F);
      caixa(g, 61, 106, 19, 14, PAL.z); rect(g, 71, 113, 1, 7, PAL.k); rect(g, 63, 108, 1, 9, '#3a3648');
      caixa(g, 61, 135, 10, 9, PAL.O); caixa(g, 72, 135, 10, 9, PAL.O);
      /* pernas dele: calça preta e coturnos */
      caixa(g, 84, 112, 10, 27, PAL.z); caixa(g, 96, 112, 10, 27, PAL.z); rect(g, 101, 118, 1, 18, '#3a3648');
      caixa(g, 81, 137, 13, 8, PAL.j); caixa(g, 95, 137, 13, 8, PAL.j);
      [83, 97].forEach(x => { rect(g, x, 139, 7, 2, PAL.c); rect(g, x, 143, 8, 1, PAL.J); });

      /* blusa vermelho-escura */
      for (let y = 80; y <= 108; y++) fatia(y, y < 84 ? 63 : 60, y < 84 ? 76 : y < 97 ? 82 : 80, PAL.x);
      rect(g, 60, 96, 3, 12, PAL.X); rect(g, 62, 107, 18, 1, PAL.X);
      /* jaqueta de couro dele, com a camiseta deathcore na frente */
      for (let y = 73; y <= 113; y++) fatia(y, y < 76 ? 87 : y < 80 ? 83 : 81, y < 76 ? 101 : y < 80 ? 105 : y < 98 ? 108 : 106, PAL.j);
      for (let y = 76; y <= 108; y++) rect(g, 81, y, 9, 1, PAL.t);
      linha([[91, 75], [89, 90], [91, 108]], 0, PAL.J); linha([[102, 78], [105, 96]], 0, PAL.J);
      rect(g, 81, 91, 13, 9, PAL.t);
      g.drawImage(de(['w.....w.....w', '.w..w.w.w..w.', '..ww.www.ww..', 'wwswswwwswsww', '..ww.w.w.ww..', '.w...w.w...w.', 'w....s.s....w']), 81, 92);
      [[99, 76], [103, 78], [106, 81]].forEach(([x, y]) => rect(g, x, y, 2, 2, PAL.c));
      caixa(g, 82, 111, 24, 3, PAL.k); rect(g, 83, 111, 6, 3, PAL.c);

      /* cabeça dele: rosto mais longo, cabelo castanho jogado para trás, só o bigode */
      g.save(); g.translate(-4, 6); // inclinada para perto do rosto dela
      [[108, 2], [112, 4], [115, -2]].forEach(([x, e]) => linha([[x, 62], [x + 2, 72], [x, 80 + e], [x + 1, 85 + e]], 2, PAL.i));
      bola(g, 99, 53, 18, 18, PAL.i); rect(g, 104, 54, 12, 22, PAL.i);
      rect(g, 90, 68, 11, 7, PAL.A);
      bola(g, 95, 56, 12, 15, PAL.a);
      oval(g, 100, 42, 13, 5, PAL.i); oval(g, 108, 52, 5, 10, PAL.i); oval(g, 84, 47, 3, 6, PAL.i);
      linha([[83, 48], [81, 60], [82, 68], [81, 76]], 1, PAL.i);
      linha([[92, 40], [101, 37], [110, 43]], 0, PAL.I); linha([[111, 52], [112, 66], [110, 78]], 0, PAL.I);
      rect(g, 85, 49, 7, 2, PAL.i); rect(g, 97, 49, 7, 2, PAL.i);
      olhoFeliz(89, 55); olhoFeliz(100, 55);
      rect(g, 93, 56, 1, 5, PAL.A); rect(g, 92, 60, 2, 1, PAL.A);
      rect(g, 91, 62, 3, 1, PAL.i); rect(g, 95, 62, 3, 1, PAL.i); rect(g, 89, 63, 11, 1, PAL.i); // bigode
      rect(g, 88, 64, 3, 1, PAL.i); rect(g, 98, 64, 3, 1, PAL.i);
      rect(g, 92, 67, 5, 1, PAL.q); // boca fechada
      g.restore();

      /* cabeça dela: óculos redondos, cabelo repartido ao meio e tiara */
      rect(g, 64, 77, 9, 6, PAL.F);
      bola(g, 65, 66, 16, 16, PAL.h);
      bola(g, 68, 69, 12, 12, PAL.f);
      oval(g, 61, 59, 8, 4, PAL.h); oval(g, 76, 59, 6, 3, PAL.h); oval(g, 56, 67, 4, 9, PAL.h);
      linha([[57, 62], [54, 76], [55, 92]], 3, PAL.h); linha([[55, 68], [52, 80], [53, 94]], 0, PAL.H);
      linha([[52, 60], [57, 53], [66, 50], [75, 52], [80, 58]], 1, PAL.r);
      rect(g, 61, 63, 5, 1, PAL.h); rect(g, 73, 63, 5, 1, PAL.h);
      olhoFeliz(64, 69); olhoFeliz(75, 69);
      aro(64, 69); aro(75, 69); rect(g, 68, 67, 4, 1, PAL.q); rect(g, 57, 68, 3, 1, PAL.q); rect(g, 80, 68, 2, 1, PAL.q);
      rect(g, 60, 75, 4, 2, '#f7a8a0'); rect(g, 76, 75, 3, 2, '#f7a8a0');
      rect(g, 68, 76, 5, 1, PAL.m); rect(g, 73, 75, 1, 1, PAL.m); rect(g, 69, 77, 3, 1, '#e48f92');
      rect(g, 57, 76, 2, 2, PAL.y);
      caixa(g, 62, 82, 15, 3, PAL.v); caixa(g, 63, 85, 4, 7, PAL.v);

      /* o braço dele passa pela barriga dela; o ombro fica à frente do cabelo */
      bola(g, 105, 89, 7, 7, PAL.j);
      linha([[105, 90], [104, 102], [90, 104], [75, 103]], 4, PAL.j); linha([[101, 95], [99, 100], [88, 101], [77, 100]], 0, PAL.J);
      linha([[106, 84], [109, 86], [110, 90]], 0, PAL.J);
      rect(g, 71, 99, 4, 9, PAL.k); [100, 103, 106].forEach(y => rect(g, 72, y, 2, 1, PAL.c));
      bola(g, 66, 103, 4, 4, PAL.a); rect(g, 62, 102, 4, 1, PAL.A); rect(g, 62, 105, 4, 1, PAL.A);

      /* o braço dela passa por cima do dele e leva a mão ao ombro dele */
      linha([[76, 86], [87, 88], [96, 85], [103, 83]], 3, PAL.x); oval(g, 75, 86, 4, 3, PAL.x);
      linha([[77, 84], [87, 86], [94, 83]], 0, '#b9293f'); linha([[77, 89], [87, 90], [94, 88]], 0, PAL.X);
      caixa(g, 62, 82, 15, 3, PAL.v); caixa(g, 63, 85, 4, 7, PAL.v);
      g.drawImage(de([
        '..kkkk....',
        '.kffffkk..',
        'kfffffffk.',
        'kffffffffk',
        'kfffFfFfFk',
        '.kkfFfFfFk',
        '...kfkfkfk',
        '....k.k.k.']), 101, 79);
      /* pulseira de metal sobre o punho da manga */
      for (let y = 80; y <= 89; y++) {
        const x = 95 + Math.round((y - 84) * 0.45);
        rect(g, x - 1, y, 6, 1, PAL.k);
        if (y > 80 && y < 89) { rect(g, x, y, 1, 1, PAL.w); rect(g, x + 1, y, 2, 1, PAL.c); rect(g, x + 3, y, 1, 1, PAL.e); }
      }
      /* coração pequeno e vazado, por cima da pulseira */
      const hx = 95, hy = 85;
      [[0, 1], [1, 0], [3, 0], [4, 1], [1, 3], [3, 3], [2, 4]].forEach(([x, y]) => rect(g, hx + x - 1, hy + y - 1, 3, 3, PAL.k));
      g.drawImage(de(['.w.w.', 'wxwxw', 'wxxxw', '.wxw.', '..w..']), hx, hy);
    });
  }

  function construir() {
    const npcs = {};
    for (const k in NPC) npcs[k] = de(NPC[k]);
    npcs.renato = de(RENATO);
    npcs.renatoLado = de(RENATO_LADO);
    npcs.boneco = boneco;
    return {
      kedja: kedja(), coelha: coelha(), npcs,
      neve: [0, 1, 2, 3].map(neve), trilha: [0, 1, 2].map(trilha), moitas, gelo: [0, 1, 2].map(gelo), agua, ponte,
      pinheiros: [0, 1, 2].map(pinheiro), baixos: [0, 1, 2].map(pinheiroBaixo), enfeitado: pinheiro(3), pedra, poste, bengala, boneco, placa,
      presente, pena, sino, lampiao, portao, cabana, arvorona, LUZES_ARVORE,
      casas: { vermelha: casa('vermelha'), azul: casa('azul'), verde: casa('verde'), marrom: casa('marrom') },
      cenaFinal: cenaFinal(),
    };
  }
  return { construir };
})();
