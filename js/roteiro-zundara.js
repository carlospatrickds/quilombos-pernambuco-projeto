// Roteiro da Zundara: quatro paradas, com a comunidade escolhida pelo estudante.
// Carregado por mascote-atlas.js somente quando o roteiro é usado.
import { QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY } from '../data/localidades-quilombolas-municipais-censo-2022.js';
import { POPULATION_TOTAL_2022 } from '../data/populacao-municipal-censo-2022.js';
import { FCP_MATCHES_BY_IBGE_COMMUNITY } from '../data/certificacoes-fcp-cruzamento-pernambuco-2025.js';
import { AUDIOVISUAL_RECORDS } from '../data/biblioteca-audiovisual.js?v=v251';

const STATE_KEY = 'atlas-zundara-tour';

// Falas próprias das cinco comunidades com ficha no e-book (chave: município:identificador do IBGE).
const EBOOK_COMMUNITIES = {
  '2612208:2004': {
    name: 'Conceição das Crioulas',
    story: 'A memória da comunidade conta que seis mulheres negras livres arrendaram esta terra. Elas pagaram a renda com a lavoura e a fiação do algodão. Em 1802, conseguiram a escritura.',
    right: 'Conceição das Crioulas foi certificada em 2005 e tem títulos de uma parte do seu território.'
  },
  '2609600:4333': {
    name: 'Portão do Gelo, Nação Xambá',
    story: 'A Nação Xambá passou por Maceió antes de chegar a Pernambuco, por volta de 1930. O Terreiro Santa Bárbara é lugar de religião, de memória familiar e de convivência.',
    right: 'O Portão do Gelo foi certificado em 2006. A comunidade não aparece na lista de títulos do Incra de junho de 2026.'
  },
  '2606200:6417': {
    name: 'Povoação de São Lourenço',
    story: 'A comunidade se reconhece como herdeira do Quilombo do Catucá. A pesca é a principal fonte de renda, e as marisqueiras acompanham o horário da maré.',
    right: 'A Povoação de São Lourenço foi certificada em 2005. Tem processo no Incra desde 2013 e ainda não tem título.'
  },
  '2606002:1744': {
    name: 'Castainho',
    story: 'A memória da comunidade conta que os antepassados chegaram há mais de 300 anos, depois da destruição de Palmares. A mandioca e a casa de farinha atravessam gerações.',
    right: 'O Castainho foi certificado em 2005 e tem títulos de uma parte do seu território.'
  },
  '2608750:3609': {
    name: 'Lambedor',
    story: 'A comunidade descende de Isaac Pereira Borges, homem negro que fugiu da escravidão e se refugiou em uma ilha do rio São Francisco.',
    right: 'O Lambedor foi certificado em 2011. A comunidade não aparece na lista de títulos do Incra de junho de 2026.'
  }
};

const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g, '')
  .toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g, ' ').trim();
const communityKey = value => normalize(value).replace(/^(comunidade quilombola|comunidade|quilombo de|quilombo)\s+/, '');

const SMALL_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
// A lista do IBGE vem em maiúsculas; aqui o nome ganha a forma de leitura.
function readableName(raw) {
  return raw.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('pt-BR')
    .replace(/conceicão/g, 'conceição')
    .replace(/[\p{L}]+/gu, (word, index) => index > 0 && SMALL_WORDS.has(word)
      ? word : word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1))
    .replace(/\bD'/g, "d'");
}

function buildCommunities() {
  const videosByMunicipality = {};
  AUDIOVISUAL_RECORDS.forEach(record => {
    if (record.community) (videosByMunicipality[record.municipalityCode] ||= []).push(record);
  });
  const usedVideos = new Set();
  const communities = [];
  Object.entries(QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY).forEach(([code, record]) => {
    (record.communities || []).forEach(item => {
      const key = `${code}:${item.id}`;
      const ebook = EBOOK_COMMUNITIES[key] || null;
      const videos = (videosByMunicipality[code] || []).filter(video =>
        [video.community, ...(video.communityAliases || [])].some(name => communityKey(name) === communityKey(item.name)));
      videos.forEach(video => usedVideos.add(video.id));
      communities.push({
        key, code, rawName: item.name, name: ebook?.name || readableName(item.name),
        municipality: POPULATION_TOTAL_2022[code]?.name || 'Pernambuco',
        territories: (item.territories || []).map(readableName),
        fcp: FCP_MATCHES_BY_IBGE_COMMUNITY[key] || null,
        ebook, video: videos[0] || null, inCensus: true
      });
    });
  });
  // Comunidades com vídeo no Atlas que não estão na lista do Censo 2022.
  AUDIOVISUAL_RECORDS.filter(video => video.community && !usedVideos.has(video.id)).forEach(video => {
    const name = video.community.replace(/^Quilombo (de )?/, '');
    const homonym = communities.find(item => communityKey(item.rawName) === communityKey(name)) || null;
    communities.push({
      key: `${video.municipalityCode}:video-${video.id}`, code: String(video.municipalityCode), rawName: name, name,
      municipality: video.municipality, territories: [], fcp: null, ebook: null, video, inCensus: false, homonym
    });
  });
  communities.forEach(item => { item.search = normalize(`${item.name} ${item.rawName} ${item.municipality}`); });
  return communities.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR') || a.municipality.localeCompare(b.municipality, 'pt-BR'));
}

const COMMUNITIES = buildCommunities();
const findCommunity = key => COMMUNITIES.find(item => item.key === key) || null;
const tags = item => [item.ebook && 'história no e-book', item.video && 'vídeo'].filter(Boolean);

function storyText(item) {
  if (item.ebook) return item.ebook.story;
  if (!item.inCensus) return `${item.name} fica em ${item.municipality}. ${item.homonym
    ? `A lista do Censo 2022 traz uma comunidade de mesmo nome em ${item.homonym.municipality}. Pode ser a mesma, e vale pesquisar.`
    : 'O Atlas tem um vídeo da comunidade, mas o nome dela não está na lista do Censo 2022. Nenhuma lista, sozinha, conta tudo.'}`;
  const territory = item.territories.length
    ? `O Censo 2022 a localiza no Território Quilombola ${item.territories.join(' e ')}.`
    : 'O nome dela está na lista de comunidades do Censo 2022.';
  return `${item.name} fica em ${item.municipality}. ${territory} Os dados do município estão no painel.`;
}

function rightText(item) {
  const difference = ' Certificar e titular são coisas diferentes.';
  if (item.ebook) return item.ebook.right + difference;
  if (item.fcp?.linkType === 'EXATA_PROCESSO' && item.fcp.status === 'CERTIFICADA') {
    return `${item.name} aparece como certificada na lista da Fundação Cultural Palmares de abril de 2025.${difference}`;
  }
  if (item.fcp) {
    return `A lista da Fundação Cultural Palmares de abril de 2025 tem um registro que pode ser de ${item.name}, mas essa ligação ainda precisa ser confirmada.${difference}`;
  }
  if (item.homonym?.fcp) {
    return `A lista da Fundação Cultural Palmares de abril de 2025 tem um registro ligado à comunidade de mesmo nome em ${item.homonym.municipality}. O Atlas ainda precisa confirmar se é a mesma.${difference}`;
  }
  return `O Atlas não localizou ${item.name} na lista da Fundação Cultural Palmares de abril de 2025. Isso não prova que a comunidade não seja certificada.${difference}`;
}

export function createTour(api) {
  const read = () => { try { return JSON.parse(sessionStorage.getItem(STATE_KEY)) || null; } catch (_) { return null; } };
  const write = state => sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
  const page = location.pathname.toLowerCase();
  const here = page.includes('biblioteca-audiovisual') ? 'video' : page.includes('reconhecimentos') ? 'reconhecimentos' : api.isHome ? 'home' : 'outra';

  const pageFor = (step, item) => step === 'direito' ? 'reconhecimentos' : step === 'registro' && item?.video ? 'video' : 'home';
  const urlFor = (target, item) => target === 'reconhecimentos' ? 'reconhecimentos.html'
    : target === 'video' ? `biblioteca-audiovisual.html?registro=${encodeURIComponent(item.video.id)}` : 'index.html';

  const scrollTo = (selector, block = 'start') => {
    const smooth = !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    const target = document.querySelector(selector);
    if (!target) return;
    // O cabeçalho fixo não pode cobrir o título.
    target.style.scrollMarginTop = '110px';
    target.scrollIntoView({ block, behavior: smooth ? 'smooth' : 'auto' });
  };
  const closeMunicipality = () => {
    if (document.querySelector('#municipio-panel.open')) document.querySelector('#panel-close')?.click();
  };
  const showPernambuco = mode => {
    const tab = document.querySelector('#tab-pernambuco');
    if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
    document.querySelector(`#pernambuco-map-mode [data-map-mode="${mode}"]`)?.click();
  };
  const openCommunity = item => {
    showPernambuco('municipios');
    window.atlasPendingCommunity = { code: item.code, name: item.rawName, history: Boolean(item.ebook) };
    window.dispatchEvent(new CustomEvent('atlas:open-community'));
  };

  function finish() {
    sessionStorage.removeItem(STATE_KEY);
    api.dock(false);
    api.closePanel();
  }

  function go(step, key) {
    const state = { step, key: key ?? read()?.key ?? null };
    write(state);
    const item = findCommunity(state.key);
    const target = pageFor(step, item);
    if (target !== here) { location.href = urlFor(target, item); return; }
    render(state, true);
  }

  const button = (label, onClick, primary = false) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'zundara-tour__button' + (primary ? ' is-primary' : '');
    node.textContent = label;
    node.addEventListener('click', onClick);
    return node;
  };

  function stop({ title, progress, text, question, actions = [], pose = 'point', build }) {
    api.showTour({ title, text, pose, build: extra => {
      if (question) {
        const node = document.createElement('p');
        node.className = 'zundara-tour__question';
        node.textContent = question;
        extra.append(node);
      }
      build?.(extra);
      const row = document.createElement('div');
      row.className = 'zundara-tour__actions';
      row.append(...actions);
      extra.append(row);
      if (progress) {
        const note = document.createElement('small');
        note.className = 'zundara-tour__progress';
        note.textContent = progress;
        extra.append(note);
      }
    } });
  }

  function buildPicker(extra) {
    const label = document.createElement('label');
    label.className = 'zundara-tour__search';
    label.textContent = 'Nome da comunidade ou do município';
    const input = document.createElement('input');
    input.type = 'search';
    input.autocomplete = 'off';
    label.append(input);
    const caption = document.createElement('small');
    caption.className = 'zundara-tour__caption';
    caption.setAttribute('aria-live', 'polite');
    const list = document.createElement('div');
    list.className = 'zundara-tour__list';
    const fill = () => {
      const query = normalize(input.value);
      const found = query
        ? COMMUNITIES.filter(item => query.split(' ').every(word => item.search.includes(word)))
        : [...COMMUNITIES.filter(item => item.ebook), ...COMMUNITIES.filter(item => item.video && !item.ebook)];
      const starts = item => normalize(item.name).startsWith(query) ? 0 : 1;
      if (query) found.sort((a, b) => starts(a) - starts(b));
      caption.textContent = !query ? 'Sugestões com história ou vídeo no Atlas:'
        : !found.length ? 'Não encontrei esse nome. Tente só uma parte dele.'
        : found.length === 1 ? '1 comunidade encontrada' : `${found.length} comunidades encontradas`;
      list.replaceChildren(...found.slice(0, 60).map(item => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'zundara-tour__option';
        const name = document.createElement('b');
        name.textContent = item.name;
        const detail = document.createElement('small');
        detail.textContent = [item.municipality, ...tags(item)].join(' · ');
        option.append(name, detail);
        option.addEventListener('click', () => go('comunidade', item.key));
        return option;
      }));
      list.scrollTop = 0;
    };
    input.addEventListener('input', fill);
    fill();
    extra.append(label, caption, list);
  }

  function render(state, moved) {
    const item = findCommunity(state.key);
    let step = state.step;
    if (['comunidade', 'registro', 'direito'].includes(step) && !item) step = 'escolha';
    const leave = button('Sair do roteiro', finish);
    api.dock(step === 'comunidade');
    if (step !== 'comunidade') closeMunicipality();

    if (step === 'mapa') {
      if (moved) { showPernambuco('subregioes'); scrollTo('.map-stage', 'center'); }
      stop({
        title: 'O mapa', progress: 'Parada 1 de 4',
        text: 'Em 2022, o Censo contou 78.864 pessoas quilombolas em Pernambuco. Quase metade, 38.718, vive no Agreste.',
        question: 'O que pode explicar essa diferença entre as regiões do estado?',
        actions: [button('Próxima parada', () => go('escolha'), true), leave]
      });
    } else if (step === 'escolha') {
      stop({
        title: 'Escolha uma comunidade', progress: 'Parada 2 de 4', pose: 'wave',
        text: `O Atlas reúne ${COMMUNITIES.length} comunidades. Qual você quer conhecer?`,
        build: buildPicker,
        actions: [button('Sortear uma', () => go('comunidade', COMMUNITIES[Math.floor(Math.random() * COMMUNITIES.length)].key)), leave]
      });
    } else if (step === 'comunidade') {
      if (moved) openCommunity(item);
      stop({
        title: item.name, progress: 'Parada 2 de 4', pose: 'hearts', text: storyText(item),
        question: item.ebook ? 'Por que é importante que essa história seja contada pela própria comunidade?'
          : 'O que o nome deste lugar pode contar sobre a história dele? A quem você perguntaria?',
        actions: [button('Próxima parada', () => go('registro'), true), button('Trocar comunidade', () => go('escolha')), leave]
      });
    } else if (step === 'registro' && item.video) {
      if (moved) scrollTo('#audiovisual-results');
      stop({
        title: 'O vídeo', progress: 'Parada 3 de 4',
        text: window.atlasSemInternet?.() ? `O vídeo de ${item.name} precisa de internet. Por enquanto, leia a descrição e guarde a pergunta para quando puder assistir.`
          : `Agora veja e ouça ${item.name}${item.video.year ? `, em um registro de ${item.video.year}` : ''}. Preste atenção em quem fala e no que a pessoa escolhe contar.`,
        question: 'O que o vídeo mostra que o mapa não consegue mostrar?',
        actions: [button('Próxima parada', () => go('direito'), true), leave]
      });
    } else if (step === 'registro') {
      stop({
        title: 'O que falta contar', progress: 'Parada 3 de 4',
        text: `O Atlas ainda não tem vídeo de ${item.name}. Isso não quer dizer que falte história. Quer dizer que ela ainda não foi reunida aqui.`,
        question: 'Se você fosse gravar um documentário nessa comunidade, quem ouviria e o que perguntaria?',
        actions: [button('Próxima parada', () => go('direito'), true), leave]
      });
    } else if (step === 'direito') {
      if (moved) scrollTo('#titulacao');
      stop({
        title: 'O direito', progress: 'Parada 4 de 4', text: rightText(item),
        question: 'O que muda na vida da comunidade quando o título da terra chega?',
        actions: [button('Terminar o passeio', () => go('fim'), true), leave]
      });
    } else {
      if (moved) { showPernambuco('municipios'); scrollTo('.map-stage', 'center'); }
      stop({
        title: 'Fim do passeio', pose: 'hearts',
        text: 'O passeio acaba aqui, mas a pesquisa continua. Conte à turma o que você descobriu ou conheça outra comunidade.',
        actions: [button('Conhecer outra comunidade', () => go('escolha'), true), button('Encerrar', finish)]
      });
    }
  }

  return {
    start: () => go('mapa'),
    // moved: a página acabou de abrir na parada certa; sem isso, só reabre o balão.
    resume(moved = false) {
      const state = read();
      if (!state) return;
      // Em outra página do Atlas, a volta ao roteiro é oferecida no clique, não ao abrir a página.
      if (pageFor(state.step, findCommunity(state.key)) !== here) {
        if (moved) return;
        stop({
          title: 'Vamos continuar?', pose: 'wave', text: 'Seu passeio ficou no meio do caminho.',
          actions: [button('Voltar ao roteiro', () => go(state.step), true), button('Sair do roteiro', finish)]
        });
        return;
      }
      render(state, moved);
    }
  };
}
