// Palavras cruzadas com nomes de comunidades quilombolas de Pernambuco.
import { JOGOS } from '../data/jogos.js';

const KEY = 'atlas-palavras-cruzadas';
const $ = id => document.getElementById(id);
const grid = $('cruz-grade');
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* sem partida guardada */ }

let game, letters, solution, inputs, active = null, finished = false;

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* sem espaço */ } };
const say = (pose, text) => { $('jogo-zundara').src = 'assets/zundara/' + pose; $('jogo-fala').textContent = text; };
const keyOf = (word, i) => `${word.x + (word.d ? 0 : i)},${word.y + (word.d ? i : 0)}`;
const keysOf = word => [...word.w].map((_, i) => keyOf(word, i));
const isRight = word => keysOf(word).every(key => letters[key] === solution[key]);
const clean = value => value.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase();

function update() {
  const words = game.cruz.palavras, right = words.filter(isRight);
  const activeKeys = active ? keysOf(active) : [];
  $('jogo-placar').textContent = `${right.length} / ${words.length}`;
  Object.entries(inputs).forEach(([key, input]) => {
    input.value = letters[key] || '';
    input.parentElement.classList.toggle('na-palavra', activeKeys.includes(key));
  });
  document.querySelectorAll('.cruz-dica').forEach(button => {
    const word = words[button.dataset.i];
    button.classList.toggle('certa', isRight(word));
    if (word === active) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
  });
  $('cruz-atual').textContent = active ? `${active.n} ${active.d ? 'vertical' : 'horizontal'}: ${active.dica}` : 'Toque em um quadrinho ou em uma dica para começar.';
  if (right.length === words.length && !finished) {
    finished = true;
    say('zundara-06-comemorando.png', `Você completou as ${words.length} palavras! Escolha uma comunidade e procure o município no mapa do Atlas.`);
  }
}

function focusCell(key) { inputs[key].focus(); inputs[key].select(); }

function activate(word) {
  active = word;
  update();
  focusCell(keysOf(word).find(key => !letters[key]) || keyOf(word, 0));
}

function write(key, letter) {
  if (letter) letters[key] = letter; else delete letters[key];
  inputs[key].parentElement.classList.remove('errada');
  if (!letter) finished = false;
  saved[game.id] = letters;
  save();
  update();
}

function buildCell(key, number) {
  const cell = document.createElement('div'), input = document.createElement('input');
  const [x, y] = key.split(',').map(Number);
  const crossing = game.cruz.palavras.filter(word => keysOf(word).includes(key));
  const neighbor = step => { const keys = keysOf(active); return keys[keys.indexOf(key) + step]; };
  cell.className = 'cruz-casa';
  cell.style.gridArea = `${y + 1} / ${x + 1}`;
  if (number) { const label = document.createElement('small'); label.textContent = number; cell.append(label); }
  input.type = 'text';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('autocapitalize', 'characters');
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('aria-label', `Linha ${y + 1}, coluna ${x + 1}${number ? `, número ${number}` : ''}`);

  let wasFocused = false;
  input.addEventListener('pointerdown', () => { wasFocused = document.activeElement === input; });
  input.addEventListener('click', () => {
    // Um segundo toque na mesma casa troca entre horizontal e vertical.
    if (wasFocused && crossing.length > 1) { active = crossing.find(word => word !== active); update(); }
    input.select();
  });
  input.addEventListener('focus', () => {
    if (!crossing.includes(active)) { [active] = crossing; update(); }
    input.select();
  });
  input.addEventListener('input', () => {
    const typed = clean(input.value), previous = letters[key] || '';
    const letter = typed.length > 1 && typed[0] === previous ? typed.slice(-1) : typed.slice(0, 1);
    write(key, letter);
    if (letter && neighbor(1)) focusCell(neighbor(1));
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Backspace' && !letters[key]) {
      event.preventDefault();
      const before = neighbor(-1);
      if (before) { write(before, ''); focusCell(before); }
      return;
    }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = `${x + step[0]},${y + step[1]}`;
    if (!inputs[next]) return;
    const word = game.cruz.palavras.find(item => item.d === (step[1] ? 1 : 0) && keysOf(item).includes(next));
    if (word) active = word;
    update();
    focusCell(next);
  });
  cell.append(input);
  inputs[key] = input;
  return cell;
}

function render() {
  const { colunas, linhas, palavras } = game.cruz, numbers = {};
  solution = {}; inputs = {}; active = null; finished = false;
  palavras.forEach(word => {
    keysOf(word).forEach((key, i) => { solution[key] = word.w[i]; });
    numbers[keyOf(word, 0)] = word.n;
  });
  grid.style.setProperty('--colunas', colunas);
  grid.style.setProperty('--linhas', linhas);
  const order = key => { const [x, y] = key.split(',').map(Number); return y * 100 + x; };
  grid.replaceChildren(...Object.keys(solution).sort((a, b) => order(a) - order(b)).map(key => buildCell(key, numbers[key])));
  [0, 1].forEach(direction => {
    $(direction ? 'cruz-verticais' : 'cruz-horizontais').replaceChildren(...palavras.flatMap((word, i) => {
      if (word.d !== direction) return [];
      const item = document.createElement('li'), button = document.createElement('button');
      const number = document.createElement('b'), text = document.createElement('span');
      button.type = 'button';
      button.className = 'cruz-dica';
      button.dataset.i = i;
      number.textContent = word.n;
      text.textContent = `${word.dica} (${word.w.length} letras)`;
      button.append(number, text);
      button.addEventListener('click', () => activate(word));
      item.append(button);
      return [item];
    }));
  });
  say('zundara-aponta.png', 'As respostas são nomes de comunidades quilombolas. Escreva sem espaço. O acento não faz diferença.');
  update();
}

function choose(id) {
  game = JOGOS.find(item => item.id === id) || JOGOS[0];
  letters = saved[game.id] || {};
  document.querySelectorAll('#jogo-regioes a').forEach(link => {
    if (link.dataset.id === game.id) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
  });
  $('jogo-regiao').textContent = game.nome;
  $('jogo-ficha').href = `assets/jogos/fichas/palavras-cruzadas-${game.id}.pdf`;
  history.replaceState(null, '', '?regiao=' + game.id);
  render();
}

$('jogo-regioes').append(...JOGOS.map(item => {
  const link = document.createElement('a');
  link.href = '?regiao=' + item.id; link.dataset.id = item.id; link.textContent = item.nome;
  link.addEventListener('click', event => { event.preventDefault(); choose(item.id); });
  return link;
}));
$('cruz-conferir').addEventListener('click', () => {
  if (finished) return;
  let wrong = 0;
  Object.entries(inputs).forEach(([key, input]) => {
    const isWrong = Boolean(letters[key]) && letters[key] !== solution[key];
    input.parentElement.classList.toggle('errada', isWrong);
    if (isWrong) wrong += 1;
  });
  if (!Object.keys(letters).length) say('zundara-aponta.png', 'Escreva algumas letras primeiro. Depois eu confiro com você.');
  else if (wrong) say('zundara-aponta.png', wrong === 1 ? 'Uma letra está errada. Ela aparece riscada.' : `${wrong} letras estão erradas. Elas aparecem riscadas.`);
  else say('zundara-acena.png', 'Até aqui, tudo certo! Continue.');
});
$('cruz-letra').addEventListener('click', () => {
  if (!active) { say('zundara-aponta.png', 'Escolha primeiro uma palavra. Depois eu mostro uma letra dela.'); return; }
  const key = keysOf(active).find(item => letters[item] !== solution[item]);
  if (key) write(key, solution[key]);
  else say('zundara-acena.png', `${active.nome}: comunidade de ${active.lugar}. Esta já está certa!`);
});
$('cruz-recomecar').addEventListener('click', () => { letters = {}; delete saved[game.id]; save(); render(); });
choose(new URLSearchParams(location.search).get('regiao'));
