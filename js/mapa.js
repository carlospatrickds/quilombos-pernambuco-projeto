import { CONFIG } from './config.js?v=v251';
import { normalizeCollection } from './data.js?v=v251';
import { openMunicipality, openMesoregion } from './panel.js?v=v251';
import { MACROREGIONS_CENSUS_2022 } from '../data/populacao-quilombola-regioes-censo-2022.js';
import { MESOREGION_BY_MUNICIPALITY } from '../data/mesorregioes-municipios.js';
import { MESOREGION_QUILOMBOLA_2022 } from '../data/populacao-quilombola-mesorregioes-censo-2022.js';
import { getAgresteMunicipalityCommunityCount } from '../data/comunidades-agreste.js';
import { QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY } from '../data/localidades-quilombolas-municipais-censo-2022.js';
import { QUILOMBOLA_2022 } from '../data/populacao-quilombola-censo-2022.js';
import { MUNICIPAL_ARCHIVES } from './data.js?v=v251';
import { AUDIOVISUAL_RECORDS } from '../data/biblioteca-audiovisual.js?v=v251';

const SOURCE_ID = 'municipios-pe';
const FILL_ID = 'municipios-fill-3d';
const LINE_ID = 'municipios-lines';

let activeAtlasMapView = 'brasil';

async function fetchGeoJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Falha HTTP ${response.status}`);
  const data = await response.json();
  if (!data.features || !Array.isArray(data.features)) throw new Error('GeoJSON sem coleção de feições válida.');
  return normalizeCollection(data);
}

async function attachMunicipalityNames(collection) {
  const url = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/municipios';
  const response = await fetch(url);
  if (!response.ok) throw new Error(`API de localidades do IBGE respondeu HTTP ${response.status}`);
  const municipalities = await response.json();
  const namesByCode = new Map(municipalities.map(item => [String(item.id).padStart(7, '0'), item.nome]));

  collection.features = collection.features.map(feature => {
    const code = String(feature.properties._app_code || feature.properties._app_id).padStart(7, '0');
    const officialName = namesByCode.get(code);
    feature.properties._app_code = code;
    feature.properties._app_id = code;
    feature.id = code;
    feature.properties._app_name = officialName || feature.properties._app_name || 'Fernando de Noronha / área especial';
    return feature;
  });
  return collection;
}

export async function loadMunicipalities() {
  let collection;
  try {
    collection = await fetchGeoJSON(CONFIG.localGeojsonUrl);
  } catch (localError) {
    console.info('GeoJSON local indisponível; consultando a API oficial do IBGE.', localError);
  }
  if (!collection) {
    try {
      collection = await fetchGeoJSON(CONFIG.geojsonUrl);
    } catch (ibgeError) {
      console.warn('API de malhas do IBGE indisponível; tentando a malha estadual CONDEPE/FIDEM.', ibgeError);
      collection = await fetchGeoJSON(CONFIG.fallbackGeojsonUrl);
    }
  }
  try {
    return await attachMunicipalityNames(collection);
  } catch (nameError) {
    console.warn('Não foi possível consultar os nomes oficiais no serviço de Localidades do IBGE.', nameError);
    return collection;
  }
}

function getDeviceMinZoom() {
  return window.matchMedia('(max-width: 700px)').matches ? CONFIG.mobileMinZoom : CONFIG.minZoom;
}

export function createMap() {
  const deviceMinZoom = getDeviceMinZoom();
  const map = new maplibregl.Map({
    container: 'map',
    style: {
      version: 8,
      // Fonte dos nomes no mapa, servida pelo próprio projeto.
      glyphs: new URL('assets/fontes/', document.baseURI).href + '{fontstack}/{range}.pbf',
      sources: {},
      layers: [{ id: 'background', type: 'background', paint: { 'background-color': CONFIG.colors.background } }]
    },
    center: CONFIG.center,
    zoom: CONFIG.zoom,
    minZoom: deviceMinZoom,
    maxZoom: CONFIG.maxZoom,
    pitch: CONFIG.pitch,
    bearing: CONFIG.bearing,
    antialias: true,
    attributionControl: true
  });
  // Reforça o limite mínimo também pela API, evitando que ajustes de enquadramento o contornem.
  map.setMinZoom(deviceMinZoom);
  map.setMaxZoom(CONFIG.maxZoom);
  map.on('load', () => {
    map.setMinZoom(getDeviceMinZoom());
    map.setMaxZoom(CONFIG.maxZoom);
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 160, unit: 'metric' }), 'bottom-right');
  return map;
}

// ===== Rótulos: um ponto por território =====
// O MapLibre corta os polígonos em blocos e repete o nome em cada bloco. Por isso os nomes
// usam uma fonte própria de pontos, com uma única posição para cada território.
function pointInRings(x, y, rings) {
  let inside = false;
  rings.forEach(ring => {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
  });
  return inside;
}

function squaredDistanceToRings(x, y, rings) {
  let best = Infinity;
  rings.forEach(ring => {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[j], dx = ring[i][0] - ax, dy = ring[i][1] - ay;
      const length = dx * dx + dy * dy;
      const t = length ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
      best = Math.min(best, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2);
    }
  });
  return best;
}

// Ponto interno mais afastado das bordas, no maior polígono do território.
export function getLabelPoint(geometry) {
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates]
    : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
  const area = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + x * ny - nx * y;
  }, 0));
  const rings = [...polygons].sort((a, b) => area(b[0]) - area(a[0]))[0];
  if (!rings) return null;
  const xs = rings[0].map(point => point[0]), ys = rings[0].map(point => point[1]);
  const west = Math.min(...xs), east = Math.max(...xs), south = Math.min(...ys), north = Math.max(...ys);
  const steps = 14;
  let best = null, bestDistance = -1;
  for (let i = 1; i < steps; i++) for (let j = 1; j < steps; j++) {
    const x = west + (east - west) * i / steps, y = south + (north - south) * j / steps;
    if (!pointInRings(x, y, rings)) continue;
    const distance = squaredDistanceToRings(x, y, rings);
    if (distance > bestDistance) { bestDistance = distance; best = [x, y]; }
  }
  return best || [(west + east) / 2, (south + north) / 2];
}

// Estados estreitos do litoral: o nome fica no mar, ao lado da costa, para caberem todos.
const COASTAL_STATE_LABELS = {
  '24': [-34.9, -5.6], '25': [-34.6, -7.0], '26': [-34.6, -8.3], '27': [-35.0, -9.6],
  '28': [-36.2, -11.0], '32': [-39.4, -19.8], '33': [-40.8, -22.6]
};
const STATE_ABBREVIATIONS = {
  11:'RO', 12:'AC', 13:'AM', 14:'RR', 15:'PA', 16:'AP', 17:'TO', 21:'MA', 22:'PI', 23:'CE', 24:'RN', 25:'PB',
  26:'PE', 27:'AL', 28:'SE', 29:'BA', 31:'MG', 32:'ES', 33:'RJ', 35:'SP', 41:'PR', 42:'SC', 43:'RS',
  50:'MS', 51:'MT', 52:'GO', 53:'DF'
};
// Abaixo deste zoom (Brasil inteiro na tela), os estados aparecem pela sigla.
const STATE_ABBREVIATION_MAX_ZOOM = 3.2;

export function buildLabelPoints(geojson, coastal = {}) {
  return { type: 'FeatureCollection', features: geojson.features.map(feature => {
    const code = feature.properties._app_code;
    const coordinates = coastal[code] || getLabelPoint(feature.geometry);
    if (!coordinates) return null;
    return { type: 'Feature', geometry: { type: 'Point', coordinates }, properties: {
      ...feature.properties, _short: STATE_ABBREVIATIONS[code] || '', _anchor: coastal[code] ? 'left' : 'center'
    } };
  }).filter(Boolean) };
}

// Fernando de Noronha (2605459) fica a mais de 500 km da costa. Fora do enquadramento
// inicial, ele não encolhe o mapa; continua visível ao arrastar ou afastar.
export function isMainlandMunicipality(feature) {
  const properties = feature.properties || {};
  return String(properties._app_code || properties.codarea || '') !== '2605459';
}

export function addMunicipalLayer(map, geojson) {
  map.addSource(SOURCE_ID, { type: 'geojson', data: geojson, promoteId: '_app_id' });
  map.addLayer({
    id: FILL_ID, type: 'fill-extrusion', source: SOURCE_ID,
    paint: {
      'fill-extrusion-color': [
        'case', ['boolean', ['feature-state', 'selected'], false],
        CONFIG.colors.selected,
        ['boolean', ['feature-state', 'hover'], false], '#a98668',
        ['coalesce', ['get', '_meso_color'], CONFIG.colors.fill]
      ],
      'fill-extrusion-height': [
        'case', ['boolean', ['feature-state', 'selected'], false],
        CONFIG.extrusion.selected,
        ['boolean', ['feature-state', 'hover'], false], 18,
        CONFIG.extrusion.normal
      ],
      'fill-extrusion-base': CONFIG.extrusion.base,
      'fill-extrusion-opacity': 0.96,
      'fill-extrusion-vertical-gradient': true
    }
  });
  // Divisas municipais finas e discretas, conforme a referência visual editorial.
  map.addLayer({
    id: LINE_ID, type: 'line', source: SOURCE_ID,
    paint: {
      'line-color': '#B49A80',
      'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.65, 6, 0.85, 8, 1.05, 10, 1.25],
      'line-opacity': 0.82,
      'line-blur': 0
    }
  });
  map.addSource('municipios-rotulos', { type: 'geojson', data: buildLabelPoints(geojson) });
  map.addLayer({
    id: 'municipios-labels', type: 'symbol', source: 'municipios-rotulos',
    minzoom: 7.1,
    layout: {
      'text-field': ['get', '_app_name'],
      'text-font': ['open-sans-regular'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 7, 8, 9, 11],
      'text-max-width': 8,
      'text-allow-overlap': false,
      'text-ignore-placement': false
    },
    paint: {
      'text-color': '#f0dfca',
      'text-halo-color': '#211914',
      'text-halo-width': 1.4,
      'text-opacity': 0.95
    }
  });
  map.setLight({ anchor: 'viewport', color: '#fff0dc', intensity: 0.48, position: [1.2, 160, 70] });

  // Enquadra todo o território de Pernambuco automaticamente.
  const bounds = new maplibregl.LngLatBounds();
  const extendCoordinates = (coordinates) => {
    if (typeof coordinates[0] === 'number') bounds.extend(coordinates);
    else coordinates.forEach(extendCoordinates);
  };
  geojson.features.filter(isMainlandMunicipality).forEach(feature => extendCoordinates(feature.geometry.coordinates));
  if (!bounds.isEmpty()) {
    map.fitBounds(bounds, {
      padding: { top: 65, right: 65, bottom: 65, left: 65 },
      duration: 0,
      maxZoom: CONFIG.maxZoom,
      minZoom: getDeviceMinZoom(),
      pitch: CONFIG.pitch,
      bearing: CONFIG.bearing
    });

  }
}

// Atribui a cada município a cor correspondente ao total quilombola do recorte territorial.
export function applyMesorregionColors(geojson) {
  const counts={};
  geojson.features.forEach(feature=>{
    const code=String(feature.properties._app_code||feature.properties._app_id||'');
    const region=MESOREGION_BY_MUNICIPALITY[code];
    const stats=region?MESOREGION_QUILOMBOLA_2022[region]:null;
    feature.properties._mesoregion=region||'';
    const municipalityCode=String(feature.properties._app_code||feature.properties._app_id||'').padStart(7,'0');
    const ibgeRecord=QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY[municipalityCode]||null;
    const populationRecord=QUILOMBOLA_2022[municipalityCode]||null;
    feature.properties._quilombola_population=populationRecord?.[0] ?? null;
    const academicRecord=getAgresteMunicipalityCommunityCount(feature.properties._app_name);
    feature.properties._community_count=ibgeRecord?.communitiesDeclared ?? academicRecord?.count ?? null;
    feature.properties._population_without_community =
      Number.isFinite(feature.properties._quilombola_population) && feature.properties._quilombola_population > 0 &&
      !(Number.isFinite(feature.properties._community_count) && feature.properties._community_count > 0);
    feature.properties._community_source=ibgeRecord
      ? 'IBGE · Censo 2022'
      : academicRecord ? 'Levantamento acadêmico · UFPE' : '';
    feature.properties._community_subregion=academicRecord?.subregion ?? '';
    feature.properties._meso_color=stats?.color||'#D9CFC0';
    feature.properties._meso_total=stats?.total??-1;
  });
  Object.entries(MESOREGION_QUILOMBOLA_2022).forEach(([name])=>{
    counts[name]=geojson.features.filter(f=>f.properties._mesoregion===name).length;
  });
  console.info('Cores regionais aplicadas aos municípios:',counts);
  return geojson;
}


// Gera pontos representativos a partir da malha municipal existente.
 // Os pontos indicam municípios com registros, não a localização exata das comunidades.
function getRingCentroid(ring) {
  let area2=0, cx=0, cy=0;
  for(let i=0;i<ring.length-1;i++){
    const [x1,y1]=ring[i], [x2,y2]=ring[i+1];
    const cross=x1*y2-x2*y1;
    area2+=cross; cx+=(x1+x2)*cross; cy+=(y1+y2)*cross;
  }
  if(Math.abs(area2)<1e-12)return null;
  return [cx/(3*area2),cy/(3*area2)];
}
function getMunicipalityRepresentativePoint(geometry) {
  const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
  let best=null,bestArea=-1;
  polygons.forEach(polygon=>{
    const ring=polygon[0]; if(!ring?.length)return;
    const point=getRingCentroid(ring); if(!point)return;
    let area=0;
    for(let i=0;i<ring.length-1;i++)area+=ring[i][0]*ring[i+1][1]-ring[i+1][0]*ring[i][1];
    area=Math.abs(area);
    if(area>bestArea){bestArea=area;best=point;}
  });
  return best;
}
export function addCommunityPointLayer(map, geojson) {
  const sourceId='quilombola-community-points';
  const layerId='quilombola-community-circles';
  if(map.getLayer(layerId))map.removeLayer(layerId);
  if(map.getSource(sourceId))map.removeSource(sourceId);
  const features=geojson.features.filter(feature=>Number.isFinite(feature.properties?._community_count)&&feature.properties._community_count>0)
    .map(feature=>{
      const coordinates=getMunicipalityRepresentativePoint(feature.geometry);
      if(!coordinates)return null;
      return {type:'Feature',properties:{
        municipality:feature.properties._app_name,
        count:feature.properties._community_count,
        subregion:feature.properties._community_subregion,
        source:feature.properties._community_source
      },geometry:{type:'Point',coordinates}};
    }).filter(Boolean);
  map.addSource(sourceId,{type:'geojson',data:{type:'FeatureCollection',features}});

  map.addLayer({
    id:layerId,type:'circle',source:sourceId,
    layout:{visibility:'none'},
    paint:{
      'circle-radius':['interpolate',['linear'],['get','count'],1,5,3,7,6,10,11,14],
      'circle-color':'#C94F2D',
      'circle-opacity':0.9,
      'circle-stroke-color':'#FFF8ED',
      'circle-stroke-width':1.5
    }
  });
  return features.length;
}

// Municípios com população quilombola registrada, mas sem comunidade identificada.
export function addPopulationOnlyPointLayer(map, geojson) {
  const sourceId='quilombola-population-only-points';
  const layerId='quilombola-population-only-circles';
  if(map.getLayer(layerId))map.removeLayer(layerId);
  if(map.getSource(sourceId))map.removeSource(sourceId);
  const features=geojson.features.filter(feature=>feature.properties?._population_without_community===true)
    .map(feature=>{
      const coordinates=getMunicipalityRepresentativePoint(feature.geometry);
      if(!coordinates)return null;
      return {type:'Feature',properties:{
        municipality:feature.properties._app_name,
        population:feature.properties._quilombola_population
      },geometry:{type:'Point',coordinates}};
    }).filter(Boolean);
  map.addSource(sourceId,{type:'geojson',data:{type:'FeatureCollection',features}});
  map.addLayer({id:layerId,type:'circle',source:sourceId,layout:{visibility:'none'},
    paint:{'circle-radius':7,'circle-color':'#66734C','circle-opacity':0.96,
      'circle-stroke-color':'#FFF8ED','circle-stroke-width':2}});
  return features.length;
}

// Camada temática opcional: destaca somente municípios com quantitativo documentado.
 // Os demais permanecem sem classificação; ausência de registro não equivale a zero.
export function setPopulationOnlyLayer(map, enabled, mode='municipios') {
  const layer='quilombola-population-only-circles';
  if(map.getLayer(layer)) map.setLayoutProperty(layer,'visibility',enabled && mode==='municipios'?'visible':'none');
}

export function setCommunityLayer(map, enabled, mode='municipios') {
  if (map.getLayer(FILL_ID)) {
    map.setPaintProperty(FILL_ID, 'fill-extrusion-color', [
      'case',
      ['boolean', ['feature-state', 'selected'], false], CONFIG.colors.selected,
      ['boolean', ['feature-state', 'hover'], false], '#a98668',
      enabled && mode==='municipios' ? ['>', ['coalesce', ['get', '_community_count'], 0], 0] : false, '#D66A32',
      ['coalesce', ['get', '_meso_color'], CONFIG.colors.fill]
    ]);
  }
  const circles='quilombola-community-circles';
  if(map.getLayer(circles))map.setLayoutProperty(circles,'visibility',enabled&&mode==='subregioes'?'visible':'none');
}

export function setPernambucoMapMode(map, mode) {
  const subregions = mode === 'subregioes';
  // O controle temático permanece disponível nos dois modos de Pernambuco.
  const communityControl = document.querySelector('#community-layer-control');
  if (communityControl) communityControl.hidden = false;
  if (map.getLayer('municipios-lines')) map.setLayoutProperty('municipios-lines','visibility',subregions?'none':'visible');
  if (map.getLayer('municipios-labels')) map.setLayoutProperty('municipios-labels','visibility',subregions?'none':'visible');

  const mesh = document.querySelector('#map-mesh-label');
  if (mesh) mesh.textContent = subregions ? 'RECORTES TERRITORIAIS DE PERNAMBUCO' : 'MALHA MUNICIPAL';

  const legend = document.querySelector('#mesoregion-legend');
  if (legend) legend.style.display = subregions ? 'flex' : 'none';
  if (map.getLayer('mesoregion-boundaries-line')) map.setLayoutProperty('mesoregion-boundaries-line','visibility',subregions?'visible':'none');

  document.querySelectorAll('.map-footer .legend').forEach((item,index)=>{
    item.style.display='flex';
    item.lastChild.textContent=subregions
      ? (index===0?'Recorte territorial':'Recorte territorial selecionado')
      : (index===0?'Município':'Município selecionado');
  });

  const hint = document.querySelector('#map-selection-hint');
  if (hint) hint.textContent = subregions
    ? 'Passe o cursor e selecione um recorte territorial'
    : 'Passe o cursor e selecione um município';
}

// Camada de Pernambuco dentro do mapa do Nordeste: alterna leitura municipal e de recorte territorial.
export function addPernambucoNortheastOverlay(map, geojson) {
  if (!map.getSource('municipios-pe')) throw new Error('A malha municipal de Pernambuco ainda não foi carregada.');
  map.addLayer({
    id:'ne-pe-municipios-fill',type:'fill',source:SOURCE_ID,
    paint:{'fill-color':['coalesce',['get','_meso_color'],'#D9CFC0'],'fill-opacity':0.98}
  });
  map.addLayer({
    id:'ne-pe-municipios-lines',type:'line',source:SOURCE_ID,
    paint:{'line-color':'#B49A80','line-width':0.65,'line-opacity':0.8}
  });
  map.addLayer({
    id:'ne-pe-outline',type:'line',source:'estados-br',
    filter:['==',['get','_app_code'],'26'],
    paint:{'line-color':'#F3EBDD','line-width':1.8,'line-opacity':1}
  });
  // Nesta escala, Pernambuco é selecionado como Unidade da Federação.
  // A sobreposição de recorte territorial é somente visual; o clique exibe o total estadual.
  map.setLayoutProperty('ne-pe-municipios-fill','visibility','none');
  map.setLayoutProperty('ne-pe-municipios-lines','visibility','none');
  map.setLayoutProperty('ne-pe-outline','visibility','none');
}

export function setNortheastPeMode(map, mode) {
  const subregions=mode==='subregioes';
  const visible=mode==='off'?'none':'visible';
  ['ne-pe-municipios-fill','ne-pe-municipios-lines','ne-pe-outline'].forEach(id=>{
    if(map.getLayer(id))map.setLayoutProperty(id,'visibility',visible);
  });
  if(map.getLayer('ne-pe-municipios-lines'))map.setLayoutProperty('ne-pe-municipios-lines','visibility',mode==='off'||subregions?'none':'visible');
  const hint=document.querySelector('#map-selection-hint');
  if(hint&&mode!=='off')hint.textContent=subregions?'Selecione um recorte territorial de Pernambuco para obter dados':'Selecione um município de Pernambuco para obter dados';
  const mesh=document.querySelector('#map-mesh-label');
  if(mesh&&mode!=='off')mesh.textContent=subregions?'RECORTES TERRITORIAIS DE PERNAMBUCO':'MALHA MUNICIPAL DE PERNAMBUCO';
  const legend=document.querySelector('#mesoregion-legend');
  if(legend)legend.style.display=mode==='off'?'none':'flex';
}

// Legenda com quantitativos reais; as divisas municipais permanecem finas e discretas.
function buildMesorregionBoundaryGeoJSON(geojson) {
  const edges = new Map();
  const keyPoint = point => point.map(value => Number(value).toFixed(6)).join(',');
  const addRing = (ring, region) => {
    for (let i=0;i<ring.length-1;i++) {
      const a=ring[i], b=ring[i+1];
      const ka=keyPoint(a), kb=keyPoint(b);
      const key=ka<kb ? ka+'|'+kb : kb+'|'+ka;
      if(!edges.has(key)) edges.set(key,[]);
      edges.get(key).push({region,coordinates:[a,b]});
    }
  };
  const walkGeometry = (geometry, region) => {
    if(!geometry)return;
    const walkCoordinates = coords => {
      if(!Array.isArray(coords)||!coords.length)return;
      if(typeof coords[0][0]==='number') addRing(coords,region);
      else coords.forEach(walkCoordinates);
    };
    walkCoordinates(geometry.coordinates);
  };
  geojson.features.forEach(feature=>walkGeometry(feature.geometry,feature.properties._mesoregion));
  const features=[];
  edges.forEach(occurrences=>{
    const regions=new Set(occurrences.map(item=>item.region).filter(Boolean));
    if(regions.size>1) {
      const segment=occurrences[0].coordinates;
      features.push({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:segment}});
    }
  });
  return {type:'FeatureCollection',features};
}

export function addMesorregionBoundaries(map, geojson) {
  const boundarySource='mesoregion-boundaries';
  const boundaryLayer='mesoregion-boundaries-line';
  if(map.getLayer(boundaryLayer))map.removeLayer(boundaryLayer);
  if(map.getSource(boundarySource))map.removeSource(boundarySource);
  const boundaries=buildMesorregionBoundaryGeoJSON(geojson);
  map.addSource(boundarySource,{type:'geojson',data:boundaries});
  map.addLayer({
    id:boundaryLayer,type:'line',source:boundarySource,
    layout:{visibility:'none'},
    paint:{
      'line-color':'#FFFDF8',
      'line-width':['interpolate',['linear'],['zoom'],5,1.1,7,1.45,9,1.8],
      'line-opacity':0.94,
      'line-blur':0.15
    }
  });

  const existing=document.querySelector('#mesoregion-legend');
  if(existing) existing.remove();
  const legend=document.createElement('section');
  legend.id='mesoregion-legend';
  legend.className='mesoregion-legend';
  const heading=document.createElement('strong');
  heading.textContent='População quilombola por recorte territorial';
  legend.append(heading);
  Object.entries(MESOREGION_QUILOMBOLA_2022).sort((a,b)=>a[1].rank-b[1].rank).forEach(([name,stats])=>{
    const item=document.createElement('div');item.className='mesoregion-legend-item';
    const swatch=document.createElement('span');swatch.className='mesoregion-swatch';swatch.style.backgroundColor=stats.color;
    const value=document.createElement('strong');value.className='mesoregion-value';value.textContent=new Intl.NumberFormat('pt-BR').format(stats.total);
    const separator=document.createElement('span');separator.className='mesoregion-separator';separator.textContent='|';
    const label=document.createElement('span');label.className='mesoregion-name';label.textContent=name;
    item.append(swatch,value,separator,label);legend.append(item);
  });
  const note=document.createElement('small');note.textContent='Pessoas · Censo 2022 · IBGE, SIDRA 9578';legend.append(note);
  const footer=document.querySelector('.map-footer');if(footer)footer.insertAdjacentElement('afterend',legend);
  return boundaries.features.length;
}

function getFeatureByName(geojson, value) {
  const normalized = value.trim().toLocaleLowerCase('pt-BR');
  return geojson.features.find(f => (f.properties._app_name || '').toLocaleLowerCase('pt-BR') === normalized);
}

export function bindMapInteractions(map, geojson, options = {}) {
  let selectedId = null;
  let selectedIds = [];
  let selectedCommunitySearch = null;
  let selectedCommunityMunicipalityId = null;
  let hoveredId = null;
  let hoverPopup = null;
  let lastTouchKey = null;
  let lastTouchAt = 0;
  const getMode = options.getMode || (() => 'municipios');
  const isTooltipEnabled = options.isTooltipEnabled || (() => true);
  const isCommunityLayerEnabled = options.isCommunityLayerEnabled || (() => false);
  const isTouchDevice = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const CIRCLE_LAYER = 'quilombola-community-circles';
  const POPULATION_LAYER = 'quilombola-population-only-circles';

  function resolveMunicipality(feature) {
    const props=feature?.properties||{};
    if(props.municipality) return geojson.features.find(item=>item.properties?._app_name===props.municipality)||null;
    const code=String(props._app_id??props._app_code??feature?.id??'');
    return geojson.features.find(item=>String(item.properties?._app_id??item.id??'')===code)||null;
  }

  function selectFeature(feature, forceMunicipality=false, searchedCommunityName=null) {
    const sourceFeature=resolveMunicipality(feature)||feature;
    selectedCommunitySearch = searchedCommunityName || null;
    selectedCommunityMunicipalityId = searchedCommunityName ? String(sourceFeature.properties?._app_id || sourceFeature.id || '') : null;
    const mode=forceMunicipality?'municipios':getMode();
    if(mode==='subregioes'){
      const region=sourceFeature.properties?._mesoregion;
      if(!region)return;
      selectedIds.forEach(id=>map.setFeatureState({source:SOURCE_ID,id},{selected:false}));
      selectedId=null;
      const members=geojson.features.filter(item=>item.properties._mesoregion===region&&item.geometry);
      selectedIds=members.map(item=>String(item.properties._app_id));
      selectedIds.forEach(id=>map.setFeatureState({source:SOURCE_ID,id},{selected:true}));
      openMesoregion(region,members.length,members);
      return;
    }
    const id=String(sourceFeature.properties._app_id);
    const municipalityName=sourceFeature.properties._app_name || sourceFeature.properties.municipality || 'Município';
    const communityCount=Number(sourceFeature.properties._community_count);
    const quilombolaPopulation=Number(sourceFeature.properties._quilombola_population);
    window.dispatchEvent(new CustomEvent('atlas:map-item-selected', {
      detail: {
        kind: 'municipality',
        name: municipalityName,
        code: id,
        population: quilombolaPopulation,
        communityCount,
        communitySource: sourceFeature.properties._community_source || '',
        hasCommunity: Number.isFinite(communityCount) && communityCount > 0,
        hasQuilombolaPopulation: Number.isFinite(quilombolaPopulation) && quilombolaPopulation > 0,
        communityName: searchedCommunityName || null,
        view: activeAtlasMapView
      }
    }));
    selectedIds.forEach(old=>map.setFeatureState({source:SOURCE_ID,id:old},{selected:false}));
    selectedIds=[id];
    if(selectedId!==null)map.setFeatureState({source:SOURCE_ID,id:selectedId},{selected:false});
    selectedId=id;
    map.setFeatureState({source:SOURCE_ID,id},{selected:true});
    openMunicipality(sourceFeature);
  }

  const normalizeCommunityLabel = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/^(comunidade quilombola|comunidade|quilombo de|quilombo)\s+/,'').replace(/[^a-z0-9]+/g,' ').trim();
  function communityHasName(names, communityName) {
    const target = normalizeCommunityLabel(communityName);
    return Boolean(target) && names.filter(Boolean).some(value => {
      const candidate = normalizeCommunityLabel(value);
      return candidate === target || (candidate.length >= 7 && target.length >= 7 && (candidate.includes(target) || target.includes(candidate)));
    });
  }
  function getCommunityIndicators(municipalityCode, communityName) {
    const archives = MUNICIPAL_ARCHIVES[String(municipalityCode)] || [];
    const visual = archives.some(item => item.type === 'photograph' && communityHasName([item.communityName,item.communityGroup,item.title],communityName));
    const audiovisual = AUDIOVISUAL_RECORDS.some(item => String(item.municipalityCode || '') === String(municipalityCode) && communityHasName([item.community,item.title,...(item.communityAliases || [])],communityName));
    const normalized = normalizeCommunityLabel(communityName);
    const history = String(municipalityCode) === '2607406' && normalized.includes('poco dos cavalos');
    return { audiovisual, visual, history };
  }
  function appendCommunityIndicatorDots(host, indicators) {
    const dots = document.createElement('span');
    dots.className = 'atlas-community-indicator-dots';
    [
      ['audiovisual','Registro audiovisual','#587447'],
      ['visual','Registro visual','#B8793D'],
      ['history','História e memória','#783F32']
    ].forEach(([key,label,color]) => {
      const dot = document.createElement('i');
      dot.className = 'atlas-community-indicator-dot ' + (indicators[key] ? 'is-available' : 'is-unavailable');
      dot.style.setProperty('--indicator-color',color);
      dot.setAttribute('role','img');
      dot.setAttribute('aria-label',label + (indicators[key] ? ': disponível' : ': ainda não catalogado'));
      dot.title = label + (indicators[key] ? '' : ' — ainda não catalogado');
      dots.append(dot);
    });
    host.append(dots);
  }

  function getTooltipParts(feature, forceMunicipality=false) {
    const props=feature?.properties||{};
    const isMunicipality=forceMunicipality||Boolean(props.municipality)||getMode()==='municipios';
    const name=props.municipality||props._app_name||props._mesoregion||'Território';
    const count=Number.isFinite(props.count)?props.count:props._community_count;
    const source=props.source||props._community_source||'';
    return {name,isMunicipality,count,source};
  }

  function showFeatureTooltip(feature,lngLat,{withButton=false,forceMunicipality=false}={}) {
    const {name,isMunicipality,count,source}=getTooltipParts(feature,forceMunicipality);
    const content=document.createElement('div');
    content.className='atlas-feature-tooltip';
    const title=document.createElement('strong');
    title.textContent=name;
    content.append(title);
    const featureCode = String(feature?.properties?._app_id || feature?.properties?._app_code || feature?.id || '');
    if (selectedCommunitySearch && selectedCommunityMunicipalityId === featureCode) {
      const communityLabel = document.createElement('div');
      communityLabel.className = 'atlas-community-tooltip-label';
      const communityName = document.createElement('strong');
      communityName.textContent = selectedCommunitySearch;
      communityLabel.append(communityName);
      appendCommunityIndicatorDots(communityLabel,getCommunityIndicators(featureCode,selectedCommunitySearch));
      content.append(communityLabel);
    }
    if(isMunicipality&&isCommunityLayerEnabled()&&Number.isFinite(count)){
      const quantity=document.createElement('span');
      quantity.textContent=count+' comunidades · '+source;
      content.append(quantity);
    }
    if(withButton){
      const button=document.createElement('button');
      button.type='button';
      button.className='atlas-tooltip-action';
      button.textContent='Abrir painel lateral';
      button.addEventListener('click',event=>{
        event.stopPropagation();
        if(hoverPopup){hoverPopup.remove();hoverPopup=null;}
        selectFeature(feature,forceMunicipality);
        lastTouchKey=null;
      });
      content.append(button);
    }
    if(!hoverPopup)hoverPopup=new maplibregl.Popup({closeButton:true,closeOnClick:false,offset:22,className:withButton?'map-hover-tooltip map-hover-tooltip-actionable':'map-hover-tooltip map-hover-tooltip-static',maxWidth:'260px'});
    hoverPopup.setLngLat(lngLat).setDOMContent(content).addTo(map);
  }

  function featureKey(feature,forceMunicipality=false){
    const p=feature?.properties||{};
    return String(p.municipality||p._app_id||p._app_code||p._mesoregion||p._app_name||'');
  }

  function handleFeatureClick(feature,lngLat,forceMunicipality=false){
    if(!feature)return;
    if(!isTouchDevice()||!isTooltipEnabled()){
      if(hoverPopup){hoverPopup.remove();hoverPopup=null;}
      selectFeature(feature,forceMunicipality);
      return;
    }
    const key=featureKey(feature,forceMunicipality);
    const now=Date.now();
    if(lastTouchKey===key&&now-lastTouchAt<2800){
      if(hoverPopup){hoverPopup.remove();hoverPopup=null;}
      selectFeature(feature,forceMunicipality);
      lastTouchKey=null;
      lastTouchAt=0;
      return;
    }
    lastTouchKey=key;
    lastTouchAt=now;
    showFeatureTooltip(feature,lngLat,{withButton:true,forceMunicipality});
  }

  function handleHover(feature,lngLat,forceMunicipality=false){
    if(isTouchDevice()||!isTooltipEnabled()){
      if(hoverPopup){hoverPopup.remove();hoverPopup=null;}
      return;
    }
    showFeatureTooltip(feature,lngLat,{forceMunicipality});
  }

  map.on('mousemove',FILL_ID,event=>{
    map.getCanvas().style.cursor='pointer';
    const feature=event.features?.[0];if(!feature)return;
    if(getMode()==='subregioes'){
      if(hoveredId&&hoveredId!==selectedId)map.setFeatureState({source:SOURCE_ID,id:hoveredId},{hover:false});
      hoveredId=null;
      return;
    }
    const id=String(feature.properties._app_id);
    if(hoveredId&&hoveredId!==selectedId)map.setFeatureState({source:SOURCE_ID,id:hoveredId},{hover:false});
    hoveredId=id;
    if(id!==selectedId)map.setFeatureState({source:SOURCE_ID,id},{hover:true});
  });
  map.on('mousemove',FILL_ID,event=>{
    // Na visualização por recortes territoriais, as etiquetas pertencem somente às bolhas proporcionais.
    if(getMode()==='subregioes')return;
    const feature=event.features?.[0];if(feature)handleHover(feature,event.lngLat);
  });
  map.on('mousemove',POPULATION_LAYER,event=>{
    const feature=event.features?.[0];if(feature)handleHover(feature,event.lngLat,true);
    map.getCanvas().style.cursor='pointer';
  });
  map.on('mouseleave',POPULATION_LAYER,()=>{
    if(hoverPopup&&!isTouchDevice()){hoverPopup.remove();hoverPopup=null;}
  });
  map.on('mousemove',CIRCLE_LAYER,event=>{
    const feature=event.features?.[0];if(feature)handleHover(feature,event.lngLat,true);
    map.getCanvas().style.cursor='pointer';
  });
  map.on('mouseleave',FILL_ID,()=>{
    if(hoverPopup&&!isTouchDevice()){hoverPopup.remove();hoverPopup=null;}
    map.getCanvas().style.cursor='';
    if(hoveredId&&hoveredId!==selectedId)map.setFeatureState({source:SOURCE_ID,id:hoveredId},{hover:false});
    hoveredId=null;
  });
  map.on('mouseleave',CIRCLE_LAYER,()=>{
    if(hoverPopup&&!isTouchDevice()){hoverPopup.remove();hoverPopup=null;}
  });

  map.on('click',event=>{
    const activeLayers=getMode()==='subregioes'?[CIRCLE_LAYER]:[CIRCLE_LAYER,POPULATION_LAYER,FILL_ID];
    const hits=map.queryRenderedFeatures(event.point,{layers:activeLayers.filter(id=>map.getLayer(id))});
    if(!hits.length)return;
    const bubble=hits.find(item=>item.layer?.id===CIRCLE_LAYER||item.layer?.id===POPULATION_LAYER);
    const feature=bubble||(getMode()==='municipios'?hits.find(item=>item.layer?.id===FILL_ID):null);
    if(feature)handleFeatureClick(feature,event.lngLat,Boolean(bubble));
  });

  // Abre a comunidade pedida pelo roteiro da Zundara, mesmo que o pedido chegue antes do mapa.
  function openRequestedCommunity() {
    const request = window.atlasPendingCommunity;
    const feature = request && geojson.features.find(item => String(item.properties._app_code || item.properties._app_id).padStart(7,'0') === request.code);
    if (!feature) return;
    window.atlasPendingCommunity = null;
    options.onCommunitySearchSelect?.(feature, request.name);
    selectFeature(feature, true, request.name);
    const content = document.querySelector('#municipio-panel');
    const history = request.history && content?.querySelector('.community-ebook-history');
    if (content) content.scrollTop = history ? history.getBoundingClientRect().top - content.getBoundingClientRect().top - 20 : 0;
  }
  window.addEventListener('atlas:open-community', openRequestedCommunity);
  window.setTimeout(openRequestedCommunity, 700);

  const search = document.querySelector('#municipio-search');
  const suggestions = document.querySelector('#search-suggestions');
  let matches = [];
  let active = -1;
  const normalizeSearch = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  function chooseSearchMatch(match) {
    if(!match)return;
    suggestions.hidden=true;
    if(match.kind==='community'){
      search.value=match.name;
      options.onCommunitySearchSelect?.(match.feature,match.name);
      selectFeature(match.feature,true,match.name);
    } else {
      search.value=match.feature.properties._app_name;
      selectFeature(match.feature,true);
    }
  }
  function showSuggestions(value) {
    const q=normalizeSearch(value);
    suggestions.innerHTML='';
    if(!q){suggestions.hidden=true;matches=[];return;}
    const municipalityMatches=geojson.features
      .filter(feature=>normalizeSearch(feature.properties._app_name).includes(q))
      .map(feature=>({kind:'municipality',feature,name:feature.properties._app_name,municipality:feature.properties._app_name}));
    const communityMatches=[];
    Object.entries(QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY).forEach(([code,record])=>{
      const feature=geojson.features.find(item=>String(item.properties._app_code||item.properties._app_id).padStart(7,'0')===code);
      if(!feature)return;
      (record.communities||[]).forEach(community=>{
        if(normalizeSearch(community.name).includes(q)){
          communityMatches.push({kind:'community',feature,name:community.name,municipality:feature.properties._app_name,communityId:community.id});
        }
      });
    });
    matches=[...communityMatches.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')),
      ...municipalityMatches.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))].slice(0,12);
    active=-1;
    if(!matches.length){const empty=document.createElement('div');empty.className='search-empty';empty.textContent='Nenhum município ou comunidade encontrado.';suggestions.append(empty);}
    matches.forEach(match=>{
      const btn=document.createElement('button');btn.type='button';btn.className='search-suggestion';btn.setAttribute('role','option');
      const name=document.createElement('span');name.className='search-suggestion-name';name.textContent=match.name;
      const detail=document.createElement('small');
      detail.textContent=match.kind==='community'?'Comunidade quilombola · '+match.municipality:'Município · Código IBGE: '+match.feature.properties._app_code;
      btn.append(name,detail);
      if (match.kind === 'community') appendCommunityIndicatorDots(btn,getCommunityIndicators(String(match.feature.properties._app_id || match.feature.id || ''),match.name));
      btn.addEventListener('click',()=>chooseSearchMatch(match));
      suggestions.append(btn);
    });
    suggestions.hidden=false;
  }
  search.addEventListener('input',()=>showSuggestions(search.value));
  search.addEventListener('keydown',event=>{
    if(suggestions.hidden){if(event.key==='Enter'){const q=normalizeSearch(search.value);const exact=matches.find(match=>normalizeSearch(match.name)===q);if(exact)chooseSearchMatch(exact);}return;}
    const optionNodes=[...suggestions.querySelectorAll('.search-suggestion')];
    if(event.key==='ArrowDown'){event.preventDefault();active=Math.min(active+1,optionNodes.length-1);}
    else if(event.key==='ArrowUp'){event.preventDefault();active=Math.max(active-1,0);}
    else if(event.key==='Enter'){event.preventDefault();if(matches[active])chooseSearchMatch(matches[active]);else if(matches.length===1)chooseSearchMatch(matches[0]);}
    else if(event.key==='Escape'){suggestions.hidden=true;return;}
    optionNodes.forEach((node,index)=>node.setAttribute('aria-selected',String(index===active)));
  });
  document.addEventListener('click',event=>{if(!event.target.closest('.search-wrap'))suggestions.hidden=true;});
  
  document.querySelector('#reset-view').addEventListener('click', () => {
    if (selectedId !== null) map.setFeatureState({ source: SOURCE_ID, id: selectedId }, { selected: false });
    selectedId = null;
    selectedIds.forEach(id=>map.setFeatureState({source:SOURCE_ID,id},{selected:false}));
    selectedIds=[];

    // Reenquadra a malha completa, independentemente do município selecionado.
    const bounds = new maplibregl.LngLatBounds();
    const extendCoordinates = coords => {
      if (typeof coords[0] === 'number') bounds.extend(coords);
      else coords.forEach(extendCoordinates);
    };
    geojson.features.filter(isMainlandMunicipality).forEach(feature => extendCoordinates(feature.geometry.coordinates));

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, {
        padding: { top: 65, right: 65, bottom: 65, left: 65 },
        pitch: CONFIG.pitch,
        bearing: CONFIG.bearing,
        duration: 900,
        minZoom: getDeviceMinZoom(),
        maxZoom: CONFIG.maxZoom
      });
      map.setMinZoom(getDeviceMinZoom());
      map.setMaxZoom(CONFIG.maxZoom);
    }
  });
}

// Camada estadual coroplética: população quilombola absoluta (SIDRA 9578).
export async function loadStates() {
  const url = 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=UF&qualidade=minima&formato=application/vnd.geo+json';
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Falha ao carregar malha estadual do IBGE: HTTP ${response.status}`);
  const geo = await response.json();
  if (!geo.features || !Array.isArray(geo.features)) throw new Error('Malha estadual sem feições GeoJSON.');
  return geo;
}

export function addStateLayer(map, geojson, stateData) {
  const byCode = new Map(stateData.map(item => [String(item.ibge).padStart(2,'0'), item]));
  geojson.features.forEach(feature => {
    const code = String(feature.properties.codarea || feature.properties._app_id || feature.id).padStart(2,'0');
    const item = byCode.get(code);
    feature.properties._app_code = code;
    feature.properties._app_name = item?.name || feature.properties.nome || feature.properties.name || code;
    feature.properties._app_quilombola = item?.quilombolaTotal ?? -1;
    feature.id = code;
  });
  map.addSource('estados-br', { type:'geojson', data:geojson, promoteId:'_app_code' });
  map.addLayer({
    id:'estados-fill', type:'fill', source:'estados-br',
    paint:{'fill-color':[
      'case',
      ['<',['get','_app_quilombola'],0],'#D9CFC0',
      ['step',['get','_app_quilombola'],
        '#E8D6C7', 6580.2, '#D7B5A0', 14626.2, '#B98570', 23020.2, '#965B49', 45952, '#783F32'
      ]
    ],'fill-opacity':0.96}
  });
  map.addLayer({id:'estados-lines',type:'line',source:'estados-br',paint:{'line-color':'#F3EBDD','line-width':1.15,'line-opacity':0.95}});
  map.addSource('estados-rotulos',{type:'geojson',data:buildLabelPoints(geojson,COASTAL_STATE_LABELS)});
  map.addLayer({id:'estados-labels',type:'symbol',source:'estados-rotulos',layout:{
    'text-field':['step',['zoom'],['get','_short'],STATE_ABBREVIATION_MAX_ZOOM,['get','_app_name']],'text-anchor':['get','_anchor'],
    // No Brasil inteiro, afasta um pouco as siglas do litoral nordestino para não se sobreporem.
    'text-offset':['step',['zoom'],['match',['get','_app_code'],'24',['literal',[0,-1]],'25',['literal',[0,-0.5]],'27',['literal',[0,0.5]],'28',['literal',[0,1]],['literal',[0,0]]],STATE_ABBREVIATION_MAX_ZOOM,['literal',[0,0]]],
    'text-padding':1,'text-font':['open-sans-regular'],'text-size':['interpolate',['linear'],['zoom'],2,9,4,12],
    'text-max-width':['case',['==',['get','_anchor'],'left'],30,9],'text-allow-overlap':false
  },paint:{'text-color':'#3D2500','text-halo-color':'#F3EBDD','text-halo-width':1.4}});
  const legend = document.createElement('div');
  legend.id='state-map-legend';
  legend.className='state-map-legend ranking-legend';
  const formatPeople = value => new Intl.NumberFormat('pt-BR').format(value);
  const rankColor = value => value > 45952 ? '#783F32' : value > 23020 ? '#965B49' : value > 14626 ? '#B98570' : value > 6580 ? '#D7B5A0' : '#E8D6C7';
  function renderStateRanking(region) {
    const northeastCodes = new Set(['21','22','23','24','25','26','27','28','29']);
    const scoped = region === 'nordeste'
      ? stateData.filter(item => northeastCodes.has(String(item.ibge).padStart(2,'0')))
      : stateData;
    const stateRank = [...scoped].filter(item => Number.isFinite(item.quilombolaTotal))
      .sort((a,b) => b.quilombolaTotal - a.quilombolaTotal);
    const stateWithoutData = scoped.filter(item => !Number.isFinite(item.quilombolaTotal));
    const title = region === 'nordeste' ? 'Ranking · estados do Nordeste' : 'Ranking · população quilombola';
    const sourceLabel = region === 'nordeste' ? 'Estados do Nordeste' : 'Unidades da Federação';
    legend.innerHTML = '<strong>'+title+'</strong>' +
      stateRank.map((item,index) => '<span class="ranking-row"><b class="ranking-position">'+(index+1)+'</b><i style="background:'+rankColor(item.quilombolaTotal)+'"></i><span class="ranking-name">'+item.name+'</span><strong class="ranking-value">'+formatPeople(item.quilombolaTotal)+'</strong></span>').join('') +
      stateWithoutData.map(item => '<span class="ranking-row ranking-no-data"><b class="ranking-position">—</b><i></i><span class="ranking-name">'+item.name+'</span><strong class="ranking-value">Sem dado</strong></span>').join('') +
      '<small>'+sourceLabel+' · Pessoas · Censo 2022 · SIDRA 9578</small>';
  }
  legend.dataset.renderRanking = 'true';
  legend._renderRanking = renderStateRanking;
  renderStateRanking('brasil');
  const nationalRankingBand=document.querySelector('#national-ranking-band');
  if(nationalRankingBand) nationalRankingBand.append(legend);
  map.on('click','estados-fill',event=>{
    const feature=event.features?.[0]; if(!feature)return;
    const p=feature.properties;
    const stateName = p._app_name || p.name || 'Estado';
    window.dispatchEvent(new CustomEvent('atlas:map-item-selected', {
      detail: { kind: 'state', name: stateName, population: byCode.get(String(p._app_code || '').padStart(2,'0'))?.quilombolaTotal ?? null, code: String(p._app_code || '').padStart(2,'0'), view: activeAtlasMapView }
    }));
    const item=byCode.get(String(p._app_code).padStart(2,'0'));
    const fmt=value=>value===null||value===undefined||Number(value)<0?'Não divulgado':new Intl.NumberFormat('pt-BR').format(Number(value));
    const quilombola=item?.quilombolaTotal??null;
    const resident=item?.populationResident??null;
    const share=Number.isFinite(quilombola)&&Number.isFinite(resident)&&resident>0
      ? (quilombola/resident*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%'
      : 'Não disponível';
    const html='<div class="state-popup"><strong>'+p._app_name+'</strong>'+
      '<span>População quilombola</span><b>'+fmt(quilombola)+'</b>'+
      '<small>População residente: '+fmt(resident)+'</small>'+
      '<small>Participação: '+share+'</small>'+
      '<small>Em territórios delimitados: '+fmt(item?.quilombolaInside)+'</small>'+
      '<small>Fora de territórios delimitados: '+fmt(item?.quilombolaOutside)+'</small>'+
      '<small>IBGE · Censo 2022 · SIDRA 9578 e 4709</small></div>';
    new maplibregl.Popup({closeButton:true,closeOnClick:true,offset:8})
      .setLngLat(event.lngLat).setHTML(html).addTo(map);
  });
  map.on('mouseenter','estados-fill',()=>map.getCanvas().style.cursor='pointer');
  map.on('mousemove','estados-fill',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','estados-fill',()=>map.getCanvas().style.cursor='');
}

export function clearTerritorialSelection(map) {
  map.getContainer().querySelectorAll('.maplibregl-popup').forEach(popup => popup.remove());
  if (map.getSource(SOURCE_ID)) {
    const features = map.querySourceFeatures(SOURCE_ID);
    const ids = new Set(features.map(feature => feature.id ?? feature.properties?._app_id).filter(id => id != null));
    ids.forEach(id => map.setFeatureState({ source: SOURCE_ID, id }, { selected: false, hover: false }));
  }
}

export function showStateView(map, region) {
  activeAtlasMapView = region;
  const macroLegend=document.querySelector('#macroregion-map-legend');
  if(macroLegend) macroLegend.style.display='none';
  ['grandes-regioes-fill','grandes-regioes-lines','grandes-regioes-labels'].forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility','none');});
  const stateVisibility = region === 'pernambuco' ? 'none' : 'visible';
  ['estados-fill','estados-lines','estados-labels'].forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility',stateVisibility);});
  ['municipios-fill-3d','municipios-lines','municipios-labels'].forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility',region==='pernambuco'?'visible':'none');});
  const search=document.querySelector('.search-wrap');
  const reset=document.querySelector('#reset-view');
  if(search) search.style.display=region==='pernambuco'?'':'none';
  if(reset) reset.style.display=region==='pernambuco'?'':'none';
  const legend=document.querySelector('#state-map-legend');
  const nationalRankingBand=document.querySelector('#national-ranking-band');
  if(nationalRankingBand) nationalRankingBand.hidden=region==='pernambuco';
  if(legend) {
    if(nationalRankingBand) nationalRankingBand.append(legend);
    legend.style.display=region==='pernambuco'?'none':'grid';
    if(typeof legend._renderRanking==='function') legend._renderRanking(region);
  }
  document.querySelectorAll('.map-footer .legend').forEach(item=>item.style.display=region==='pernambuco'?'flex':'none');
  const title=document.querySelector('.map-toolbar h2');
  if(title) title.textContent=region==='brasil'?'Brasil — população quilombola':region==='nordeste'?'Nordeste — população quilombola':'Municípios de Pernambuco';
  if(region==='brasil') {
    map.setFilter('estados-fill',null); map.setFilter('estados-lines',null); map.setFilter('estados-labels',null);
    map.fitBounds([[-74,-34],[-34,6]],{padding:55,duration:700});
  } else if(region==='nordeste') {
    const codes=['21','22','23','24','25','27','28','29'];
    const filter=['in',['get','_app_code'],['literal',codes]];
    ['estados-fill','estados-lines'].forEach(id=>map.setFilter(id,filter));
    // Pernambuco tem camada própria neste recorte, mas o nome continua na lista de rótulos.
    map.setFilter('estados-labels',['in',['get','_app_code'],['literal',[...codes,'26']]]);
    map.fitBounds([[-48,-18],[-33,-1]],{padding:55,duration:700});
  }
}


// Malha das cinco Grandes Regiões do IBGE para o modo de exploração regional.
export async function loadMacroRegions() {
  const url='https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=regiao&qualidade=minima&formato=application/vnd.geo+json';
  const response=await fetch(url);
  if(!response.ok) throw new Error(`Falha ao carregar malha das Grandes Regiões: HTTP ${response.status}`);
  const geo=await response.json();
  if(!geo.features||!Array.isArray(geo.features)) throw new Error('Malha das Grandes Regiões sem feições GeoJSON.');
  return geo;
}
export function addMacroRegionLayer(map,geojson) {
  // Códigos oficiais CD_REGIAO: 1 Norte, 2 Nordeste, 3 Sudeste, 4 Sul, 5 Centro-Oeste.
  const byCode = new Map([
    ['1', MACROREGIONS_CENSUS_2022.find(item=>item.name==='Norte')],
    ['2', MACROREGIONS_CENSUS_2022.find(item=>item.name==='Nordeste')],
    ['3', MACROREGIONS_CENSUS_2022.find(item=>item.name==='Sudeste')],
    ['4', MACROREGIONS_CENSUS_2022.find(item=>item.name==='Sul')],
    ['5', MACROREGIONS_CENSUS_2022.find(item=>item.name==='Centro-Oeste')]
  ]);
  const names={1:'Norte',2:'Nordeste',3:'Sudeste',4:'Sul',5:'Centro-Oeste'};
  geojson.features.forEach((feature,index)=>{
    const p=feature.properties||{};
    const rawCode=p.codarea??p.CD_REGIAO??p.id??feature.id??String(index+1);
    const code=String(rawCode).replace(/\D/g,'')||String(index+1);
    const item=byCode.get(code);
    feature.properties={...p,_region_code:code,_region_name:item?.name||p.nome||p.NM_REGIAO||p.name||names[code]||'Região',
      _quilombola:item?.quilombolaTotal??-1,_resident:item?.populationTotal??-1,
      _inside:item?.quilombolaInside??-1,_outside:item?.quilombolaOutside??-1,
      _share:item?item.quilombolaTotal/item.populationTotal*100:-1};
    feature.id=code;
  });
  map.addSource('grandes-regioes',{type:'geojson',data:geojson});
  map.addLayer({id:'grandes-regioes-fill',type:'fill',source:'grandes-regioes',
    paint:{'fill-color':['match',['get','_region_code'],
      '1','#B98570','2','#783F32','3','#B98570','4','#E8D6C7','5','#D7B5A0','#D9CFC0'],'fill-opacity':0.98}});
  map.addLayer({id:'grandes-regioes-lines',type:'line',source:'grandes-regioes',
    paint:{'line-color':'#F3EBDD','line-width':2.2,'line-opacity':1}});
  map.addSource('grandes-regioes-rotulos',{type:'geojson',data:buildLabelPoints(geojson)});
  map.addLayer({id:'grandes-regioes-labels',type:'symbol',source:'grandes-regioes-rotulos',
    layout:{'text-field':['get','_region_name'],'text-font':['open-sans-regular'],'text-size':13,'text-allow-overlap':false},
    paint:{'text-color':'#3D2500','text-halo-color':'#F3EBDD','text-halo-width':2}});
  const legend=document.createElement('div');
  legend.id='macroregion-map-legend';
  legend.className='state-map-legend ranking-legend';
  const regionRank=[...MACROREGIONS_CENSUS_2022].sort((a,b)=>b.quilombolaTotal-a.quilombolaTotal);
  const formatPeople=value=>new Intl.NumberFormat('pt-BR').format(value);
  const regionColors={'Norte':'#B98570','Nordeste':'#783F32','Sudeste':'#B98570','Sul':'#E8D6C7','Centro-Oeste':'#D7B5A0'};
  legend.innerHTML='<strong>Ranking · população quilombola</strong>'+
    regionRank.map((item,index)=>'<span class="ranking-row"><b class="ranking-position">'+(index+1)+'</b><i style="background:'+regionColors[item.name]+'"></i><span class="ranking-name">'+item.name+'</span><strong class="ranking-value">'+formatPeople(item.quilombolaTotal)+'</strong></span>').join('')+
    '<small>Grandes Regiões · Pessoas · Censo 2022 · SIDRA 9578</small>';
  const nationalRankingBand=document.querySelector('#national-ranking-band');
  if(nationalRankingBand) nationalRankingBand.append(legend);
  map.on('click','grandes-regioes-fill',event=>{
    const feature=event.features?.[0];if(!feature)return;
    const p=feature.properties;
    window.dispatchEvent(new CustomEvent('atlas:map-item-selected', {
      detail: { kind: 'macroregion', name: p._region_name || 'Região', population: Number(p._quilombola), view: activeAtlasMapView }
    }));
    const fmt=value=>value<0?'Não disponível':new Intl.NumberFormat('pt-BR').format(value);
    const pct=value=>value<0?'Não disponível':value.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
    const html='<div class="state-popup"><strong>'+p._region_name+'</strong><span>População quilombola</span><b>'+fmt(Number(p._quilombola))+'</b><small>População residente: '+fmt(Number(p._resident))+'</small><small>Participação: '+pct(Number(p._share))+'</small><small>Em territórios delimitados: '+fmt(Number(p._inside))+'</small><small>Fora de territórios delimitados: '+fmt(Number(p._outside))+'</small><small>IBGE · Censo 2022 · SIDRA 9578 e 4709</small></div>';
    new maplibregl.Popup({closeButton:true,offset:8}).setLngLat(event.lngLat).setHTML(html).addTo(map);
  });
  map.on('mouseenter','grandes-regioes-fill',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','grandes-regioes-fill',()=>map.getCanvas().style.cursor='');
}

export function setBrazilMapMode(map,mode) {
  const regions=mode==='regioes';
  ['estados-fill','estados-lines','estados-labels'].forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility',regions?'none':'visible');});
  ['grandes-regioes-fill','grandes-regioes-lines','grandes-regioes-labels'].forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility',regions?'visible':'none');});
  const legend=document.querySelector('#state-map-legend');
  if(legend) legend.style.display=regions?'none':'grid';
  const macroLegend=document.querySelector('#macroregion-map-legend');
  if(macroLegend) macroLegend.style.display=regions?'grid':'none';
  const nationalRankingBand=document.querySelector('#national-ranking-band');
  if(nationalRankingBand) nationalRankingBand.hidden=false;
  const hint=document.querySelector('#map-selection-hint');
  if(hint) hint.textContent=regions?'Selecione uma região para obter dados':'Selecione um estado ou distrito para obter dados';
}
