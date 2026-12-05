import { QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY } from '../data/localidades-quilombolas-municipais-censo-2022.js';
import { AGRESTE_COMMUNITY_COUNTS } from '../data/comunidades-agreste.js';
import { MUNICIPAL_ARCHIVES } from './data.js?v=20261202-biblioteca-central-v12';
import { AUDIOVISUAL_RECORDS } from '../data/biblioteca-audiovisual.js?v=20261202-onze-negras-v2';

const normalize = value => String(value || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')
  .replace(/^(comunidade quilombola|comunidade|quilombo de|quilombo)\s+/,'')
  .replace(/[^a-z0-9]+/g,' ')
  .trim();

const format = value => new Intl.NumberFormat('pt-BR').format(value);

function matchesCommunity(recordNames, communityName) {
  const target = normalize(communityName);
  if (!target) return false;
  return recordNames.some(value => {
    const candidate = normalize(value);
    return candidate && (candidate === target ||
      (candidate.length >= 7 && target.length >= 7 &&
       (candidate.includes(target) || target.includes(candidate))));
  });
}

function getCommunityRecords(municipalityCode, community) {
  const records = [];
  const archives = MUNICIPAL_ARCHIVES[municipalityCode] || [];
  archives.forEach(item => {
    const names = [item.communityName, item.communityGroup, item.title].filter(Boolean);
    if (!matchesCommunity(names, community.name)) return;
    records.push({
      kind: item.type === 'photograph' ? 'Registro visual' : 'Registro documental',
      title: item.title,
      href: item.libraryUrl || item.sourceUrl || item.url,
      linkLabel: item.libraryUrl ? 'Abrir ficha na Biblioteca Visual' : 'Consultar registro'
    });
  });

  AUDIOVISUAL_RECORDS.forEach(item => {
    if (String(item.municipalityCode || '') !== String(municipalityCode)) return;
    if (!matchesCommunity([item.community, item.title], community.name)) return;
    records.push({
      kind: 'Registro audiovisual',
      title: item.title,
      href: 'biblioteca-audiovisual.html#' + encodeURIComponent(item.id),
      linkLabel: 'Abrir ficha audiovisual'
    });
  });
  return records;
}

function buildMunicipalityRanking(features) {
  const rows = new Map();
  (features || []).forEach(feature => {
    const p = feature.properties || {};
    const code = String(p._app_code || p._app_id || feature.id || '').padStart(7,'0');
    const census = QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY[code];
    const academic = AGRESTE_COMMUNITY_COUNTS.find(item =>
      normalize(item.municipality) === normalize(p._app_name));
    if (census) {
      rows.set(code, {
        code, name: p._app_name || 'Município não identificado',
        count: Number(census.communitiesDeclared ?? census.communities?.length ?? 0),
        source: 'IBGE · Censo 2022',
        communities: census.communities || [],
        nominalAvailable: Array.isArray(census.communities) && census.communities.length > 0
      });
    } else if (academic) {
      rows.set(code, {
        code, name: p._app_name || academic.municipality,
        count: Number(academic.count),
        source: 'Levantamento acadêmico · UFPE',
        communities: [],
        nominalAvailable: false,
        academicNote: 'O levantamento da UFPE informa o quantitativo municipal, mas não discrimina os nomes individuais das comunidades.'
      });
    }
  });
  return [...rows.values()]
    .filter(item => item.count > 0)
    .sort((a,b) => b.count - a.count || a.name.localeCompare(b.name,'pt-BR'));
}

function createModal() {
  const modal = document.createElement('div');
  modal.id = 'community-ranking-modal';
  modal.className = 'community-ranking-modal';
  modal.hidden = true;
  modal.innerHTML = `
    <button class="community-ranking-backdrop" type="button" data-ranking-close aria-label="Fechar janela"></button>
    <section class="community-ranking-dialog" role="dialog" aria-modal="true" aria-labelledby="community-ranking-title">
      <header class="community-ranking-header">
        <div><span class="community-ranking-kicker">PERNAMBUCO · RELAÇÃO MUNICIPAL</span>
          <h2 id="community-ranking-title">Ranking de comunidades por município</h2>
          <p>Expanda um município para consultar as denominações registradas e os materiais catalogados no Atlas.</p>
        </div>
        <button type="button" class="community-ranking-close" data-ranking-close aria-label="Fechar">×</button>
      </header>
      <div class="community-ranking-tools">
        <label class="community-ranking-search"><span aria-hidden="true">⌕</span><input type="search" id="community-ranking-search" placeholder="Buscar município ou comunidade" autocomplete="off"></label>
        <span id="community-ranking-total" class="community-ranking-total"></span>
      </div>
      <div class="community-ranking-legend">
        <span><i class="community-record-dot"></i> Bolinha verde ao lado do município: possui ao menos um registro catalogado no acervo do Atlas (Biblioteca Visual ou Audiovisual).</span>
        <span><i class="community-no-record-dot"></i> Sem ficha identificada no Atlas</span>
      </div>
      <div id="community-ranking-list" class="community-ranking-list" aria-live="polite"></div>
      <footer class="community-ranking-footer">
        <p><strong>Fontes:</strong> IBGE, Censo Demográfico 2022 — Localidades Quilombolas, Tabela de Resultado 2; UFPE, levantamento acadêmico 2022/2023, publicado em 2024.</p>
        <p>“Sem ficha identificada” significa que não foi localizado registro editorial associado no acervo atual do Atlas; não significa ausência de documentação ou de reconhecimento da comunidade.</p>
      </footer>
    </section>`;
  document.body.append(modal);
  return modal;
}

export function initCommunityRanking(getFeatures) {
  const trigger = document.getElementById('community-ranking-trigger');
  if (!trigger) return;
  let modal = null;
  let previousFocus = null;
  let rows = [];

  const close = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('community-ranking-open');
    previousFocus?.focus?.();
  };

  const render = (query = '') => {
    const list = modal.querySelector('#community-ranking-list');
    const normalizedQuery = normalize(query);
    list.replaceChildren();
    const filtered = rows.filter(row => {
      if (!normalizedQuery) return true;
      return normalize(row.name).includes(normalizedQuery) ||
        row.communities.some(item => normalize(item.name).includes(normalizedQuery));
    });
    modal.querySelector('#community-ranking-total').textContent =
      filtered.length + (filtered.length === 1 ? ' município' : ' municípios');

    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'community-ranking-empty';
      empty.textContent = 'Nenhum município ou comunidade encontrado.';
      list.append(empty);
      return;
    }

    filtered.forEach((row, index) => {
      const details = document.createElement('details');
      details.className = 'community-ranking-municipality';
      const summary = document.createElement('summary');
      const position = document.createElement('b');
      position.className = 'community-ranking-position';
      position.textContent = String(rows.indexOf(row) + 1).padStart(2,'0');
      const name = document.createElement('strong');
      name.className = 'community-ranking-municipality-name';
      name.textContent = row.name;
      const municipalityHasRecords = (MUNICIPAL_ARCHIVES[row.code] || []).length > 0 ||
        AUDIOVISUAL_RECORDS.some(item => String(item.municipalityCode || '') === String(row.code));
      if (municipalityHasRecords) {
        const indicator = document.createElement('span');
        indicator.className = 'municipality-record-indicator';
        indicator.setAttribute('role', 'img');
        indicator.setAttribute('role', 'img');
        indicator.setAttribute('aria-label', 'Possui ao menos um registro catalogado no acervo do Atlas');
        indicator.setAttribute('data-tooltip', 'Possui ao menos um registro catalogado no Atlas — Biblioteca Visual ou Audiovisual');
        indicator.setAttribute('tabindex', '0');
        indicator.title = 'Possui ao menos um registro catalogado no Atlas — Biblioteca Visual ou Audiovisual';
        Object.assign(indicator.style, {
          display: 'inline-block', width: '8px', height: '8px', minWidth: '8px',
          marginLeft: '7px', borderRadius: '50%', backgroundColor: '#6f9664',
          verticalAlign: 'middle', boxShadow: '0 0 0 2px rgba(111,150,100,.16)'
        });
        name.append(indicator);
      }
      const count = document.createElement('span');
      count.className = 'community-ranking-count';
      count.textContent = format(row.count) + (row.count === 1 ? ' comunidade' : ' comunidades');
      const source = document.createElement('small');
      source.className = 'community-ranking-source-tag';
      source.textContent = row.source;
      const chevron = document.createElement('span');
      chevron.className = 'community-ranking-chevron';
      chevron.setAttribute('aria-hidden','true');
      chevron.textContent = '＋';
      summary.append(position,name,count,source,chevron);
      details.append(summary);

      const body = document.createElement('div');
      body.className = 'community-ranking-community-list';
      if (row.nominalAvailable) {
        row.communities.slice().sort((a,b) => String(a.name).localeCompare(String(b.name),'pt-BR')).forEach(community => {
          const item = document.createElement('article');
          item.className = 'community-ranking-community';
          const communityName = document.createElement('strong');
          communityName.textContent = community.name || 'Denominação não informada';
          const meta = document.createElement('small');
          meta.textContent = 'Código IBGE: ' + community.id + ' · ' +
            format(Number(community.localities || 0)) +
            (Number(community.localities || 0) === 1 ? ' localidade' : ' localidades');
          const records = getCommunityRecords(row.code, community);
          const status = document.createElement('div');
          status.className = 'community-ranking-record-status ' + (records.length ? 'has-record' : 'no-record');
          const statusText = document.createElement('span');
          statusText.textContent = records.length ? 'Ficha/registro disponível no Atlas' : 'Sem ficha identificada no Atlas';
          status.append(statusText);
          item.append(communityName,meta,status);
          records.forEach(record => {
            if (!record.href) return;
            const link = document.createElement('a');
            link.href = record.href;
            link.textContent = record.linkLabel + ': ' + record.title + ' ↗';
            link.className = 'community-ranking-record-link';
            if (/^https?:/i.test(record.href)) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
            item.append(link);
          });
          body.append(item);
        });
      } else {
        const note = document.createElement('p');
        note.className = 'community-ranking-source-limitation';
        note.textContent = row.academicNote ||
          'A fonte consultada apresenta quantitativo municipal, mas não oferece relação nominal individual nesta base.';
        body.append(note);
      }
      details.append(body);
      list.append(details);
    });
  };

  trigger.addEventListener('click', () => {
    const features = getFeatures?.() || [];
    rows = buildMunicipalityRanking(features);
    if (!modal) modal = createModal();
    previousFocus = trigger;
    render(modal.querySelector('#community-ranking-search')?.value || '');
    modal.hidden = false;
    document.body.classList.add('community-ranking-open');
    modal.querySelector('#community-ranking-search').value = '';
    render('');
    modal.querySelector('.community-ranking-close').focus();
  });

  document.addEventListener('click', event => {
    if (event.target.closest('[data-ranking-close]')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
  document.addEventListener('input', event => {
    if (event.target?.id === 'community-ranking-search' && modal) render(event.target.value);
  });
}
