import { MUNICIPAL_DATA, MUNICIPAL_ARCHIVES } from './data.js?v=v251';
import { AUDIOVISUAL_RECORDS } from '../data/biblioteca-audiovisual.js?v=v251';
import { DATA_STATUS } from './config.js?v=v251';
import { COMMUNITY_HISTORIES, EBOOK_REFERENCE } from '../data/historias-comunidades.js?v=v251';
import { FCP_BY_IBGE_COMMUNITY } from '../data/certificacoes-fcp-piloto-itacuruba.js';
import { FCP_MATCHES_BY_IBGE_COMMUNITY, FCP_MATCHES_SOURCE } from '../data/certificacoes-fcp-cruzamento-pernambuco-2025.js?v=20261128-fcp-base-v1';
import { MESOREGION_QUILOMBOLA_2022 } from '../data/populacao-quilombola-mesorregioes-censo-2022.js';
import { AGRESTE_COMMUNITY_TOTAL, AGRESTE_COMMUNITY_SOURCE, getAgresteMunicipalityCommunityCount, getAgresteSubregionCounts } from '../data/comunidades-agreste.js';

const $ = (selector) => document.querySelector(selector);
const panel = $('#municipio-panel');
const backdrop = $('#panel-backdrop');
let currentMunicipalityContext = null;


const SVG_NS = 'http://www.w3.org/2000/svg';

function renderMunicipalityVignette(feature, options = {}) {
  const host = $('#municipality-vignette');
  if (!host) return;
  host.replaceChildren();
  const geometry = feature?.geometry;
  if (!geometry || !['Polygon', 'MultiPolygon'].includes(geometry.type)) return;

  let polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  // Mantém todos os polígonos da seleção, inclusive municípios periféricos da região.

  // Calcula os limites em passagem única. Evita Math.min(...array) com
  // milhares de vértices, que pode estourar o limite de argumentos do navegador.
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  let pointCount = 0;
  polygons.forEach(polygon => polygon.forEach(ring => ring.forEach(point => {
    const x = Number(point?.[0]), y = Number(point?.[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    pointCount++;
  })));
  if (!pointCount) return;
  const width = Math.max(maxX - minX, 1e-9), height = Math.max(maxY - minY, 1e-9);
  const pad = options.zoomFactor ? 0 : 9, viewWidth = 220, viewHeight = 130;
  const fitScale = Math.min((viewWidth - pad * 2) / width, (viewHeight - pad * 2) / height);
  const scale = fitScale * (options.zoomFactor || 1);
  const centerX = (minX + maxX) / 2, centerY = (minY + maxY) / 2;
  const project = point => ({
    x: viewWidth / 2 + (point[0] - centerX) * scale,
    y: viewHeight / 2 - (point[1] - centerY) * scale
  });

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${viewWidth} ${viewHeight}`);
  svg.setAttribute('width', '140');
  svg.setAttribute('height', '82');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Recorte cartográfico de ${feature.properties?._app_name || 'selecionado'}`);
  svg.classList.add('municipality-vignette-svg');

  // Desenha os polígonos da geometria no SVG do cabeçalho.
  // A mesma rotina atende municípios e a união das geometrias municipais de cada mesorregião.
  polygons.forEach(polygon => {
    const commands = [];
    polygon.forEach(ring => {
      if (!ring.length) return;
      const first = project(ring[0]);
      commands.push(`M ${first.x.toFixed(2)} ${first.y.toFixed(2)}`);
      for (let i = 1; i < ring.length; i++) {
        const point = project(ring[i]);
        commands.push(`L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`);
      }
      commands.push('Z');
    });
    if (!commands.length) return;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', commands.join(' '));
    path.setAttribute('fill-rule', 'evenodd');
    path.classList.add('municipality-vignette-shape');
    svg.append(path);
  });

  host.append(svg);
}


const TECHNICAL_HELP = {
  exact: {
    title: 'Correspondência exata por processo',
    text: 'O vínculo foi identificado pela correspondência do número de processo da Fundação Cultural Palmares (FCP) na conciliação das bases. Essa classificação descreve o resultado do cruzamento documental; consulte o processo e os códigos CD_LQ exibidos para verificar o registro associado.',
    href: 'como-ler-o-atlas.html#correspondencia-exata-processo'
  },
  mixed: {
    title: 'Vínculo misto',
    text: 'Um mesmo identificador-base reúne registros cartográficos (códigos CD_LQ) com e sem vínculo identificado por processo na base da FCP consultada. Misto não significa simplesmente que a comunidade possui mais de uma localidade. A quantidade de localidades e o tipo de vínculo são informações diferentes.',
    href: 'como-ler-o-atlas.html#vinculo-misto'
  },
  manual: {
    title: 'Associação nominal manual',
    text: 'Associação realizada por análise nominal entre registros das bases consultadas, sem confirmação por correspondência exata do número de processo da FCP. Não deve ser interpretada como vínculo exato nem, isoladamente, como confirmação de certificação.',
    href: 'como-ler-o-atlas.html#vinculo-nominal-manual'
  },
  noMatch: {
    title: 'Vínculo não identificado',
    text: 'Não foi localizado vínculo correspondente na extração da FCP utilizada no cruzamento, com posição de 14/04/2025. Isso não significa ausência de certificação: indica apenas que não foi identificada correspondência nas bases consultadas.',
    href: 'como-ler-o-atlas.html#vinculo-nao-identificado'
  },
  sdi: {
    title: 'SDI — Sem dado individual disponível',
    text: 'A base consultada não apresenta população individual para esta comunidade. O total municipal não é distribuído entre as comunidades, pois isso produziria uma estimativa sem suporte na fonte.',
    href: 'como-ler-o-atlas.html#sdi-populacao-individual'
  },
  localities: {
    title: 'Localidades quilombolas',
    text: 'O quantitativo indica os registros de localidades quilombolas associados à denominação comunitária na base estadual do IBGE para o Censo 2022. Não corresponde à população da comunidade e não determina a classificação do vínculo com a FCP.',
    href: 'como-ler-o-atlas.html#localidades-quilombolas'
  },
  populationInside: {
    title: 'Quilombolas em territórios oficialmente delimitados',
    text: 'Este número mostra quantas pessoas quilombolas moravam dentro dos limites de territórios que tinham alguma delimitação formal reconhecida pelos órgãos competentes e considerada pelo IBGE no Censo 2022. Em outras palavras: são pessoas que se declararam quilombolas e cujo domicílio fica dentro de um desses territórios. O número não representa a quantidade de territórios e não significa, por si só, que a área já tenha sido titulada.',
    href: 'como-ler-o-atlas.html#quilombolas-em-territorios-delimitados'
  },
  populationOutside: {
    title: 'Quilombolas fora de territórios oficialmente delimitados',
    text: 'Este indicador só pode ser explicado com os dados do município selecionado. Feche esta janela e abra novamente o detalhe do município para consultar os valores correspondentes.',
    href: 'como-ler-o-atlas.html#quilombolas-fora-de-territorios-delimitados'
  }
};

function createTechnicalHelpButton(key) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'technical-help-trigger';
  button.dataset.technicalHelp = key;
  button.setAttribute('aria-label', 'Explicação: ' + (TECHNICAL_HELP[key]?.title || 'termo técnico'));
  button.title = 'Ver explicação';
  button.textContent = '?';
  return button;
}

function openTechnicalHelp(key, contextOverride = null) {
  const item = TECHNICAL_HELP[key];
  if (!item) return;
  const ctx = contextOverride || currentMunicipalityContext;
  let description = item.text;
  if (!ctx && (key === 'populationInside' || key === 'populationOutside')) description = 'Abra este indicador a partir do detalhe de um município para visualizar a explicação com os dados correspondentes.';
  if (ctx && (key === 'populationInside' || key === 'populationOutside')) {
    const total = formatNumber(ctx.populationQuilombola);
    const inside = formatNumber(ctx.populationQuilombolaInside);
    const outside = formatNumber(ctx.populationQuilombolaOutside);
    if (key === 'populationInside') {
      description = `No município de ${ctx.name}, o Censo Demográfico 2022 registrou ${total} pessoas quilombolas. Desse total, ${inside} residiam dentro dos limites de territórios oficialmente delimitados considerados pelo IBGE. Esse número conta pessoas que moravam dentro desses limites — não a quantidade de territórios. A delimitação formal também não significa, necessariamente, que o território já tenha sido titulado.`;
    } else {
      description = `No município de ${ctx.name}, o Censo Demográfico 2022 registrou ${total} pessoas quilombolas. Desse total, ${outside} residiam fora dos limites dos territórios oficialmente delimitados considerados pelo IBGE. Essas pessoas também estão incluídas na população quilombola do município; apenas moravam fora desses perímetros. Portanto, estar fora de um território oficialmente delimitado não significa deixar de ser quilombola nem não pertencer a uma comunidade quilombola.`;
    }
  }
  let modal = document.getElementById('technical-help-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'technical-help-modal';
    modal.className = 'technical-help-modal';
    modal.innerHTML = '<div class="technical-help-backdrop" data-help-close></div><section class="technical-help-dialog" role="dialog" aria-modal="true" aria-labelledby="technical-help-title"><button type="button" class="technical-help-close" data-help-close aria-label="Fechar">×</button><span class="technical-help-kicker">REFERÊNCIA TÉCNICA</span><h3 id="technical-help-title"></h3><p class="technical-help-description"></p><a class="technical-help-guide-link" href="#">Consultar explicação completa no Como ler o Atlas <span aria-hidden="true">↗</span></a></section>';
    document.body.append(modal);
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-help-close]')) {
        modal.hidden = true;
        document.body.classList.remove('technical-help-open');
      }
    });
  }
  modal.querySelector('#technical-help-title').textContent = item.title;
  modal.querySelector('.technical-help-description').textContent = description;
  const isPopulationIndicator = key === 'populationInside' || key === 'populationOutside';
  let visualButton = modal.querySelector('.technical-help-visual-button');
  if (isPopulationIndicator) {
    if (!visualButton) {
      visualButton = document.createElement('button');
      visualButton.type = 'button';
      visualButton.className = 'technical-help-visual-button';
      visualButton.innerHTML = '<span>Ver representação gráfica</span><span aria-hidden="true">▧</span>';
      modal.querySelector('.technical-help-description').after(visualButton);
      visualButton.addEventListener('click', () => openTerritoryVisual(ctx));
    }
    visualButton.hidden = false;
  } else if (visualButton) {
    visualButton.hidden = true;
  }
  modal.querySelector('.technical-help-guide-link').href = item.href;
  modal.hidden = false;
  document.body.classList.add('technical-help-open');
  modal.querySelector('.technical-help-close').focus();
}


function openTerritoryVisual(contextOverride = null) {
  const ctx = contextOverride || currentMunicipalityContext || null;
  if (!ctx || ctx.populationQuilombola === undefined || ctx.populationQuilombolaInside === undefined || ctx.populationQuilombolaOutside === undefined) return;
  let modal = document.getElementById('territory-visual-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'territory-visual-modal';
    modal.className = 'territory-visual-modal';
    modal.innerHTML = '<div class="territory-visual-backdrop" data-visual-close></div><section class="territory-visual-dialog" role="dialog" aria-modal="true" aria-labelledby="territory-visual-title"><button type="button" class="territory-visual-close" data-visual-close aria-label="Fechar representação gráfica">×</button><span class="technical-help-kicker">EXEMPLO ILUSTRATIVO</span><h3 id="territory-visual-title">Como a população se distribui no município</h3><p class="territory-visual-intro"></p><div class="technical-help-territory-visual"></div><button type="button" class="territory-visual-return" data-visual-close>Voltar à explicação técnica</button></section>';
    document.body.append(modal);
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-visual-close]')) {
        modal.hidden = true;
        document.body.classList.remove('territory-visual-open');
        document.getElementById('technical-help-modal')?.querySelector('.technical-help-visual-button')?.focus();
      }
    });
  }
  modal.querySelector('.territory-visual-intro').textContent =
    'No município de ' + ctx.name + ', o Censo Demográfico 2022 registrou ' + formatNumber(ctx.populationQuilombola) + ' pessoas quilombolas. Veja como esse total se distribui dentro do próprio município.';
  const visual = modal.querySelector('.technical-help-territory-visual');
  visual.replaceChildren();
  const makeBlock = (className, label, value, note) => {
    const block = document.createElement('div');
    block.className = 'territory-visual-block ' + className;
    const heading = document.createElement('span');
    heading.className = 'territory-visual-label';
    heading.textContent = label;
    const number = document.createElement('strong');
    number.textContent = formatNumber(value);
    const detail = document.createElement('small');
    detail.textContent = note;
    block.append(heading, number, detail);
    return block;
  };
  const outerLabel = document.createElement('div');
  outerLabel.className = 'territory-visual-municipality-label';
  outerLabel.textContent = 'MUNICÍPIO DE ' + String(ctx.name || 'MUNICÍPIO').toLocaleUpperCase('pt-BR');
  const total = document.createElement('div');
  total.className = 'territory-visual-total';
  const totalLabel = document.createElement('span');
  totalLabel.textContent = 'População quilombola no município';
  const totalValue = document.createElement('strong');
  totalValue.textContent = formatNumber(ctx.populationQuilombola);
  total.append(totalLabel, totalValue);
  const inside = makeBlock('territory-visual-inside', 'Dentro de territórios oficialmente delimitados', ctx.populationQuilombolaInside, 'Moram dentro desses limites');
  const outside = makeBlock('territory-visual-outside', 'Fora de territórios oficialmente delimitados', ctx.populationQuilombolaOutside, 'Moram em outras partes do mesmo município');
  const note = document.createElement('p');
  note.className = 'territory-visual-note';
  note.textContent = 'As duas parcelas fazem parte da população quilombola deste município. Estar fora do território delimitado não significa estar fora do município.';
  visual.append(outerLabel, total, inside, outside, note);
  modal.hidden = false;
  document.body.classList.add('territory-visual-open');
  modal.querySelector('.territory-visual-close').focus();
}

function formatNumber(value) {
  if (value === null) return 'Não divulgado';
  if (value === undefined || value === '') return 'A verificar';
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function openMesoregion(name, municipalityCount = null, municipalityFeatures = []) {
  const stats=MESOREGION_QUILOMBOLA_2022[name]; if(!stats)return;
  const content=$('.panel-content');
  content.querySelectorAll('.data-grid,.panel-section,.source-note').forEach(el=>el.style.display='none');
  let regional=content.querySelector('#mesoregion-panel-content');
  if(!regional){regional=document.createElement('section');regional.id='mesoregion-panel-content';regional.className='mesoregion-panel-content';$('#panel-code').insertAdjacentElement('afterend',regional);}
  const polygons = [];
  municipalityFeatures.forEach(feature => {
    const geometry = feature.geometry;
    if (!geometry) return;
    if (geometry.type === 'Polygon') polygons.push(geometry.coordinates);
    else if (geometry.type === 'MultiPolygon') polygons.push(...geometry.coordinates);
  });
  if (polygons.length) {
    renderMunicipalityVignette({
      type: 'Feature',
      properties: { _app_name: name },
      geometry: { type: 'MultiPolygon', coordinates: polygons }
    });
  } else {
    $('#municipality-vignette').replaceChildren();
  }
  $('#panel-region').textContent='PERNAMBUCO · RECORTE TERRITORIAL GEOGRÁFICO';
  $('#panel-title').textContent=name;
  $('#panel-code').textContent='Recorte baseado na divisão regional histórica do IBGE (1989)';
  const fmt=v=>new Intl.NumberFormat('pt-BR').format(v);
  const pct=(stats.total/78864*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'% do total estadual';
  regional.replaceChildren();
  [['População quilombola',fmt(stats.total)],['Participação no total estadual',pct],['Municípios integrantes',String(municipalityCount??'—')]].forEach(([label,value])=>{
    const card=document.createElement('article');card.className='data-card';
    const span=document.createElement('span');span.textContent=label;
    const strong=document.createElement('strong');strong.textContent=value;
    card.append(span,strong);regional.append(card);
  });
  const note=document.createElement('p');note.className='regional-panel-note';
  note.textContent='Agregação dos totais municipais de população quilombola do Censo Demográfico 2022, SIDRA 9578.';
  regional.append(note);

  if (name === 'Agreste Pernambucano') {
    const section = document.createElement('section');
    section.className = 'community-research-block';
    const title = document.createElement('h3');
    title.textContent = 'Levantamento acadêmico de comunidades';
    const total = document.createElement('strong');
    total.className = 'community-research-total';
    total.textContent = String(AGRESTE_COMMUNITY_TOTAL);
    const description = document.createElement('p');
    description.textContent = 'comunidades contabilizadas no levantamento de pesquisa utilizado como referência inicial do atlas. Esse número não corresponde ao total oficial atualizado de comunidades certificadas pela Fundação Cultural Palmares.';
    section.append(title, total, description);

    getAgresteSubregionCounts().forEach(subregion => {
      const group = document.createElement('div');
      group.className = 'community-subregion-group';
      const heading = document.createElement('h4');
      heading.textContent = subregion.name;
      const summary = document.createElement('p');
      summary.textContent = subregion.communityCount + ' comunidades · ' + subregion.municipalityCount + ' municípios';
      const list = document.createElement('ul');
      subregion.municipalities.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item.municipality + ': ' + item.count;
        list.append(li);
      });
      group.append(heading, summary, list);
      section.append(group);
    });

    const source = document.createElement('p');
    source.className = 'community-research-source';
    source.textContent = 'Fonte: ' + AGRESTE_COMMUNITY_SOURCE.institution + '. ' + AGRESTE_COMMUNITY_SOURCE.title + ', ' + AGRESTE_COMMUNITY_SOURCE.section + ', ' + AGRESTE_COMMUNITY_SOURCE.table + ', pp. ' + AGRESTE_COMMUNITY_SOURCE.pages + '. Pesquisa 2022/2023; elaboração: ' + AGRESTE_COMMUNITY_SOURCE.researcher + '.';
    const link = document.createElement('a');
    link.href = AGRESTE_COMMUNITY_SOURCE.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Consultar documento da UFPE';
    section.append(source, link);
    regional.append(section);
  }
  regional.style.display='grid';
  backdrop.hidden=false;requestAnimationFrame(()=>panel.classList.add('open'));panel.setAttribute('aria-hidden','false');
}

// Ficha histórica da comunidade apresentada no e-book, sempre com as fontes.
function createCommunityHistory(history) {
  const section = document.createElement('section');
  section.className = 'community-memory-note community-ebook-history';
  const add = (parent, tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  };
  add(section, 'p', 'community-memory-eyebrow', 'História e memória');
  add(section, 'h3', '', history.community);
  add(section, 'p', 'community-history-theme', history.theme);
  history.sections.forEach(([label, text]) => {
    const paragraph = add(section, 'p');
    add(paragraph, 'strong', '', label + '. ');
    paragraph.append(text);
  });
  const sources = add(section, 'details', 'community-history-sources');
  add(sources, 'summary', '', 'Fontes deste texto');
  const list = add(sources, 'ul');
  history.sources.forEach(source => {
    const link = add(add(list, 'li'), 'a', '', source.label + ' ↗');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  add(section, 'p', 'community-history-credit', 'Texto do e-book: ' + EBOOK_REFERENCE);
  return section;
}

export function openMunicipality(feature) {
  const content=$('.panel-content');
  content.querySelectorAll('.data-grid,.panel-section,.source-note').forEach(el=>el.style.display='');
  const regional=content.querySelector('#mesoregion-panel-content');if(regional)regional.style.display='none';
  const p = feature.properties || {};
  const id = String(p._app_id || feature.id || '');
  const name = p._app_name || 'Município';
  const data = MUNICIPAL_DATA[id] || {};
  currentMunicipalityContext = {
    name,
    populationTotal: data.populationTotal,
    populationQuilombola: data.populationQuilombola,
    populationQuilombolaInside: data.populationQuilombolaInside,
    populationQuilombolaOutside: data.populationQuilombolaOutside
  };

  renderMunicipalityVignette(feature);
  $('#panel-title').textContent = name;
  $('#panel-code').textContent = `Código IBGE: ${p._app_code || 'A confirmar'}`;
  let reportAction = content.querySelector('#municipality-report-action');
  if (!reportAction) {
    reportAction = document.createElement('a');
    reportAction.id = 'municipality-report-action';
    reportAction.className = 'municipality-report-action';
    reportAction.innerHTML = '<span aria-hidden="true">▤</span><span>Gerar relatório deste município</span><span aria-hidden="true">↗</span>';
    $('#panel-code').insertAdjacentElement('afterend', reportAction);
  }
  reportAction.href = 'relatorios.html?tipo=municipal&municipio=' + encodeURIComponent(name) + '&codigo=' + encodeURIComponent(p._app_code || id);
  reportAction.setAttribute('aria-label', 'Abrir a Central de Relatórios com ' + name + ' selecionado');

  $('#population-total').textContent = formatNumber(data.populationTotal);
  $('#population-quilombola').textContent = formatNumber(data.populationQuilombola);
  const insideValue = $('#population-quilombola-inside');
  const outsideValue = $('#population-quilombola-outside');
  insideValue.textContent = formatNumber(data.populationQuilombolaInside);
  outsideValue.textContent = formatNumber(data.populationQuilombolaOutside);
  [insideValue, outsideValue].forEach(valueNode => {
    const card = valueNode.closest('.data-card');
    card.classList.add('data-card-territory-population');

    const label = card.querySelector(':scope > span');
    let labelRow = card.querySelector(':scope > .data-card-label-row');
    if (!labelRow) {
      labelRow = document.createElement('div');
      labelRow.className = 'data-card-label-row';
      label.before(labelRow);
      labelRow.append(label);
    }

    // A legenda e o ícone ficam juntos no rodapé do cartão.
    let footer = card.querySelector(':scope > .data-card-footer');
    if (!footer) {
      footer = document.createElement('div');
      footer.className = 'data-card-footer';
      const caption = card.querySelector(':scope > small');
      if (caption) footer.append(caption);
      card.append(footer);
    }

    footer.querySelector('.technical-help-trigger')?.remove();
    labelRow.querySelector('.technical-help-trigger')?.remove();

    const key = valueNode === insideValue ? 'populationInside' : 'populationOutside';
    const help = createTechnicalHelpButton(key);
    help.textContent = '!';
    help.dataset.municipalityContext = JSON.stringify(currentMunicipalityContext);
    footer.append(help);
  });

  const share = (Number.isFinite(data.populationTotal) && data.populationTotal > 0 &&
    Number.isFinite(data.populationQuilombola))
    ? `${(data.populationQuilombola / data.populationTotal * 100).toLocaleString('pt-BR',{maximumFractionDigits:2})}%`
    : 'A verificar';
  $('#population-share').textContent = share;

  const censusCommunities = data.quilombolaLocalities;
  const declaredNode = $('#communities-declared');
  const localitiesNode = $('#quilombola-localities');
  const listDetails = $('#community-list-details');
  const listNode = $('#community-list');
  const agresteRecord = getAgresteMunicipalityCommunityCount(name);

  declaredNode.textContent = censusCommunities
    ? formatNumber(censusCommunities.communitiesDeclared)
    : 'A verificar';
  localitiesNode.textContent = censusCommunities
    ? formatNumber(censusCommunities.localities)
    : 'A verificar';

  $('#communities-copy').textContent = censusCommunities
    ? 'O Censo Demográfico 2022 identificou, neste município, ' +
      formatNumber(censusCommunities.communitiesDeclared) +
      ' comunidades declaradas associadas a ' +
      formatNumber(censusCommunities.localities) +
      ' localidades quilombolas. A relação abaixo reproduz as denominações registradas na base estadual do IBGE.'
    : 'A Tabela de Resultado 2 do IBGE não apresenta registro para este município. Isso não permite concluir ausência de comunidades quilombolas.';

  listNode.replaceChildren();
  if (censusCommunities?.communities?.length) {
    censusCommunities.communities.forEach(item => {
      const li = document.createElement('li');
      li.className = 'community-record';

      const identity = document.createElement('div');
      identity.className = 'community-record-identity';
      const nameNode = document.createElement('strong');
      nameNode.textContent = item.name || 'Denominação não informada';
      const code = document.createElement('small');
      code.textContent = 'Código IBGE da comunidade: ' + item.id;
      identity.append(nameNode, code);

      const localities = document.createElement('strong');
      localities.className = 'community-record-localities';
      localities.textContent = formatNumber(item.localities);

      const residents = document.createElement('span');
      residents.className = 'community-record-residents';
      residents.textContent = 'ND';

      const residentCell = document.createElement('div');
      residentCell.className = 'community-record-resident-cell';
      residentCell.append(residents, createTechnicalHelpButton('sdi'));

      const localityCell = document.createElement('div');
      localityCell.className = 'community-record-locality-cell';
      localityCell.append(localities, createTechnicalHelpButton('localities'));
      li.append(identity, localityCell, residentCell);
      const fcp = FCP_MATCHES_BY_IBGE_COMMUNITY[id + ':' + item.id] || FCP_BY_IBGE_COMMUNITY[id + ':' + item.id];
      const certification = document.createElement('small');
      certification.className = 'community-record-fcp';
      if (fcp) {
        const isExact = fcp.linkType === 'EXATA_PROCESSO';
        const isMixed = fcp.linkType === 'MISTO';
        const isManual = fcp.linkType === 'NOMINAL_MANUAL';
        const isCertified = fcp.status === 'CERTIFICADA' || fcp.status === 'certificada';
        certification.classList.add(isCertified ? 'is-certified' : 'is-unverified');
        if (isManual) certification.classList.add('is-manual');
        if (isMixed) certification.classList.add('is-mixed');
        if (fcp.linkType === 'VINCULO_NOMINAL_MANUAL') {
          certification.textContent = 'FCP: vínculo nominal manual · situação não inferida';
        } else {
          certification.textContent = 'FCP: ' + (isCertified ? 'certificada' : (fcp.label || 'situação não identificada')) + (fcp.snapshot ? ' · posição ' + fcp.snapshot : '');
          if (isMixed) certification.textContent += ' · vínculo misto no identificador';
        }
        const helpKey = isMixed ? 'mixed' : isManual ? 'manual' : isExact ? 'exact' : 'noMatch';
        const certificationLine = document.createElement('div');
        certificationLine.className = 'community-record-fcp-line';
        certificationLine.append(certification, createTechnicalHelpButton(helpKey));
        li.append(certificationLine);
        if (fcp.fcpName) {
          const fcpName = document.createElement('small');
          fcpName.className = 'community-record-fcp-process';
          fcpName.textContent = 'Denominação na FCP: ' + fcp.fcpName;
          li.append(fcpName);
        }
        const processes = fcp.processes || fcp.processFcp;
        if (processes) {
          const process = document.createElement('small');
          process.className = 'community-record-fcp-process';
          process.textContent = 'Processo(s) FCP: ' + processes;
          li.append(process);
        }
        if (fcp.cdLq) {
          const codes = document.createElement('small');
          codes.className = 'community-record-fcp-process';
          codes.textContent = 'Registro(s) cartográfico(s) associado(s): ' + fcp.cdLq;
          li.append(codes);
        }
        if (isManual || isMixed) {
          const caveat = document.createElement('small');
          caveat.className = 'community-record-fcp-note';
          caveat.textContent = isManual
            ? 'Associação nominal manual; não equivale à correspondência exata por número de processo.'
            : 'O identificador reúne registros com e sem vínculo. Consulte os códigos CD_LQ para distinguir cada ocorrência.';
          li.append(caveat);
        }
      } else {
        certification.classList.add('is-unverified', 'is-no-match');
        certification.textContent = 'FCP: vínculo não identificado nas bases cruzadas (posição 14/04/2025). Isso não significa ausência de certificação.';
        const certificationLine = document.createElement('div');
        certificationLine.className = 'community-record-fcp-line';
        certificationLine.append(certification, createTechnicalHelpButton('noMatch'));
        li.append(certificationLine);
      }
      if (item.territories?.length) {
        const territory = document.createElement('small');
        territory.className = 'community-record-territory';
        territory.textContent = 'Território oficialmente delimitado associado no Censo: ' + item.territories.join('; ');
        li.append(territory);
      }
      listNode.append(li);
    });
    listDetails.hidden = false;
    listDetails.querySelector('summary').textContent =
      'Ver comunidades e indicadores (' + censusCommunities.communities.length + ')';
    $('#community-tags').replaceChildren();
    const sourceTag = document.createElement('a');
    sourceTag.className = 'tag';
    sourceTag.href = data.quilombolaLocalitiesSource?.url || 'https://www.ibge.gov.br/geociencias/organizacao-do-territorio/estrutura-territorial/27385-localidades.html?edicao=40668';
    sourceTag.target = '_blank';
    sourceTag.rel = 'noopener';
    sourceTag.textContent = 'Fonte: IBGE · Censo 2022 ↗';
    $('#community-tags').append(sourceTag);
    const fcpTag = document.createElement('a');
    fcpTag.className = 'tag';
    fcpTag.href = FCP_MATCHES_SOURCE.url;
    fcpTag.target = '_blank';
    fcpTag.rel = 'noopener';
    fcpTag.textContent = 'Fonte: Fundação Cultural Palmares · posição 14/04/2025 ↗';
    $('#community-tags').append(fcpTag);
  } else {
    listDetails.hidden = true;
    $('#community-tags').replaceChildren();
    const pending = document.createElement('span');
    pending.className = 'tag pending';
    pending.textContent = 'Sem registro na Tabela 2';
    $('#community-tags').append(pending);
  }

  content.querySelectorAll('.community-academic-note').forEach(node => node.remove());
  if (agresteRecord) {
    const academicNote = document.createElement('p');
    academicNote.className = 'community-academic-note';
    academicNote.textContent = 'Fonte complementar: o levantamento acadêmico de referência contabiliza ' +
      agresteRecord.count + ' comunidades para este município (' + agresteRecord.subregion +
      '). Esse quantitativo tem origem e metodologia próprias e não deve ser somado aos números do Censo 2022.';
    $('#communities-copy').insertAdjacentElement('afterend', academicNote);
  }
  const normalizePlace = value => String(value || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
  const communityHistory = COMMUNITY_HISTORIES[id];
  $('#history-copy').textContent = communityHistory
    ? 'Conheça uma das comunidades quilombolas deste município.'
    : (data.history || DATA_STATUS.history);

  // Memória comunitária de Poço dos Cavalos (Itacuruba-PE).
  content.querySelectorAll('.community-memory-note').forEach(node => node.remove());
  if (communityHistory) $('#history-copy').insertAdjacentElement('afterend', createCommunityHistory(communityHistory));
  if (normalizePlace(name) === 'itacuruba' || String(id) === '2607406') {
    const memory = document.createElement('section');
    memory.className = 'community-memory-note';
    memory.innerHTML = `
      <p class="community-memory-eyebrow">HISTÓRIA E MEMÓRIA · POÇO DOS CAVALOS</p>
      <h3>Origem do nome</h3>
      <p>Segundo os relatos transmitidos pelos antepassados, o nome Poço dos Cavalos surgiu da existência de uma grande lagoa que nunca secava. Durante os períodos de estiagem, moradores das áreas ribeirinhas levavam seus animais até aquele local para beber água. Essa memória revela a importância dos recursos naturais na organização da vida e na relação histórica da população com o território.</p>
      <p class="community-memory-more"><strong>Conheça mais no e-book:</strong> <em>Quilombos remanescentes em Pernambuco — história, memória, identidade e resistência.</em> <span class="community-memory-placeholder">Link do e-book a ser disponibilizado.</span></p>
      <p class="community-memory-video"><a href="biblioteca-audiovisual.html?municipio=Itacuruba&amp;comunidade=Quilombo+de+Po%C3%A7os+dos+Cavalos" target="_blank" rel="noopener noreferrer">Conheça também o registro audiovisual da comunidade na Biblioteca Audiovisual ↗</a></p>
    `;
    $('#history-copy').insertAdjacentElement('afterend', memory);
  }
  const archiveSection = $('#municipal-archive-section');
  const hasCensusCommunities = Number(censusCommunities?.communitiesDeclared || 0) > 0;
  const hasResearchCommunities = Number(agresteRecord?.count || 0) > 0;
  const hasArchiveRecords = (MUNICIPAL_ARCHIVES[id] || []).length > 0;
  // Comunidades que já possuem registros cadastrados na Biblioteca Visual.
  // O atalho municipal abre o acervo visual já filtrado para a comunidade correspondente.
  const visualCommunityRoutes = [
    { municipality: 'Garanhuns', community: 'Castainho' },
    { municipality: 'Lagoa Grande', community: 'Lambedor' },
    { municipality: 'Olinda', community: 'Nação Xambá' },
    { municipality: 'Sertânia', community: 'Riacho dos Porcos' },
    { municipality: 'Goiana', community: 'Catucá' }
  ];
  const visualRoute = visualCommunityRoutes.find(item => normalizePlace(item.municipality) === normalizePlace(name));
  const visualLibraryLink = archiveSection.querySelector('.archive-visual-library-link');
  if (visualLibraryLink) {
    if (visualRoute) {
      const params = new URLSearchParams({ municipio: visualRoute.municipality, comunidade: visualRoute.community });
      visualLibraryLink.href = 'biblioteca.html?' + params.toString() + '#acervos-comunidades';
      visualLibraryLink.hidden = false;
    } else {
      visualLibraryLink.href = 'biblioteca.html';
      visualLibraryLink.hidden = true;
    }
  }
  const audiovisualRecords = AUDIOVISUAL_RECORDS.filter(record => Boolean(record.community) && (record.municipalityCode ? String(record.municipalityCode) === id : normalizePlace(record.municipality) === normalizePlace(name)));
  const hasAudiovisualRecords = audiovisualRecords.length > 0;
  // O atalho audiovisual abre a comunidade e o registro correspondente, sem reiniciar o carrossel.
  const audiovisualLibraryLink = archiveSection.querySelector('.archive-audiovisual-library-link');
  if (audiovisualLibraryLink) {
    if (hasAudiovisualRecords) {
      const targetRecord = audiovisualRecords[0];
      const params = new URLSearchParams({ municipio: targetRecord.municipality, comunidade: targetRecord.community, registro: targetRecord.id });
      audiovisualLibraryLink.href = 'biblioteca-audiovisual.html?' + params.toString() + '#' + encodeURIComponent(targetRecord.id);
      audiovisualLibraryLink.hidden = false;
    } else {
      audiovisualLibraryLink.href = 'biblioteca-audiovisual.html';
      audiovisualLibraryLink.hidden = true;
    }
  }
  const hasCommunityPresence = hasCensusCommunities || hasResearchCommunities || hasArchiveRecords || hasAudiovisualRecords;
  archiveSection.hidden = !hasCommunityPresence;
  $('#gallery').replaceChildren();
  if (hasCommunityPresence) {
    const records = MUNICIPAL_ARCHIVES[id] || [];
    if (records.length) {
      const archiveGroups = [];
      records.forEach((record, index) => {
        const groupKey = record.type === 'photograph' && record.communityGroup
          ? 'community:' + normalizePlace(record.communityGroup)
          : 'single:' + index;
        let group = archiveGroups.find(item => item.key === groupKey);
        if (!group) { group = { key: groupKey, records: [] }; archiveGroups.push(group); }
        group.records.push(record);
      });
      archiveGroups.forEach(group => {
        if (group.records.length > 1 && group.records.every(item => item.type === 'photograph')) {
          const slides = group.records;
          const article = document.createElement('article');
          article.className = 'archive-record archive-photo-carousel';
          const type = document.createElement('span');
          type.className = 'archive-record-type';
          type.textContent = 'Fotografias da comunidade · ' + (slides[0].communityGroup || 'Acervo comunitário');
          const stage = document.createElement('div');
          stage.className = 'archive-photo-carousel-stage';
          const imageLink = document.createElement('a');
          imageLink.className = 'archive-photo-carousel-image-link';
          imageLink.target = '_blank';
          imageLink.rel = 'noopener noreferrer';
          const image = document.createElement('img');
          image.loading = 'lazy';
          image.decoding = 'async';
          imageLink.append(image);
          const previous = document.createElement('button');
          previous.type = 'button';
          previous.className = 'archive-photo-carousel-arrow is-prev';
          previous.textContent = '‹';
          previous.setAttribute('aria-label', 'Fotografia anterior');
          const next = document.createElement('button');
          next.type = 'button';
          next.className = 'archive-photo-carousel-arrow is-next';
          next.textContent = '›';
          next.setAttribute('aria-label', 'Próxima fotografia');
          const count = document.createElement('span');
          count.className = 'archive-photo-carousel-count';
          count.setAttribute('aria-live', 'polite');
          stage.append(imageLink, previous, next, count);
          const title = document.createElement('h4');
          const description = document.createElement('p');
          const metadata = document.createElement('small');
          const links = document.createElement('div');
          links.className = 'archive-photo-carousel-links';
          const showSlide = index => {
            const record = slides[index];
            image.src = record.thumbnail || record.url || '';
            image.alt = record.title || 'Fotografia da comunidade';
            imageLink.href = record.url || record.sourceUrl || '#';
            title.textContent = [record.communityName || record.community, record.title || 'Registro fotográfico'].filter(Boolean).join(': ');
            description.textContent = record.description || '';
            metadata.textContent = [record.author, record.date, record.source, record.license].filter(Boolean).join(' · ');
            count.textContent = (index + 1) + ' / ' + slides.length;
            links.replaceChildren();
            if (record.sourceUrl) {
              const source = document.createElement('a');
              source.href = record.sourceUrl; source.target = '_blank'; source.rel = 'noopener noreferrer';
              source.textContent = 'Consultar fonte ↗'; links.append(source);
            }
            if (record.libraryUrl) {
              const library = document.createElement('a');
              library.href = record.libraryUrl; library.textContent = 'Ficha completa na Biblioteca Visual ↗'; links.append(library);
            }
            if (record.licenseUrl) {
              const license = document.createElement('a');
              license.href = record.licenseUrl; license.target = '_blank'; license.rel = 'noopener noreferrer';
              license.textContent = 'Condições de uso ↗'; links.append(license);
            }
          };
          let activeIndex = 0;
          previous.addEventListener('click', () => { activeIndex = (activeIndex - 1 + slides.length) % slides.length; showSlide(activeIndex); });
          next.addEventListener('click', () => { activeIndex = (activeIndex + 1) % slides.length; showSlide(activeIndex); });
          article.append(type, stage, title, description, metadata, links);
          showSlide(activeIndex);
          $('#gallery').append(article);
          return;
        }
        const record = group.records[0];
        const article = document.createElement('article');
        article.className = 'archive-record';
        const typeLabels = {
          photograph: 'Fotografia', 'historical-map': 'Mapa de localização geográfica histórica', video: 'Documentário ou vídeo',
          document: 'Documento histórico', oral: 'Registro oral', other: 'Outro registro'
        };
        const category = document.createElement('span');
        category.className = 'archive-record-type';
        category.textContent = typeLabels[record.type] || 'Registro';
        article.append(category);
        if (record.thumbnail || (record.type === 'photograph' && record.url)) {
          const image = document.createElement('img');
          image.src = record.thumbnail || record.url;
          image.alt = record.title || 'Imagem do acervo municipal';
          image.loading = 'lazy';
          if (record.url) {
            const imageLink = document.createElement('a');
            imageLink.className = 'archive-image-link';
            imageLink.href = record.url;
            imageLink.target = '_blank';
            imageLink.rel = 'noopener noreferrer';
            imageLink.setAttribute('aria-label', 'Ampliar imagem: ' + (record.title || 'registro do acervo'));
            imageLink.append(image);
            article.append(imageLink);
          } else {
            article.append(image);
          }
        }
        const title = document.createElement('h4');
        title.textContent = [record.communityName || record.community, record.title || 'Registro sem título'].filter(Boolean).join(': ');
        article.append(title);
        if (record.description) {
          const description = document.createElement('p');
          description.textContent = record.description;
          article.append(description);
        }
        const isHistoricalMap = record.type === 'historical-map';
        if (isHistoricalMap && record.panelReference) {
          const reference = document.createElement('small');
          reference.className = 'archive-panel-reference';
          reference.textContent = record.panelReference;
          article.append(reference);
        }
        const metadata = isHistoricalMap ? [] : [record.author, record.date, record.source, record.license].filter(Boolean);
        if (metadata.length) {
          const details = document.createElement('small');
          details.textContent = metadata.join(' · ');
          article.append(details);
        }
        if (record.url) {
          const link = document.createElement('a');
          link.href = record.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = record.type === 'video' ? 'Assistir ou acessar vídeo ↗' : (isHistoricalMap ? 'Ver imagem original ↗' : 'Acessar registro ↗');
          article.append(link);
        }
        if (record.sourceUrl && !isHistoricalMap) {
          const source = document.createElement('a');
          source.href = record.sourceUrl;
          source.target = '_blank';
          source.rel = 'noopener noreferrer';
          source.textContent = 'Consultar fonte ↗';
          article.append(source);
        }
        if (record.libraryUrl) {
          const licenseInfo = document.createElement('a');
          licenseInfo.className = 'archive-license-info';
          licenseInfo.href = record.libraryUrl;
          licenseInfo.setAttribute('aria-label', 'Consultar autoria, licença e informações completas na Biblioteca Visual');
          licenseInfo.title = 'Consultar ficha documental completa na Biblioteca Visual';
          licenseInfo.textContent = isHistoricalMap ? 'Consultar ficha completa na Biblioteca Visual' : 'Creative Commons';
          article.append(licenseInfo);
        }
        if (record.licenseUrl && !isHistoricalMap) {
          const license = document.createElement('a');
          license.href = record.licenseUrl;
          license.target = '_blank';
          license.rel = 'noopener noreferrer';
          license.textContent = 'Condições de uso ↗';
          article.append(license);
        }
        $('#gallery').append(article);
      });
    } else if (!hasAudiovisualRecords) {
      $('#gallery').innerHTML = '<div class="gallery-empty"><span>▧</span><p>O acervo deste município está em formação. Os registros serão incluídos após identificação das fontes e verificação das condições de uso.</p></div>';
    }
    audiovisualRecords.forEach(record => {
      const article = document.createElement('article');
      article.className = 'archive-record archive-audiovisual-record';
      const type = document.createElement('span');
      type.className = 'archive-record-type';
      type.textContent = 'Produção audiovisual';
      article.append(type);
      const content = document.createElement('div');
      content.className = 'archive-audiovisual-content';
      const imageLink = document.createElement('a');
      imageLink.href = 'biblioteca-audiovisual.html#' + encodeURIComponent(record.id);
      imageLink.className = 'archive-audiovisual-thumbnail-link';
      imageLink.setAttribute('aria-label', 'Abrir ficha audiovisual: ' + record.title);
      const image = document.createElement('img');
      image.src = record.thumbnail;
      image.alt = 'Miniatura oficial do documentário ' + record.title;
      image.loading = 'lazy';
      image.decoding = 'async';
      imageLink.append(image);
      content.append(imageLink);
      const details = document.createElement('div');
      details.className = 'archive-audiovisual-details';
      const title = document.createElement('h4');
      title.textContent = [record.community, record.title].filter(Boolean).join(': ');
      details.append(title);
      const description = document.createElement('p');
      description.textContent = record.description;
      details.append(description);
      const metadata = document.createElement('small');
      metadata.textContent = [record.locality ? 'Localidade: ' + record.locality : null, 'Ano: ' + record.year, record.publicationDate ? 'Publicação: ' + record.publicationDate : null, record.duration ? 'Duração: ' + record.duration : null].filter(Boolean).join(' · ');
      details.append(metadata);
      const link = document.createElement('a');
      link.className = 'archive-audiovisual-record-link';
      link.href = 'biblioteca-audiovisual.html#' + encodeURIComponent(record.id);
      link.textContent = 'Ver na Biblioteca Audiovisual ↗';
      details.append(link);
      content.append(details);
      article.append(content);
      $('#gallery').append(article);
    });
  }

  const populationSource = data.populationTotalSource;
  $('#source-copy').textContent = data.sourceNote ||
    (populationSource
      ? `População municipal: IBGE, Censo Demográfico 2022, SIDRA tabela 4709, variável 93. População quilombola: IBGE, Censo Demográfico 2022, SIDRA tabela 9578, variável Pessoas quilombolas, localização do domicílio. Consulta: 24/11/2026. Nos recortes dentro/fora, “Não divulgado” identifica dado inibido pelo IBGE (X), não zero. Geometria: malha municipal, edição 2025.`
      : 'A geometria vem da Malha Municipal de Pernambuco. Os indicadores demográficos e comunitários são apresentados conforme as respectivas fontes e anos de referência.');
  $('#source-copy').textContent += ' Comunidades declaradas e localidades: IBGE, Censo Demográfico 2022, Localidades Quilombolas, Tabela de Resultado 2 e arquivo vetorial estadual de Pernambuco. A relação nominal reproduz o campo NM_CQ do arquivo; a divergência entre o cabeçalho e o dicionário está documentada na Base Mestra.';
  backdrop.hidden = false;
  requestAnimationFrame(() => panel.classList.add('open'));
  panel.setAttribute('aria-hidden', 'false');
}

export function closePanel() {
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => { backdrop.hidden = true; }, 420);
}

export function initPanel(onClose) {
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-technical-help]');
    if (trigger) {
      let context = null;
      try { context = trigger.dataset.municipalityContext ? JSON.parse(trigger.dataset.municipalityContext) : null; } catch (_) {}
      openTechnicalHelp(trigger.dataset.technicalHelp, context);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const modal = document.getElementById('technical-help-modal');
      if (modal && !modal.hidden) { modal.hidden = true; document.body.classList.remove('technical-help-open'); }
    }
  });
  $('#panel-close').addEventListener('click', onClose);
  backdrop.addEventListener('click', onClose);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const help = document.getElementById('technical-help-modal');
      const visual = document.getElementById('territory-visual-modal');
      if (visual && !visual.hidden) return;
      if (help && !help.hidden) return;
      onClose();
    }
  });
}