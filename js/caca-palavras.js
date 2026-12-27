// Caça-palavras com nomes de comunidades quilombolas de Pernambuco.
import { JOGOS } from '../data/jogos.js';

const KEY = 'atlas-caca-palavras';
const $ = id => document.getElementById(id);
const grid = $('caca-grade');
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* sem partida guardada */ }

let game, board, rows, start = null, end = null, cursor = [0, 0], dragging = false, firstTap = null, pressed = null, typing = false;

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* sem espaço */ } };
const say = (pose, text) => { $('jogo-zundara').src = 'assets/zundara/' + pose; $('jogo-fala').textContent = text; };
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const isFinished = () => board.found.length === game.caca.palavras.length;

// Encontra as pontas de uma palavra na grade.
function locate(word) {
  const size = game.caca.n, last = word.length - 1;
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      if ([...word].every((letter, i) => rows[y + dy * i]?.[x + dx * i] === letter)) return [[x, y], [x + dx * last, y + dy * last]];
    }
  }
  return null;
}

function line([x1, y1], [x2, y2], className) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  Object.entries({ x1: x1 + .5, y1: y1 + .5, x2: x2 + .5, y2: y2 + .5, class: className })
    .forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function draw() {
  const lines = board.found.map(locate).filter(Boolean).map(([from, to]) => line(from, to, 'achada'));
  if (start) lines.push(line(start, end, 'marcando'));
  $('caca-linhas').replaceChildren(...lines);
  [...grid.children].forEach((cell, i) => cell.classList.toggle('cursor', typing && i === cursor[1] * game.caca.n + cursor[0]));
}

function drawList() {
  $('caca-lista').replaceChildren(...game.caca.palavras.map(word => {
    const item = document.createElement('li'), done = board.found.includes(word.w);
    const name = document.createElement('strong'), place = document.createElement('span');
    name.textContent = word.nome;
    place.textContent = done ? word.lugar : 'procure no tabuleiro';
    if (done) item.className = 'achada';
    item.append(name, place);
    return item;
  }));
  $('jogo-placar').textContent = `${board.found.length} / ${game.caca.palavras.length}`;
}

// Leva a marcação para a linha reta mais próxima: horizontal, vertical ou diagonal.
function straighten([x, y]) {
  const dx = x - start[0], dy = y - start[1], size = game.caca.n;
  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  const stepX = Math.round(Math.cos(angle)), stepY = Math.round(Math.sin(angle));
  let length = Math.max(Math.abs(dx), Math.abs(dy));
  while ([start[0] + stepX * length, start[1] + stepY * length].some(value => value < 0 || value >= size)) length -= 1;
  return [start[0] + stepX * length, start[1] + stepY * length];
}

function cancel() { start = end = firstTap = null; dragging = false; draw(); }

function check() {
  const length = Math.max(Math.abs(end[0] - start[0]), Math.abs(end[1] - start[1]));
  const stepX = Math.sign(end[0] - start[0]), stepY = Math.sign(end[1] - start[1]);
  const text = Array.from({ length: length + 1 }, (_, i) => rows[start[1] + stepY * i][start[0] + stepX * i]).join('');
  const reverse = [...text].reverse().join('');
  const word = game.caca.palavras.find(({ w }) => w === text || w === reverse);
  if (word && !board.found.includes(word.w)) {
    board.found.push(word.w);
    save();
    if (isFinished()) say('zundara-06-comemorando.png', `Você achou as ${board.found.length} comunidades! Escolha uma delas e procure o município no mapa do Atlas.`);
    else say('zundara-acena.png', `${word.nome}: comunidade de ${word.lugar}.`);
    drawList();
  }
  cancel();
}

function position(event) {
  const box = grid.getBoundingClientRect(), size = game.caca.n;
  const limit = value => Math.max(0, Math.min(size - 1, Math.floor(value * size)));
  return [limit((event.clientX - box.left) / box.width), limit((event.clientY - box.top) / box.height)];
}

// Dá para arrastar da primeira à última letra, ou tocar em uma e depois na outra.
grid.addEventListener('pointerdown', event => {
  if (event.button || dragging) return;
  typing = false;
  pressed = position(event);
  dragging = true;
  try { grid.setPointerCapture(event.pointerId); } catch { /* segue sem captura */ }
  if (firstTap) end = straighten(pressed);
  else start = end = pressed;
  draw();
});
grid.addEventListener('pointermove', event => {
  if (!dragging) return;
  const at = position(event);
  // Arrastar a partir de outra letra começa uma marcação nova.
  if (firstTap && !same(at, pressed)) { firstTap = null; start = pressed; }
  const next = straighten(at);
  if (!same(next, end)) { end = next; draw(); }
});
grid.addEventListener('pointerup', () => {
  if (!dragging) return;
  dragging = false;
  if (!same(start, end)) check();
  else if (firstTap) cancel();
  else firstTap = start;
});
grid.addEventListener('pointercancel', cancel);

grid.addEventListener('keydown', event => {
  const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!move && ![' ', 'Enter', 'Escape'].includes(event.key)) return;
  event.preventDefault();
  typing = true;
  if (event.key === 'Escape') { cancel(); return; }
  if (move) {
    cursor = cursor.map((value, i) => Math.max(0, Math.min(game.caca.n - 1, value + move[i])));
    if (start) end = straighten(cursor);
    $('caca-leitura').textContent = `${rows[cursor[1]][cursor[0]]}, linha ${cursor[1] + 1}, coluna ${cursor[0] + 1}`;
  } else if (start && !same(start, end)) { check(); return; }
  else if (start) { cancel(); return; }
  else start = end = [...cursor];
  draw();
});
grid.addEventListener('blur', () => { typing = false; draw(); });

function render() {
  start = end = firstTap = null;
  cursor = [0, 0];
  rows = game.caca.grades[board.grade];
  grid.style.setProperty('--n', game.caca.n);
  $('caca-linhas').setAttribute('viewBox', `0 0 ${game.caca.n} ${game.caca.n}`);
  grid.replaceChildren(...[...rows.join('')].map(letter => {
    const cell = document.createElement('span');
    cell.textContent = letter;
    return cell;
  }));
  draw();
  drawList();
  if (isFinished()) say('zundara-06-comemorando.png', 'Tabuleiro completo! Tente outro tabuleiro ou outra região.');
  else say('zundara-aponta.png', 'Arraste da primeira à última letra do nome. Os nomes estão deitados, em pé ou na diagonal, sem espaço e sem acento.');
}

function choose(id) {
  game = JOGOS.find(item => item.id === id) || JOGOS[0];
  board = saved[game.id];
  if (!game.caca.grades[board?.grade] || !Array.isArray(board.found)) board = saved[game.id] = { grade: 0, found: [] };
  board.found = board.found.filter(w => game.caca.palavras.some(word => word.w === w));
  document.querySelectorAll('#jogo-regioes a').forEach(link => {
    if (link.dataset.id === game.id) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
  });
  $('jogo-regiao').textContent = game.nome;
  $('jogo-ficha').href = `assets/jogos/fichas/caca-palavras-${game.id}.pdf`;
  history.replaceState(null, '', '?regiao=' + game.id);
  render();
}

$('jogo-regioes').append(...JOGOS.map(item => {
  const link = document.createElement('a');
  link.href = '?regiao=' + item.id; link.dataset.id = item.id; link.textContent = item.nome;
  link.addEventListener('click', event => { event.preventDefault(); choose(item.id); });
  return link;
}));
$('caca-novo').addEventListener('click', () => {
  board.grade = (board.grade + 1) % game.caca.grades.length;
  board.found = [];
  save(); render();
});
$('caca-recomecar').addEventListener('click', () => { board.found = []; save(); render(); });
choose(new URLSearchParams(location.search).get('regiao'));
