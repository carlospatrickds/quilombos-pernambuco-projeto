// Atlas sem internet: guarda no aparelho uma cópia do site e das malhas do IBGE.
// Ao publicar uma versão nova, mude VERSAO para o aparelho baixar a cópia de novo.
const VERSAO = 'v268';
const COPIA = 'atlas-quilombos-' + VERSAO;
const COPIA_IBGE = 'atlas-quilombos-ibge';
const BASE = new URL('./', self.location).href;
const ESPERA = 4000;

const ARQUIVOS = [
  'assets/adinkra/nkyinkyim.mp3',
  'assets/adinkra/nkyinkyim.png',
  'assets/adinkra/nsaa.mp3',
  'assets/adinkra/nsaa.png',
  'assets/adinkra/sankofa.mp3',
  'assets/adinkra/sankofa.png',
  'assets/cursor-lanca.svg',
  'assets/faixa-adinkra.svg',
  'assets/faixa-vermelha-ebook.webp',
  'assets/fontes/dm-sans-latin-ext.woff2',
  'assets/fontes/dm-sans-latin.woff2',
  'assets/fontes/fraunces-latin-ext.woff2',
  'assets/fontes/fraunces-latin.woff2',
  'assets/fontes/open-sans-regular/0-255.pbf',
  'assets/fontes/open-sans-regular/256-511.pbf',
  'assets/fontes/open-sans-regular/8192-8447.pbf',
  'assets/fundo-luz-sombras.svg',
  'assets/icones/apple-touch-icon.png',
  'assets/icones/favicon-32.png',
  'assets/icones/favicon.svg',
  'assets/icones/icone-192.png',
  'assets/icones/icone-512.png',
  'assets/icones/icone-maskable-512.png',
  'assets/jogos/castainho-mini.jpg',
  'assets/jogos/castainho.jpg',
  'assets/jogos/fichas/caca-palavras-agreste.pdf',
  'assets/jogos/fichas/caca-palavras-mata-metropolitana.pdf',
  'assets/jogos/fichas/caca-palavras-sao-francisco.pdf',
  'assets/jogos/fichas/caca-palavras-sertao.pdf',
  'assets/jogos/fichas/gabaritos.pdf',
  'assets/jogos/fichas/palavras-cruzadas-agreste.pdf',
  'assets/jogos/fichas/palavras-cruzadas-mata-metropolitana.pdf',
  'assets/jogos/fichas/palavras-cruzadas-sao-francisco.pdf',
  'assets/jogos/fichas/palavras-cruzadas-sertao.pdf',
  'assets/jogos/fichas/todas-as-fichas.pdf',
  'assets/jogos/lambedor-mini.jpg',
  'assets/jogos/lambedor.jpg',
  'assets/jogos/portao-mini.jpg',
  'assets/jogos/portao.jpg',
  'assets/jogos/riacho-dos-porcos-mini.jpg',
  'assets/jogos/riacho-dos-porcos.jpg',
  'assets/maplibre/maplibre-gl.css',
  'assets/maplibre/maplibre-gl.js',
  'assets/mascote-atlas.png',
  'assets/tutorial/biblioteca.webp',
  'assets/tutorial/busca.webp',
  'assets/tutorial/caca-palavras.webp',
  'assets/tutorial/celular.webp',
  'assets/tutorial/cruzadas.webp',
  'assets/tutorial/ficha.webp',
  'assets/tutorial/mapa.webp',
  'assets/tutorial/menu.webp',
  'assets/tutorial/monte.webp',
  'assets/tutorial/numeros.webp',
  'assets/tutorial/passeio.webp',
  'assets/tutorial/ranking.webp',
  'assets/tutorial/reconhecimentos.webp',
  'assets/tutorial/recortes.webp',
  'assets/tutorial/relatorio.webp',
  'assets/tutorial/video-capa.webp',
  'assets/tutorial/zundara.webp',
  'assets/zundara/zundara-04-encantada.webp',
  'assets/zundara/zundara-06-comemorando.png',
  'assets/zundara/zundara-acena.png',
  'assets/zundara/zundara-anima-dois.webp',
  'assets/zundara/zundara-aponta.png',
  'assets/zundara/zundara-bocejo.png',
  'assets/zundara/zundara-bracos-abertos.webp',
  'assets/zundara/zundara-coracoes.png',
  'assets/zundara/zundara-corre-um.webp',
  'assets/zundara/zundara-dorme.webp',
  'assets/zundara/zundara-idle.png',
  'assets/zundara/zundara-informa-interroga.webp',
  'assets/zundara/zundara-pernambuco.webp',
  'assets/zundara/zundara-piscando.png',
  'assets/zundara/zundra-corre-dois.webp',
  'biblioteca-audiovisual.html',
  'biblioteca-documental.html',
  'biblioteca.html',
  'caca-palavras.html',
  'como-ler-o-atlas.html',
  'css/biblioteca-audiovisual.css',
  'css/biblioteca-visual.css',
  'css/biblioteca.css',
  'css/fontes.css',
  'css/guia.css',
  'css/jogos.css',
  'css/mapa.css',
  'css/mascote-atlas.css',
  'css/monte-e-descubra.css',
  'css/offline.css',
  'css/painel.css',
  'css/reconhecimentos.css',
  'css/relatorios.css',
  'css/style.css',
  'css/tutorial.css',
  'css/zundara-drag.css',
  'data/amostra-piloto-populacao-quilombola-censo-2022.json',
  'data/biblioteca-audiovisual.js',
  'data/certificacoes-fcp-cruzamento-pernambuco-2025.js',
  'data/certificacoes-fcp-piloto-itacuruba.js',
  'data/comunidades-agreste.js',
  'data/dados-gerais-censo-2022.js',
  'data/dados-municipais.modelo.json',
  'data/historias-comunidades.js',
  'data/jogos.js',
  'data/localidades-quilombolas-municipais-censo-2022.js',
  'data/mesorregioes-municipios.js',
  'data/populacao-municipal-censo-2022.js',
  'data/populacao-quilombola-censo-2022.js',
  'data/populacao-quilombola-estados-censo-2022.js',
  'data/populacao-quilombola-mesorregioes-censo-2022.js',
  'data/populacao-quilombola-regioes-censo-2022.js',
  'favicon.ico',
  'index.html',
  'jogos.html',
  'js/app.js',
  'js/biblioteca-audio.js',
  'js/biblioteca-audiovisual.js',
  'js/biblioteca-visual.js',
  'js/caca-palavras.js',
  'js/community-ranking.js',
  'js/config.js',
  'js/dados-gerais.js',
  'js/data.js',
  'js/localidades-quilombolas-municipais-censo-2022.js',
  'js/mapa.js',
  'js/mascote-atlas.js',
  'js/monte-e-descubra.js',
  'js/offline.js',
  'js/palavras-cruzadas.js',
  'js/panel.js',
  'js/relatorios.js',
  'js/roteiro-zundara.js',
  'js/tutorial.js',
  'js/zundara-drag.js',
  'manifest.webmanifest',
  'monte-e-descubra.html',
  'palavras-cruzadas.html',
  'reconhecimentos.html',
  'relatorios.html',
  'tutorial.html',
];

// Os mesmos endereços usados em js/config.js e js/mapa.js.
const IBGE = [
  'https://servicodados.ibge.gov.br/api/v3/malhas/estados/26?formato=application/vnd.geo+json&qualidade=minima&intrarregiao=municipio',
  'https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/municipios',
  'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=UF&qualidade=minima&formato=application/vnd.geo+json',
  'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=regiao&qualidade=minima&formato=application/vnd.geo+json'
];

// Baixa as malhas que ainda faltam. Uma falha do IBGE não impede o resto.
async function completarIbge() {
  const cache = await caches.open(COPIA_IBGE);
  const partes = await Promise.all(IBGE.map(async url => {
    if (await cache.match(url)) return true;
    try {
      const resposta = await fetch(url);
      if (!resposta.ok) return false;
      await cache.put(url, resposta);
      return true;
    } catch { return false; }
  }));
  return partes.every(Boolean);
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(COPIA);
  await cache.addAll(ARQUIVOS.map(nome => new Request(BASE + nome, { cache: 'reload' })));
  await completarIbge();
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const nome of await caches.keys()) {
    if (nome.startsWith('atlas-quilombos-') && nome !== COPIA && nome !== COPIA_IBGE) await caches.delete(nome);
  }
  await self.clients.claim();
})()));

self.addEventListener('message', event => {
  if (event.data !== 'preparar' || !event.ports[0]) return;
  event.waitUntil(completarIbge().then(pronto => event.ports[0].postMessage({ pronto })));
});

// A cópia ignora o "?v=" e o "?registro=" do endereço.
function chave(url) {
  const limpa = url.origin + url.pathname;
  return limpa.endsWith('/') ? limpa + 'index.html' : limpa;
}

// O áudio pede só um pedaço do arquivo; alguns aparelhos exigem a resposta 206.
async function pedaco(request, resposta) {
  const faixa = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!faixa) return resposta;
  const dados = await resposta.arrayBuffer();
  const inicio = Number(faixa[1]);
  const fim = Math.min(faixa[2] ? Number(faixa[2]) : dados.byteLength - 1, dados.byteLength - 1);
  if (inicio > fim) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${dados.byteLength}` } });
  return new Response(dados.slice(inicio, fim + 1), { status: 206, headers: {
    'Content-Type': resposta.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': `bytes ${inicio}-${fim}/${dados.byteLength}`,
    'Content-Length': String(fim - inicio + 1),
    'Accept-Ranges': 'bytes'
  } });
}

async function doAtlas(event, url) {
  const { request } = event;
  const cache = await caches.open(COPIA);
  const nome = chave(url);
  const rede = fetch(request).then(async resposta => {
    if (resposta.status === 200 && !resposta.redirected) await cache.put(nome, resposta.clone());
    return resposta;
  });
  event.waitUntil(rede.catch(() => {}));

  const guardada = await cache.match(nome);
  if (!guardada) return rede;
  // Imagens, letras e o programa do mapa: abre a cópia e atualiza em segundo plano.
  if (url.pathname.includes('/assets/')) return pedaco(request, guardada);
  // Páginas, códigos e dados: usa a internet; se falhar ou demorar, abre a cópia.
  const demora = new Promise(resolve => setTimeout(resolve, ESPERA));
  const resposta = await Promise.race([rede.catch(() => null), demora]);
  return resposta && resposta.status < 500 ? resposta : guardada;
}

async function doIbge(event) {
  const cache = await caches.open(COPIA_IBGE);
  const guardada = await cache.match(event.request.url);
  const rede = fetch(event.request).then(async resposta => {
    if (resposta.ok) await cache.put(event.request.url, resposta.clone());
    return resposta;
  });
  event.waitUntil(rede.catch(() => {}));
  return guardada || rede;
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (IBGE.includes(url.href)) { event.respondWith(doIbge(event)); return; }
  // O vídeo do tutorial é grande: vem sempre da internet e não é guardado no aparelho.
  if (url.pathname.endsWith('.mp4')) return;
  if (!url.href.startsWith(BASE) || url.searchParams.has('sem-copia')) return;
  event.respondWith(doAtlas(event, url));
});
