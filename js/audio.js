/* Chiptune sintetizado na hora, com canções de Natal de domínio público. */
const Som = (() => {
  let ac = null, mestre = null, ruido = null, timer = null, atual = null, faixas = [], pedida = null;
  let ligado = localStorage.getItem('asas-som') !== 'nao';
  const NOTAS = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const freq = n => { const m = n.match(/^([A-G]#?)(\d)$/); return m ? 440 * Math.pow(2, (NOTAS[m[1]] + 12 * (+m[2] + 1) - 69) / 12) : 0; };
  const ler = s => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [freq(n), +d]; });

  /* durações em colcheias */
  const refrao = 'E5:2 E5:2 E5:4 E5:2 E5:2 E5:4 E5:2 G5:2 C5:3 D5:1 E5:8 F5:2 F5:2 F5:3 F5:1 F5:2 E5:2 E5:2 E5:1 E5:1';
  const CANCOES = {
    vila: { /* Jingle Bells */
      passo: 0.135, chocalho: 2,
      melodia: `${refrao} E5:2 D5:2 D5:2 E5:2 D5:4 G5:4 ${refrao} G5:2 G5:2 F5:2 D5:2 C5:8`,
      baixo: 'C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 F2:4 A2:4 C3:4 G2:4 D3:4 A2:4 G2:4 B2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 F2:4 A2:4 C3:4 G2:4 G2:4 B2:4 C3:4 G2:4',
    },
    bosque: { /* Deck the Halls */
      passo: 0.2, chocalho: 2,
      melodia: 'G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5:1 E5:1 F5:1 D5:1 E5:3 D5:1 C5:2 B4:2 C5:4 G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 D5:1 E5:1 F5:1 D5:1 E5:3 D5:1 C5:2 B4:2 C5:4 D5:3 E5:1 F5:2 D5:2 E5:3 F5:1 G5:2 D5:2 E5:1 F#5:1 G5:2 A5:1 B5:1 C6:2 B5:2 A5:2 G5:4 G5:3 F5:1 E5:2 D5:2 C5:2 D5:2 E5:2 C5:2 A5:1 A5:1 A5:1 A5:1 G5:3 F5:1 E5:2 D5:2 C5:4',
      baixo: 'C3:8 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 C3:8 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:8 C3:4 G2:4 C3:4 D3:4 D3:4 G2:4 C3:8 G2:4 C3:4 F2:4 C3:4 G2:4 C3:4',
    },
    montanha: { /* Noite Feliz */
      passo: 0.27, chocalho: 0,
      melodia: 'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:2 G4:2 E4:2 G4:3 F4:1 D4:2 C4:10 -:2',
      baixo: 'C3:6 C3:6 C3:6 C3:6 G2:6 G2:6 C3:6 C3:6 F2:6 F2:6 C3:6 C3:6 F2:6 F2:6 C3:6 C3:6 G2:6 G2:6 C3:6 C3:6 C3:6 G2:6 C3:12',
    },
  };

  function acordar() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      mestre = ac.createGain();
      mestre.gain.value = ligado ? 0.5 : 0;
      mestre.connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (pedida) musica(pedida);
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume();
  }

  function nota(f, t, dur, tipo, vol, destino = mestre, fim = f) {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (fim !== f) o.frequency.exponentialRampToValueAtTime(fim, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(destino);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function chiado(t, dur, vol, corte, destino = mestre) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruido; f.type = 'highpass'; f.frequency.value = corte;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(destino);
    s.start(t); s.stop(t + dur);
  }

  function agendar() {
    const c = CANCOES[atual];
    faixas.forEach(fx => {
      if (fx.quando < ac.currentTime) fx.quando = ac.currentTime + 0.05;
      while (fx.quando < ac.currentTime + 0.3) {
        if (fx.tipo === 'chocalho') {
          chiado(fx.quando, 0.07, 0.05, 7000, fx.saida);
          fx.quando += c.passo * c.chocalho;
          continue;
        }
        const [f, d] = fx.notas[fx.i];
        const dur = d * c.passo;
        if (fx.tipo === 'melodia') nota(f, fx.quando, dur * 0.95, 'square', 0.07, fx.saida);
        else nota(f, fx.quando, dur * 0.9, 'triangle', 0.2, fx.saida);
        fx.quando += dur;
        fx.i = (fx.i + 1) % fx.notas.length;
      }
    });
  }

  function musica(nome) {
    pedida = nome;
    if (!ac || atual === nome) return;
    parar();
    atual = nome;
    const c = CANCOES[nome], saida = ac.createGain(), t = ac.currentTime + 0.1;
    saida.connect(mestre);
    faixas = [
      { tipo: 'melodia', notas: ler(c.melodia), i: 0, quando: t, saida },
      { tipo: 'baixo', notas: ler(c.baixo), i: 0, quando: t, saida },
    ];
    if (c.chocalho) faixas.push({ tipo: 'chocalho', quando: t, saida });
    timer = setInterval(agendar, 60);
    agendar();
  }
  function parar() {
    clearInterval(timer);
    if (faixas[0]) faixas[0].saida.disconnect();
    faixas = []; atual = null;
  }

  function efeito(nome) {
    if (!ac || !ligado) return;
    const t = ac.currentTime + 0.01;
    const arpejo = (ns, p, tipo = 'square', vol = 0.12) => ns.forEach((n, i) => nota(freq(n), t + i * p, p * 2.2, tipo, vol));
    if (nome === 'fala') nota(660, t, 0.03, 'square', 0.035);
    else if (nome === 'menu') nota(880, t, 0.08, 'square', 0.08);
    else if (nome === 'item') arpejo(['E5', 'G5', 'B5', 'E6'], 0.07);
    else if (nome === 'sino') { arpejo(['C6', 'G6'], 0.18, 'sine', 0.3); chiado(t, 0.3, 0.06, 6000); }
    else if (nome === 'lampiao') { chiado(t, 0.25, 0.12, 1500); arpejo(['C5', 'E5', 'G5', 'C6'], 0.09, 'triangle', 0.25); }
    else if (nome === 'voo') { nota(300, t, 0.5, 'sine', 0.2, mestre, 900); chiado(t, 0.12, 0.08, 2500); chiado(t + 0.2, 0.12, 0.08, 2500); }
    else if (nome === 'bater') nota(110, t, 0.09, 'triangle', 0.25, mestre, 70);
    else if (nome === 'abrir') arpejo(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.1);
    else if (nome === 'magia') arpejo(['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'B6'], 0.08, 'triangle', 0.22);
    else if (nome === 'carinho') arpejo(['A5', 'E6'], 0.1, 'sine', 0.25);
  }

  function alternar() {
    ligado = !ligado;
    localStorage.setItem('asas-som', ligado ? 'sim' : 'nao');
    acordar();
    if (mestre) mestre.gain.value = ligado ? 0.5 : 0;
    return ligado;
  }

  /* navegadores de celular só liberam o áudio depois de um toque completo */
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, acordar, true));
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else ac.resume();
  });

  return { acordar, musica, parar, efeito, alternar, get ligado() { return ligado; }, get tocando() { return atual; } };
})();
