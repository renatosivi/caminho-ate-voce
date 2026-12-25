'use strict';
const T = 16;
const SAVE = 'asas-fase';
const $ = id => document.getElementById(id);
const cv = $('tela'), ctx = cv.getContext('2d');
const palco = $('palco');
const A = Arte.construir();
const DIRS = Regras.DIRS;

let modo = 'titulo';                 // titulo | jogo | final
let n = 0, fase = null;
const jog = { x: 0, y: 0, px: 0, py: 0, dir: 'up', anda: null, espera: 0, passos: 0, voo: 0 };
let coelha = null, achouCoelha = false, abracando = false;
let pegos = new Set(), pendentes = [];
let fala = null, ocupado = false, menuAberto = false;
let tempo = 0, tweens = [], pegadas = [], brilhos = [], flocos = [];
let avisado = '';

const lerp = (a, b, k) => a + (b - a) * k;
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 3);

/* ============================ ENTRADA ============================ */
const seg = {}, apertou = new Set();
let pilha = [];
function apertar(b) {
  Som.acordar();
  if (seg[b]) return;
  seg[b] = true; apertou.add(b);
  if (DIRS[b]) pilha.push(b);
}
function soltar(b) { seg[b] = false; pilha = pilha.filter(d => d !== b); }
function soltarTudo() { Object.keys(seg).forEach(soltar); apertou.clear(); }

const TECLAS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
  z: 'a', ' ': 'a', Enter: 'a', x: 'b', Shift: 'b', Escape: 'start', p: 'start',
};
const tecla = e => TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') return alternarSom();
  const b = tecla(e);
  if (!b) return;
  e.preventDefault();
  if (!e.repeat) apertar(b);
});
addEventListener('keyup', e => { const b = tecla(e); if (b) soltar(b); });
addEventListener('blur', soltarTudo);
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());

const dpad = $('dpad');
let dedo = null, dirDedo = null;
function mirar(e) {
  const r = dpad.getBoundingClientRect();
  const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
  let nova = null;
  if (Math.hypot(dx, dy) > r.width * 0.09) nova = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  if (nova === dirDedo) return;
  if (dirDedo) soltar(dirDedo);
  if (nova) apertar(nova);
  dirDedo = nova;
  dpad.dataset.dir = nova || '';
}
dpad.addEventListener('pointerdown', e => { e.preventDefault(); dedo = e.pointerId; try { dpad.setPointerCapture(dedo); } catch { /* sem captura */ } mirar(e); });
dpad.addEventListener('pointermove', e => { if (e.pointerId === dedo) mirar(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => dpad.addEventListener(ev, e => {
  if (e.pointerId !== dedo) return;
  dedo = null;
  if (dirDedo) soltar(dirDedo);
  dirDedo = null; dpad.dataset.dir = '';
}));
document.querySelectorAll('[data-btn]').forEach(el => {
  const b = el.dataset.btn;
  const fim = () => { el.classList.remove('ativo'); soltar(b); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('ativo'); apertar(b); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, fim));
});
const toque = (id, b) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); apertar(b); setTimeout(() => soltar(b), 60); });
toque('dialogo', 'a');
toque('titulo', 'a');

/* ============================ FALAS ============================= */
function falar(linhas) {
  return new Promise(fim => { fala = { linhas, i: 0, t: 0, visto: -1, fim }; mostrarFala(); });
}
function mostrarFala() {
  const [quem] = fala.linhas[fala.i];
  $('dialogo').classList.remove('oculto');
  $('dialogo').classList.toggle('narracao', !quem);
  $('dialogo').dataset.quem = quem;
  $('nome').textContent = quem;
  $('texto').textContent = '';
  $('seta').classList.add('oculto');
}
function atualizarFala(dt) {
  const texto = fala.linhas[fala.i][1];
  fala.t += dt;
  const q = Math.min(texto.length, Math.floor(fala.t / 24));
  if (q !== fala.visto) {
    fala.visto = q;
    $('texto').textContent = texto.slice(0, q);
    if (q % 3 === 1) Som.efeito('fala');
    $('seta').classList.toggle('oculto', q < texto.length);
  }
  if (!apertou.has('a') && !apertou.has('b')) return;
  if (q < texto.length) { fala.t = texto.length * 24; return; }
  fala.i++; fala.t = 0; fala.visto = -1;
  if (fala.i < fala.linhas.length) return mostrarFala();
  const fim = fala.fim;
  fala = null;
  $('dialogo').classList.add('oculto');
  fim();
}

/* ============================ CENAS ============================= */
const animar = (dur, passo) => new Promise(fim => tweens.push({ t: 0, dur, passo, fim }));
async function cena(roteiro) {
  if (ocupado) return;
  ocupado = true;
  try { await roteiro(); } finally { ocupado = false; }
}
async function transicao(trocar) {
  $('fade').classList.add('ativo');
  await animar(550);
  trocar();
  await animar(250);
  $('fade').classList.remove('ativo');
  await animar(450);
}

/* ============================= FASES ============================ */
function carregar(i) {
  n = i;
  const def = FASES[i];
  fase = Regras.montar(def);
  pegos = new Set(); pendentes = []; pegadas = []; brilhos = [];
  achouCoelha = false; coelha = null; avisado = ''; abracando = false;
  const [x, y] = def.inicio;
  Object.assign(jog, { x, y, px: x * T, py: y * T, dir: 'up', anda: null, espera: 0, voo: 0 });
  modo = 'jogo';
  localStorage.setItem(SAVE, i);
  Som.musica(def.musica);
  $('titulo').classList.add('oculto');
  $('fim').classList.add('oculto');
  $('hud').classList.remove('oculto');
  mostrarPlaca(def.nome);
  atualizarHud();
}
async function irPara(i, comIntro) {
  await transicao(() => carregar(i));
  if (i === 0 && comIntro) return;
  if (i === 1) await falar(TEXTOS.coelhaSumiu);
  if (i === 2) await falar(TEXTOS.noite);
}

let relogioPlaca = 0;
function mostrarPlaca(nome) {
  const el = $('placa');
  el.textContent = nome;
  el.classList.add('visivel');
  clearTimeout(relogioPlaca);
  relogioPlaca = setTimeout(() => el.classList.remove('visivel'), 2800);
}

/* Itens que ainda faltam (nesta fase, neste momento). */
function alvos() {
  const d = fase.def;
  const faltando = (lista, pre, tipo) => lista
    .map(([x, y], i) => ({ x, y, tipo, id: pre + i }))
    .filter(a => !pegos.has(a.id));
  if (d.penas && !achouCoelha) return faltando(d.penas, 'p', 'pena');
  return faltando(d.itens, 'i', d.objetivo.tipo);
}
const quantos = pre => [...pegos].filter(id => id[0] === pre).length;

function atualizarHud() {
  const d = fase.def;
  let texto;
  if (d.penas && !achouCoelha) texto = `Penas brancas ${quantos('p')}/${d.penas.length}`;
  else if (!fase.aberto) texto = `${d.objetivo.rotulo} ${quantos('i')}/${d.objetivo.total}`;
  else texto = ['Siga pelo portão ao norte', 'Siga a coelhinha ao norte', 'Suba até a cabana'][n];
  $('objetivo').textContent = texto;
}

function faiscas(x, y, qtd = 14, cor = '#ffe27a') {
  for (let i = 0; i < qtd; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.015 + Math.random() * 0.04;
    brilhos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.02, t: 500 + Math.random() * 400, cor });
  }
}
function coracoes(x, y, qtd = 5) {
  for (let i = 0; i < qtd; i++) {
    brilhos.push({ x: x + Math.random() * 20 - 10, y: y - Math.random() * 6, vx: (Math.random() - 0.5) * 0.008, vy: -0.015 - Math.random() * 0.01, t: 1200 + Math.random() * 600, coracao: true });
  }
}

async function processarColeta() {
  soltarTudo();
  while (pendentes.length) {
    const { tipo, indice } = pendentes.shift();
    atualizarHud();
    if (tipo === 'presente') await falar([['Bilhete do Renato', TEXTOS.presentes[indice]]]);
    else if (tipo === 'pena') await falar([['', TEXTOS.penas[indice]]]);
    else await falar([['', TEXTOS.sinos[indice]]]);
  }
  if (fase.def.penas && !achouCoelha) {
    if (!alvos().length) await encontrarCoelha();
  } else if (!fase.aberto && !alvos().length) await abrirPortao();
}

async function encontrarCoelha() {
  const lado = !Regras.bloqueado(fase, jog.x - 1, jog.y) ? -1 : 1;
  const x = (jog.x + lado) * T, y = jog.y * T;
  coelha = { x, y: y - 160, dir: 'down', meta: [jog.x + lado, jog.y], segue: false };
  jog.dir = lado < 0 ? 'left' : 'right';
  Som.efeito('magia');
  await animar(1800, k => {
    coelha.y = y - 160 * Math.pow(1 - k, 2);
    coelha.x = x + Math.sin(k * 9) * 18 * (1 - k);
    if (Math.random() < 0.3) faiscas(coelha.x + 8, coelha.y - 4, 2, '#ffffff');
  });
  achouCoelha = true;
  coracoes(x + 8, y - 8);
  await falar(TEXTOS.achouCoelha);
  coelha.segue = true;
  atualizarRota();
  atualizarHud();
}

/* A coelhinha voa na frente, pelo caminho até o próximo objetivo. */
function atualizarRota() {
  if (!coelha || !coelha.segue) return;
  const lista = alvos();
  const rota = Regras.buscar(fase, jog.x, jog.y,
    lista.length ? (x, y) => lista.some(a => a.x === x && a.y === y) : (x, y) => y === 0, true);
  if (rota) coelha.meta = rota[Math.min(3, Math.max(0, rota.length - 2))];
}

async function abrirPortao() {
  fase.aberto = true;
  Som.efeito('abrir');
  (fase.def.portao || []).forEach(([x, y]) => faiscas(x * T + 8, y * T, 18));
  await falar(TEXTOS['portaoAbre' + (n + 1)]);
  atualizarHud();
  atualizarRota();
}

async function sairDaFase() {
  soltarTudo();
  if (coelha) {
    coelha.segue = false;
    const x0 = coelha.x, y0 = coelha.y;
    await animar(600, k => { coelha.x = lerp(x0, jog.px + 14, k); coelha.y = lerp(y0, jog.py, k); });
    coelha.dir = 'left';
    coracoes(jog.px + 12, jog.py - 6);
    Som.efeito('carinho');
    await falar(TEXTOS.despedida);
    Som.efeito('magia');
    coelha.dir = 'up';
    const y1 = coelha.y;
    await animar(1600, k => { coelha.y = y1 - 180 * k * k; if (Math.random() < 0.5) faiscas(coelha.x + 8, coelha.y, 2, '#ffffff'); });
    coelha = null;
  }
  await irPara(n + 1);
}

async function caminhar(x, y) {
  while (jog.x !== x || jog.y !== y) {
    const dir = jog.x < x ? 'right' : jog.x > x ? 'left' : jog.y > y ? 'up' : 'down';
    const [dx, dy] = DIRS[dir], ax = jog.x, ay = jog.y, p0 = jog.passos;
    jog.dir = dir; jog.andando = true;
    await animar(200, k => { jog.px = (ax + dx * k) * T; jog.py = (ay + dy * k) * T; jog.passos = p0 + k * T; });
    jog.x += dx; jog.y += dy;
  }
  jog.andando = false;
}

async function finalDoJogo() {
  soltarTudo();
  $('hud').classList.add('oculto');
  await caminhar(11, 4); // fica ao lado dele
  jog.dir = 'right';
  abracando = true; // ele se vira para ela
  const x0 = jog.px;
  await animar(500, k => { jog.px = x0 + 4 * k; });
  coracoes(12 * T, 4 * T - 6, 7);
  await falar(TEXTOS.final1);
  await transicao(() => { modo = 'final'; brilhos = []; ajustar(); });
  await animar(900);
  await falar(TEXTOS.final2);
  Som.efeito('magia');
  localStorage.removeItem(SAVE);
  $('fim').classList.remove('oculto');
}

/* =========================== INTERAÇÃO ========================== */
async function conversar(p) {
  if (p.tipo === 'noel') return falar(fase.aberto ? TEXTOS.noelPronto : quantos('i') ? TEXTOS.noelEspera : TEXTOS.noelInicio);
  if (p.tipo === 'rena') return falar(!achouCoelha ? TEXTOS.renaAntes : fase.aberto ? TEXTOS.renaPronto : TEXTOS.rena);
  if (p.tipo === 'coruja') return falar(fase.aberto ? TEXTOS.corujaPronto : TEXTOS.coruja);
  return falar(TEXTOS[p.fala || p.tipo]);
}

async function acender(alvo) {
  pegos.add(alvo.id);
  Som.efeito('lampiao');
  faiscas(alvo.x * T + 8, alvo.y * T - 8, 24);
  atualizarHud();
  await animar(400);
  await falar([['', TEXTOS.lampioes[quantos('i') - 1]]]);
  if (!alvos().length) await abrirPortao();
}

function voar() {
  const destino = Regras.voar(fase, jog.x, jog.y, jog.dir);
  if (!destino) return;
  jog.anda = { pontos: [[jog.x, jog.y], ...destino], i: 0, t: 0, dur: 850, voo: true };
  Som.efeito('voo');
}

function interagir() {
  const [dx, dy] = DIRS[jog.dir], x = jog.x + dx, y = jog.y + dy;
  const gente = fase.def.npcs.find(p => p.x === x && p.y === y);
  if (gente) return cena(() => conversar(gente));
  const placa = fase.def.placas.find(p => p.x === x && p.y === y);
  if (placa) return cena(() => falar(TEXTOS[placa.fala]));
  if (fase.def.objetivo.tipo === 'lampiao') {
    const l = alvos().find(a => a.x === x && a.y === y);
    if (l) return cena(() => acender(l));
  }
  if (Regras.tile(fase, x, y) === '~') {
    if (coelha && achouCoelha) return voar();
    return cena(() => falar(fase.def.penas ? TEXTOS.semCoelha : TEXTOS.aguaFria));
  }
  if (coelha && Math.hypot(coelha.x / T - x, coelha.y / T - y) < 1.2) {
    Som.efeito('carinho'); coracoes(coelha.x + 8, coelha.y - 14);
    return cena(() => falar(TEXTOS.carinho));
  }
  if (!fase.aberto && Regras.noPortao(fase, x, y)) return cena(() => falar(TEXTOS.portaoFechado));
}

/* ========================== MOVIMENTO =========================== */
function tentarAndar(dir) {
  const caminho = Regras.andar(fase, jog.x, jog.y, dir);
  if (caminho) {
    jog.anda = { pontos: [[jog.x, jog.y], ...caminho], i: 0, t: 0, dur: caminho.length > 1 || seg.b ? 105 : 175, voo: false };
    return;
  }
  /* bateu em algo: avisa uma vez só */
  const [dx, dy] = DIRS[dir], x = jog.x + dx, y = jog.y + dy;
  const chave = Regras.tile(fase, x, y) === '~' && coelha ? 'agua' : !fase.aberto && Regras.noPortao(fase, x, y) ? 'portao' : '';
  if (apertou.has(dir)) Som.efeito('bater');
  if (chave && avisado !== chave) {
    avisado = chave;
    soltarTudo();
    cena(() => falar(chave === 'agua' ? TEXTOS.dicaVoo : TEXTOS.portaoFechado));
  }
}

function chegou(x, y) {
  if (!'I~'.includes(Regras.tile(fase, x, y))) pegadas.push({ x, y, dir: jog.dir, t: 5000 });
  const item = fase.def.objetivo.tipo === 'lampiao' ? null : alvos().find(a => a.x === x && a.y === y);
  if (!item) return;
  pegos.add(item.id);
  pendentes.push({ tipo: item.tipo, indice: quantos(item.id[0]) - 1 });
  Som.efeito(item.tipo === 'sino' ? 'sino' : 'item');
  faiscas(x * T + 8, y * T + 4, 18);
}

function mover(dt) {
  const a = jog.anda, ultimo = a.pontos.length - 1;
  a.t += dt;
  if (!a.voo) jog.passos += dt * T / a.dur;
  while (a.i < ultimo && a.t >= a.dur) {
    a.t -= a.dur; a.i++;
    [jog.x, jog.y] = a.pontos[a.i];
    chegou(jog.x, jog.y);
  }
  if (a.i < ultimo) {
    const [ax, ay] = a.pontos[a.i], [bx, by] = a.pontos[a.i + 1], k = a.t / a.dur;
    jog.px = lerp(ax, bx, k) * T; jog.py = lerp(ay, by, k) * T;
    jog.voo = a.voo ? Math.sin(Math.PI * k) * 18 : 0;
    return;
  }
  jog.anda = null; jog.voo = 0;
  jog.px = jog.x * T; jog.py = jog.y * T;
  atualizarRota();
  if (pendentes.length) cena(processarColeta);
  else if (jog.y === 0) cena(sairDaFase);
  else if (n === 2 && jog.y <= 5) cena(finalDoJogo);
}

/* ============================= MENU ============================= */
let opcao = 0;
const botoesMenu = [...document.querySelectorAll('#menu button')];
function marcar() { botoesMenu.forEach((b, i) => b.classList.toggle('sel', i === opcao)); }
function abrirMenu() {
  if (modo !== 'jogo' || ocupado) return;
  menuAberto = true; opcao = 0; marcar(); soltarTudo();
  $('menu').classList.remove('oculto');
  Som.efeito('menu');
}
function fecharMenu() { menuAberto = false; $('menu').classList.add('oculto'); soltarTudo(); }
function alternarSom() {
  const ligado = Som.alternar();
  $('menuSom').textContent = `Som: ${ligado ? 'ligado' : 'desligado'}`;
  $('btnSom').classList.toggle('mudo', !ligado);
}
const ACOES = {
  continuar: fecharMenu,
  som: alternarSom,
  reiniciar: () => { fecharMenu(); cena(() => irPara(n)); },
  inicio: () => { fecharMenu(); cena(() => transicao(irAoTitulo)); },
};
botoesMenu.forEach(b => b.addEventListener('click', () => ACOES[b.dataset.acao]()));
$('btnSom').addEventListener('click', e => { alternarSom(); e.currentTarget.blur(); });
$('btnMenu').addEventListener('click', e => { menuAberto ? fecharMenu() : abrirMenu(); e.currentTarget.blur(); });
$('btnDeNovo').addEventListener('click', e => { e.currentTarget.blur(); cena(() => transicao(irAoTitulo)); });
$('btnSom').classList.toggle('mudo', !Som.ligado);
$('menuSom').textContent = `Som: ${Som.ligado ? 'ligado' : 'desligado'}`;

/* ============================ TÍTULO ============================ */
const salvo = () => { const v = +localStorage.getItem(SAVE); return v > 0 && v < FASES.length ? v : 0; };
function irAoTitulo() {
  modo = 'titulo'; coelha = null; brilhos = []; ajustar();
  $('titulo').classList.remove('oculto', 'lendo');
  $('fim').classList.add('oculto');
  $('hud').classList.add('oculto');
  $('placa').classList.remove('visivel');
  $('comecar').textContent = salvo() ? 'A: continuar  •  B: novo jogo' : 'Aperte A para começar';
  Som.musica('vila');
}
async function comecar(continuar) {
  await cena(async () => {
    Som.efeito('item');
    $('titulo').classList.add('lendo');
    if (continuar && salvo()) return irPara(salvo());
    await falar(TEXTOS.intro);
    await irPara(0, true);
  });
}

/* ============================= LOOP ============================= */
function atualizar(dt) {
  if (menuAberto) {
    if (apertou.has('up')) { opcao = (opcao + botoesMenu.length - 1) % botoesMenu.length; marcar(); Som.efeito('menu'); }
    if (apertou.has('down')) { opcao = (opcao + 1) % botoesMenu.length; marcar(); Som.efeito('menu'); }
    if (apertou.has('a')) ACOES[botoesMenu[opcao].dataset.acao]();
    else if (apertou.has('b') || apertou.has('start')) fecharMenu();
    return;
  }
  tempo += dt;
  tweens.slice().forEach(w => {
    w.t += dt;
    const k = Math.min(1, w.t / w.dur);
    if (w.passo) w.passo(k);
    if (k === 1) { tweens.splice(tweens.indexOf(w), 1); w.fim(); }
  });
  brilhos = brilhos.filter(b => (b.t -= dt) > 0);
  brilhos.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (!b.coracao) b.vy += 0.00005 * dt; });
  pegadas = pegadas.filter(p => (p.t -= dt) > 0);
  if (modo === 'final' && Math.random() < dt / 260) coracoes(cv.width / 2 + (Math.random() < 0.5 ? -60 : 60), yDoFinal() + 112, 1);
  moverCoelha(dt);

  if (fala) return atualizarFala(dt);
  if (ocupado) return;
  if (modo === 'titulo') {
    if (apertou.has('a') || apertou.has('start')) comecar(true);
    else if (apertou.has('b') && salvo()) { localStorage.removeItem(SAVE); comecar(false); }
    return;
  }
  if (modo !== 'jogo') return;
  if (apertou.has('start')) return abrirMenu();
  if (jog.anda) { mover(dt); if (jog.anda || ocupado) return; }
  if (apertou.has('a')) return interagir();
  const d = pilha[pilha.length - 1];
  if (!d) { jog.espera = 0; return; }
  if (jog.dir !== d) { jog.dir = d; jog.espera = apertou.has(d) ? 90 : 0; }
  if (jog.espera > 0) { jog.espera -= dt; return; }
  tentarAndar(d);
}

function moverCoelha(dt) {
  if (!coelha || !coelha.segue) return;
  const ax = coelha.meta[0] * T, ay = coelha.meta[1] * T, dx = ax - coelha.x, dy = ay - coelha.y;
  const k = 1 - Math.exp(-dt / 260);
  coelha.x += dx * k; coelha.y += dy * k;
  if (Math.hypot(dx, dy) > 5) {
    coelha.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (Math.random() < dt / 120) faiscas(coelha.x + 8, coelha.y - 2, 1, '#ffffff');
  } else { /* parada, espera olhando para a Kedja */
    const ex = jog.px - coelha.x, ey = jog.py - coelha.y;
    coelha.dir = Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 'right' : 'left') : (ey > 0 ? 'down' : 'up');
  }
}

/* ============================ DESENHO =========================== */
const luz = document.createElement('canvas'), gl = luz.getContext('2d');
const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const sombra = (x, y, rx) => {
  ctx.fillStyle = 'rgba(60,80,140,.25)';
  ctx.fillRect(x - rx, y - 1, rx * 2, 3); ctx.fillRect(x - rx + 2, y - 2, rx * 2 - 4, 5);
};
const PISCA = ['#ff4b55', '#ffd34d', '#4be08a', '#4bc8ff'];
function lampada(x, y, i) {
  const acesa = (Math.floor(tempo / 450) + i) % 3 !== 0;
  rect(x, y, 2, 2, acesa ? PISCA[i % 4] : '#4a4f6e');
  if (acesa) rect(x, y, 1, 1, '#fff');
}
function estrela(x, y, r) {
  const p = r + Math.round(Math.sin(tempo / 220) * 2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, p * 3);
  g.addColorStop(0, 'rgba(255,230,140,.7)'); g.addColorStop(1, 'rgba(255,230,140,0)');
  ctx.fillStyle = g; ctx.fillRect(x - p * 3, y - p * 3, p * 6, p * 6);
  ctx.restore();
  for (let i = -p * 2; i <= p * 2; i++) { rect(x + i, y, 1, 1, '#fff1a8'); rect(x, y + i, 1, 1, '#fff1a8'); }
  for (let i = -p; i <= p; i++) { rect(x + i, y + i, 1, 1, '#ffd34d'); rect(x + i, y - i, 1, 1, '#ffd34d'); }
  rect(x - 2, y - 2, 5, 5, '#ffffff');
}
function coracao(x, y, c = '#ff5c7a') {
  rect(x - 3, y - 2, 3, 3, c); rect(x + 1, y - 2, 3, 3, c); rect(x - 3, y, 7, 2, c);
  rect(x - 2, y + 2, 5, 1, c); rect(x - 1, y + 3, 3, 1, c); rect(x, y + 4, 1, 1, c); rect(x - 2, y - 1, 1, 1, '#ffd0da');
}

function desenharChao(cx, cy) {
  const W = cv.width, H = cv.height;
  for (let ty = Math.floor(cy / T); ty <= Math.floor((cy + H) / T); ty++) {
    for (let tx = Math.floor(cx / T); tx <= Math.floor((cx + W) / T); tx++) {
      const c = Regras.tile(fase, tx, ty), h = hash(tx, ty), x = tx * T - cx, y = ty * T - cy;
      const viz = (i, j) => Regras.tile(fase, tx + i, ty + j);
      let img;
      if (c === '=') img = viz(-1, 0) === '~' || viz(1, 0) === '~' ? A.ponte : A.trilha[h % 3];
      else if (c === '~') img = A.agua[Math.floor(tempo / 600) % 2];
      else if (c === 'I') img = A.gelo[h % 3];
      else if (c === ',') img = A.moitas;
      else img = A.neve[h % 4];
      ctx.drawImage(img, x, y);
      if (c === 'T') rect(x, y, T, T, 'rgba(48,86,132,.3)');
      if (c === '~') { /* margens nevadas */
        const seca = v => v !== '~' && v !== '=';
        if (seca(viz(0, -1))) { rect(x, y, T, 3, '#eef4fd'); rect(x, y + 3, T, 2, '#9ec3e6'); }
        if (seca(viz(0, 1))) rect(x, y + T - 2, T, 2, '#eef4fd');
        if (seca(viz(-1, 0))) rect(x, y, 2, T, '#eef4fd');
        if (seca(viz(1, 0))) rect(x + T - 2, y, 2, T, '#eef4fd');
      }
      if (c === 'I') { const s = v => v !== 'I'; if (s(viz(0, -1))) rect(x, y, T, 2, '#eef4fd'); if (s(viz(-1, 0))) rect(x, y, 1, T, '#eef4fd'); if (s(viz(1, 0))) rect(x + T - 1, y, 1, T, '#eef4fd'); }
    }
  }
  pegadas.forEach(p => {
    const x = p.x * T - cx + 8, y = p.y * T - cy + 9;
    ctx.fillStyle = `rgba(105,130,185,${0.4 * Math.min(1, p.t / 2000)})`;
    if (p.dir === 'up' || p.dir === 'down') { ctx.fillRect(x - 4, y - 2, 2, 3); ctx.fillRect(x + 2, y + 2, 2, 3); }
    else { ctx.fillRect(x - 3, y, 3, 2); ctx.fillRect(x + 2, y + 4, 3, 2); }
  });
}

function desenharCoelha(x, y, dir) {
  const voa = Math.round(Math.sin(tempo / 230) * 2);
  ctx.drawImage(A.coelha[dir][Math.floor(tempo / 190) % 2], Math.round(x) - 10, Math.round(y) - 20 + voa);
}

function desenharJogo() {
  const W = cv.width, H = cv.height, def = fase.def;
  /* a câmera segue a Kedja, mas não passa muito das bordas do mapa */
  const prender = (v, tam, vista, folga) => {
    const min = -folga * T, max = tam * T - vista + folga * T;
    return Math.round(max < min ? (tam * T - vista) / 2 : Math.min(max, Math.max(min, v)));
  };
  const cx = prender(jog.px + 8 - W / 2, fase.w, W, 3), cy = prender(jog.py + 8 - H / 2, fase.h, H, 3);
  desenharChao(cx, cy);
  const fila = [];
  const por = (base, f) => fila.push({ base, f });
  const img = (i, x, y, base) => { if (x - cx < W && x - cx + i.width > 0 && y - cy < H && y - cy + i.height > 0) por(base, () => ctx.drawImage(i, x - cx, y - cy)); };

  for (let ty = Math.floor(cy / T) - 1; ty <= Math.floor((cy + H) / T) + 2; ty++) {
    for (let tx = Math.floor(cx / T) - 1; tx <= Math.floor((cx + W) / T) + 1; tx++) {
      const c = Regras.tile(fase, tx, ty), x = tx * T, y = ty * T, base = y + T;
      if (c === 'T') {
        const h = hash(tx, ty);
        /* só as árvores do miolo se deslocam: a borda continua marcando onde dá para andar */
        const miolo = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => Regras.tile(fase, tx + i, ty + j) === 'T');
        const dx = miolo ? (ty & 1 ? 8 : 0) + (h % 3) - 1 : 0, dy = miolo ? (h >> 4) % 5 - 2 : 0;
        if (!Regras.bloqueado(fase, tx, ty - 1) || Regras.noPortao(fase, tx, ty - 1)) img(A.baixos[h % 3], x - 2, base - 21, base);
        else img(miolo && h % 29 === 0 ? A.enfeitado : A.pinheiros[h % 3], x - 4 + dx, base - 34 + dy, base + dy);
      }
      else if (c === 'P') img(A.enfeitado, x - 4, base - 34, base);
      else if (c === 'L') img(A.poste, x, base - 31, base);
      else if (c === 'm') img(A.boneco, x - 2, base - 27, base);
      else if (c === 'c') img(A.bengala, x, base - 23, base);
      else if (c === 'r') img(A.pedra, x, base - 17, base);
    }
  }

  (def.casas || []).forEach(([tx, ty, cor]) => {
    const x = tx * T - 2 - cx, y = (ty + 3) * T - 66 - cy;
    por((ty + 3) * T, () => {
      ctx.drawImage(A.casas[cor], x, y);
      for (let i = 0; i < 8; i++) lampada(x + 5 + i * 8, y + 39 + (i % 2), i + tx);
    });
  });
  if (def.arvore) {
    const x = def.arvore[0] * T - 2 - cx, y = (def.arvore[1] + 2) * T - 86 - cy;
    por((def.arvore[1] + 2) * T, () => {
      ctx.drawImage(A.arvorona, x, y);
      A.LUZES_ARVORE.forEach(([i, j], k) => lampada(x + i, y + j, k));
      estrela(x + 34, y + 9, 3);
    });
  }
  if (def.cabana) {
    const x = def.cabana[0] * T - cx, y = (def.cabana[1] + 3) * T - 78 - cy;
    por((def.cabana[1] + 3) * T, () => {
      ctx.drawImage(A.cabana, x, y);
      for (let i = 0; i < 11; i++) lampada(x + 5 + i * 8, y + 45 + (i % 2), i);
    });
  }
  if (def.portao) {
    const [tx, ty] = def.portao[0];
    img(A.portao[fase.aberto ? 1 : 0], tx * T - 2, ty * T + T - 34, ty * T + (fase.aberto ? T - 1 : T));
  }
  def.placas.forEach(p => img(A.placa, p.x * T, p.y * T - 2, p.y * T + T));
  def.npcs.forEach(p => {
    const perto = abracando && p.tipo === 'renato';
    const s = perto ? A.npcs.renatoLado : A.npcs[p.tipo], x = p.x * T + (perto ? 5 : 8) - (s.width >> 1) - cx;
    const y = p.y * T + 15 - s.height - cy + (Math.floor(tempo / 600 + p.x) % 2);
    por(p.y * T + T, () => { sombra(p.x * T + 8 - cx, p.y * T + 14 - cy, 6); ctx.drawImage(s, x, y); });
  });

  if (def.objetivo.tipo === 'lampiao') {
    def.itens.forEach(([tx, ty], i) => {
      const aceso = pegos.has('i' + i);
      img(A.lampiao[aceso ? 1 : 0], tx * T, ty * T - 14, ty * T + T);
    });
  }
  alvos().forEach(a => {
    if (a.tipo === 'lampiao') return;
    const x = a.x * T - cx, y = a.y * T - cy, sobe = Math.round(Math.sin(tempo / 300 + a.x) * 2) - 2;
    por(a.y * T + 6, () => {
      sombra(x + 8, y + 14, 5);
      ctx.drawImage(a.tipo === 'pena' ? A.pena : a.tipo === 'sino' ? A.sino : A.presente, x, y + sobe);
      const b = Math.floor(tempo / 160 + a.y) % 6;
      if (b < 2) { const bx = x + 13, by = y + 1 + sobe; rect(bx - 2, by, 5, 1, '#ffd34d'); rect(bx, by - 2, 1, 5, '#ffd34d'); rect(bx, by, 1, 1, '#fff'); }
    });
  });

  const andando = (jog.anda && !jog.anda.voo && jog.anda.pontos.length === 2) || jog.andando;
  const quadro = andando ? [1, 0, 2, 0][Math.floor(jog.passos / 8) % 4] : 0;
  por(jog.py + T + (jog.voo ? 40 : 0.5), () => {
    const x = Math.round(jog.px) - cx, y = Math.round(jog.py) - cy;
    sombra(x + 8, y + 14, jog.voo ? 4 : 6);
    const alto = Math.round(jog.voo);
    ctx.drawImage(A.kedja[jog.dir][quadro], x, y + 15 - 23 - alto);
    if (jog.voo && coelha) desenharCoelha(x, y - alto - 20, jog.dir);
  });
  if (coelha && !jog.voo) {
    por(coelha.y + T + 1, () => {
      sombra(Math.round(coelha.x) + 8 - cx, Math.round(coelha.y) + 14 - cy, 5);
      desenharCoelha(coelha.x - cx, coelha.y - cy - 4, coelha.dir);
    });
  }

  fila.sort((a, b) => a.base - b.base).forEach(o => o.f());

  if (def.noite) escuridao(cx, cy);
  if (n === 2) {
    aurora(H * 0.3, 0.1);
    if (fase.aberto) estrela((def.cabana[0] + 3) * T - cx, def.cabana[1] * T - 34 - cy, 6);
  }
  desenharBrilhos(cx, cy);
}

/* Noite: véu escuro com clarões em volta de cada luz. */
function escuridao(cx, cy) {
  const def = fase.def;
  if (luz.width !== cv.width || luz.height !== cv.height) { luz.width = cv.width; luz.height = cv.height; }
  gl.globalCompositeOperation = 'source-over';
  gl.clearRect(0, 0, luz.width, luz.height);
  gl.fillStyle = `rgba(14,20,66,${def.noite})`;
  gl.fillRect(0, 0, luz.width, luz.height);
  gl.globalCompositeOperation = 'destination-out';
  const clarao = (x, y, r, f = 1) => {
    const g = gl.createRadialGradient(x - cx, y - cy, 2, x - cx, y - cy, r);
    g.addColorStop(0, `rgba(0,0,0,${f})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    gl.fillStyle = g; gl.fillRect(x - cx - r, y - cy - r, r * 2, r * 2);
  };
  clarao(jog.px + 8, jog.py, 56, 0.85);
  if (coelha) clarao(coelha.x + 8, coelha.y - 4, 44, 0.9);
  def.npcs.forEach(p => clarao(p.x * T + 8, p.y * T, 34, 0.7));
  def.itens.forEach(([x, y], i) => {
    if (def.objetivo.tipo === 'lampiao') clarao(x * T + 8, y * T - 6, pegos.has('i' + i) ? 68 : 16, pegos.has('i' + i) ? 1 : 0.4);
    else if (achouCoelha && !pegos.has('i' + i)) clarao(x * T + 8, y * T + 8, 22, 0.8);
  });
  if (def.cabana) clarao((def.cabana[0] + 3) * T, (def.cabana[1] + 3) * T - 12, 90, 1);
  def.mapa.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === 'P') clarao(x * T + 8, y * T, 26, 0.8); });
  ctx.drawImage(luz, 0, 0);
}

function aurora(alt, forca) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  [['90,255,170', 0], ['110,170,255', 2.1], ['190,120,255', 4.2]].forEach(([cor, f], i) => {
    for (let x = 0; x < cv.width; x += 3) {
      const y = alt * (0.25 + i * 0.16) + Math.sin(x / 34 + tempo / 1900 + f) * 9 + Math.sin(x / 13 - tempo / 2700) * 3;
      const h = 14 + Math.sin(x / 21 + f + tempo / 1300) * 8;
      for (let j = 0; j < 4; j++) rect(x, Math.round(y + j * h / 4), 3, Math.ceil(h / 4), `rgba(${cor},${forca * (1 - j / 4)})`);
    }
  });
  ctx.restore();
}
function ceu() {
  const W = cv.width, H = cv.height, g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a1030'); g.addColorStop(0.55, '#1c2f63'); g.addColorStop(1, '#3f6b8e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const h = hash(i + 7, i * 3 + 1);
    if (Math.sin(tempo / 500 + i) > -0.7) rect(h % W, (h >> 9) % Math.floor(H * 0.65), 1, 1, i % 5 ? '#cfe0ff' : '#ffe9a0');
  }
  aurora(H * 0.45, 0.13);
}

function desenharTitulo() {
  const W = cv.width, H = cv.height, chao = Math.round(H * 0.74);
  ceu();
  const morro = (base, amp, comp, f, cor) => {
    for (let x = 0; x < W; x++) {
      const y = Math.round(base - Math.abs(Math.sin((x - W / 2) / comp + f)) * amp);
      rect(x, y, 1, H - y, cor);
    }
  };
  morro(chao - 4, H * 0.2, 52, Math.PI / 2, '#5d7fb0');
  morro(chao + 2, H * 0.09, 33, 1, '#86a6d0');
  estrela(W >> 1, Math.round(chao - 4 - H * 0.2) - 12, 4);
  for (let x = -8, i = 0; x < W; x += 15, i++) ctx.drawImage(A.pinheiros[i % 3], x, chao - 30 + (i % 3) * 3);
  rect(0, chao + 8, W, H, '#e8f0fc');
  for (let x = 0; x < W; x += 2) rect(x, chao + 6 + Math.round(Math.sin(x / 17) * 2), 2, 4, '#e8f0fc');
  ctx.drawImage(A.enfeitado, Math.round(W * 0.08), chao - 26, 48, 72);
  ctx.drawImage(A.enfeitado, Math.round(W * 0.92) - 48, chao - 26, 48, 72);
  // os pés ficam sempre acima do aviso "Aperte A", em qualquer formato de tela
  const aviso = $('comecar').getBoundingClientRect(), area = cv.getBoundingClientRect();
  const pe = aviso.height ? Math.min(chao + 38, Math.floor((aviso.top - area.top) * H / area.height) - 3) : chao + 38;
  sombra(W >> 1, pe - 1, 12);
  ctx.drawImage(A.kedja.down[0], (W >> 1) - 16, pe - 46, 32, 46);
}

function yDoFinal() { return Math.max(0, Math.round((cv.height - 160) * 0.3)); }
function desenharFinal() {
  const W = cv.width, H = cv.height;
  ceu();
  const y = yDoFinal();
  estrela(W >> 1, y + 8, 5);
  rect(0, y + 148, W, H - y - 148, '#dbe7fa');
  for (let x = -10, i = 0; x < W; x += 18, i++) if (x < W / 2 - 92 || x > W / 2 + 70) ctx.drawImage(A.pinheiros[i % 3], x, y + 118);
  ctx.drawImage(A.cenaFinal, (W - 160) >> 1, y);
  brilhos.forEach(b => { if (b.coracao) coracao(Math.round(b.x), Math.round(b.y)); });
}

function desenharBrilhos(cx, cy) {
  brilhos.forEach(b => {
    const x = Math.round(b.x - cx), y = Math.round(b.y - cy);
    if (b.coracao) coracao(x, y);
    else { rect(x, y, 2, 2, b.cor); if (b.t > 500) { rect(x - 1, y, 1, 1, b.cor); rect(x + 2, y + 1, 1, 1, b.cor); } }
  });
}

function nevar(dt) {
  const W = cv.width, H = cv.height, alvo = Math.round(W * H / 750);
  while (flocos.length < alvo) flocos.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), f: Math.random() * 6 });
  if (flocos.length > alvo) flocos.length = alvo;
  flocos.forEach(f => {
    f.y += dt * (0.012 + f.z * 0.022);
    f.x += dt * Math.sin(tempo / 900 + f.f) * 0.008;
    if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
    f.x = (f.x + W) % W;
    const t = f.z > 0.82 ? 2 : 1;
    rect(Math.round(f.x), Math.round(f.y), t, t, f.z > 0.5 ? 'rgba(255,255,255,.95)' : 'rgba(214,230,255,.65)');
  });
}

function ajustar() {
  const r = palco.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  if (!r.width || !r.height) return;
  // na cena final a câmera chega mais perto, para os rostos aparecerem
  const [largura, altura] = modo === 'final' ? [128, 222] : [11 * T, 10.5 * T];
  const s = Math.max(1, Math.floor(Math.min(r.width * dpr / largura, r.height * dpr / altura)));
  cv.width = Math.ceil(r.width * dpr / s); cv.height = Math.ceil(r.height * dpr / s);
  cv.style.width = cv.width * s / dpr + 'px';
  cv.style.height = cv.height * s / dpr + 'px';
  ctx.imageSmoothingEnabled = false;
}
new ResizeObserver(ajustar).observe(palco);
addEventListener('resize', ajustar);

let antes = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro); // primeiro, para um erro de desenho nunca congelar o jogo
  const dt = Math.min(50, Math.max(0, agora - antes));
  antes = agora;
  atualizar(dt);
  if (modo === 'titulo') desenharTitulo();
  else if (modo === 'final') desenharFinal();
  else desenharJogo();
  nevar(menuAberto ? 0 : dt);
  apertou.clear();
}

ajustar();
irAoTitulo();
requestAnimationFrame(quadro);
