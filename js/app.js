import {
  createMap, loadMunicipalities, addMunicipalLayer, bindMapInteractions,
  loadStates, addStateLayer, showStateView, loadMacroRegions, addMacroRegionLayer,
  setBrazilMapMode, applyMesorregionColors, addMesorregionBoundaries,
  setPernambucoMapMode, setCommunityLayer, addCommunityPointLayer, addPopulationOnlyPointLayer, setPopulationOnlyLayer, addPernambucoNortheastOverlay, setNortheastPeMode, clearTerritorialSelection, isMainlandMunicipality
} from './mapa.js?v=v256';
import { initPanel, closePanel } from './panel.js?v=v251';
import { initRegionalDashboard } from './dados-gerais.js?v=20261125-kpis-compactos';
import { initCommunityRanking } from './community-ranking.js?v=v251';
import { STATE_CENSUS_2022 } from '../data/populacao-quilombola-estados-censo-2022.js';

const loading = document.querySelector('#map-loading');
const error = document.querySelector('#map-error');
const retryButton = document.querySelector('#retry-load');

async function start() {
  if (window.maplibreReady) await window.maplibreReady;
  initPanel(closePanel);
  let municipalityGeoJSON = null;
  initCommunityRanking(() => municipalityGeoJSON?.features || []);
  if (!window.maplibregl) throw new Error('A biblioteca MapLibre não foi carregada. Verifique a conexão ou o bloqueio do serviço de mapas.');
  const map = createMap();
  let mapReady = false;
  let statesLoaded = false;
  let macroRegionsLoaded = false;
  let municipalityLoaded = false;
  let northeastPeOverlayLoaded = false;
  let pendingRegion = 'pernambuco';
  let appliedRegion = null;
  let brazilMapMode = 'regioes';
  let pernambucoMapMode = document.querySelector('#pernambuco-map-mode .map-mode-button.active')?.dataset.mapMode || 'municipios';
  let communityLayerEnabled = true;
  let populationLayerEnabled = true;
  let mapTooltipEnabled = true;
  let switching = false;

  const setLoading = active => { loading.hidden = !active; };
  const setError = active => { error.hidden = !active; };

  async function ensureStates() {
    if (statesLoaded) return;
    const states = await loadStates();
    addStateLayer(map, states, STATE_CENSUS_2022);
    statesLoaded = true;
  }

  async function ensureMacroRegions() {
    if (macroRegionsLoaded) return;
    const regions = await loadMacroRegions();
    addMacroRegionLayer(map, regions);
    macroRegionsLoaded = true;
  }

  async function ensureMunicipalities() {
    if (municipalityLoaded) return;
    const geojson = await loadMunicipalities();
    municipalityGeoJSON = geojson;
    applyMesorregionColors(geojson);
    addMunicipalLayer(map, geojson);
    addMesorregionBoundaries(map, geojson);
    addCommunityPointLayer(map, geojson);
    addPopulationOnlyPointLayer(map, geojson);
    bindMapInteractions(map, geojson, {
      getMode: () => pernambucoMapMode,
      isTooltipEnabled: () => pendingRegion === 'pernambuco' && mapTooltipEnabled,
      isCommunityLayerEnabled: () => communityLayerEnabled,
      onCommunitySearchSelect: () => {
        pernambucoMapMode = 'municipios';
        document.querySelectorAll('#pernambuco-map-mode [data-map-mode]').forEach(button => {
          const active = button.dataset.mapMode === 'municipios';
          button.classList.toggle('active', active);
          button.setAttribute('aria-pressed', String(active));
        });
        setPernambucoMapMode(map, 'municipios');
      }
    });
    municipalityLoaded = true;
    return geojson;
  }

  function syncRegionControls(region) {
    const brazilControl = document.querySelector('#brazil-map-mode');
    const pernambucoControl = document.querySelector('#pernambuco-map-mode');
    if (brazilControl) brazilControl.hidden = region !== 'brasil';
    if (pernambucoControl) pernambucoControl.hidden = region !== 'pernambuco';
    const rankingButton = document.querySelector('#community-ranking-trigger');
    if (rankingButton) rankingButton.hidden = region !== 'pernambuco';
  }

  async function changeRegion(region) {
    pendingRegion = region;
    // Atualiza a interface imediatamente, inclusive durante a inicialização
    // e antes de qualquer carregamento assíncrono da malha.
    syncRegionControls(region);
    if (!mapReady || switching) return;
    switching = true;
    setError(false);
    setLoading(true);
    try {
      clearTerritorialSelection(map);
      if (region === 'brasil' || region === 'nordeste') await ensureStates();

      if (region === 'brasil' && brazilMapMode === 'regioes') {
        try {
          await ensureMacroRegions();
        } catch (macroError) {
          console.warn('Malha das Grandes Regiões indisponível; exibindo unidades da Federação.', macroError);
          brazilMapMode = 'estados';
          document.querySelectorAll('#brazil-map-mode [data-map-mode]').forEach(button => {
            const active = button.dataset.mapMode === 'estados';
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
          });
        }
      }

      if (region === 'nordeste' && !northeastPeOverlayLoaded) {
        const geojson = await ensureMunicipalities();
        addPernambucoNortheastOverlay(map, geojson);
        northeastPeOverlayLoaded = true;
      } else if (region === 'pernambuco') {
        await ensureMunicipalities();
      }

      showStateView(map, region);
      if (region === 'brasil') setBrazilMapMode(map, brazilMapMode);
      if (region === 'pernambuco') {
        setPernambucoMapMode(map, pernambucoMapMode);
        setCommunityLayer(map, communityLayerEnabled, pernambucoMapMode);
        setPopulationOnlyLayer(map, populationLayerEnabled, pernambucoMapMode);
        const populationControl = document.querySelector('#population-layer-control');
        if (populationControl) populationControl.hidden = false;
        const populationShow = document.querySelector('#population-layer-show');
        const populationHide = document.querySelector('#population-layer-hide');
        populationShow?.classList.toggle('active', populationLayerEnabled);
        populationHide?.classList.toggle('active', !populationLayerEnabled);
        populationShow?.setAttribute('aria-pressed', String(populationLayerEnabled));
        populationHide?.setAttribute('aria-pressed', String(!populationLayerEnabled));
        const communityShow = document.querySelector('#community-layer-show');
        const communityHide = document.querySelector('#community-layer-hide');
        communityShow?.classList.toggle('active', communityLayerEnabled);
        communityHide?.classList.toggle('active', !communityLayerEnabled);
        communityShow?.setAttribute('aria-pressed', String(communityLayerEnabled));
        communityHide?.setAttribute('aria-pressed', String(!communityLayerEnabled));
        const communityNote = document.querySelector('#community-layer-note');
        if (communityNote) communityNote.hidden = !communityLayerEnabled;
      }
      if (region === 'nordeste') {
        setNortheastPeMode(map, document.querySelector('#northeast-map-mode .map-mode-button.active')?.dataset.mapMode || 'subregioes');
      }

      // Fora do Nordeste, a camada de Pernambuco sobreposta não pode cobrir o mapa.
      if (region !== 'nordeste' && northeastPeOverlayLoaded) setNortheastPeMode(map, 'off');

      const mesoLegend = document.querySelector('#mesoregion-legend');
      if (mesoLegend) mesoLegend.style.display = region === 'pernambuco' ? 'flex' : 'none';
      const meshLabel = document.querySelector('#map-mesh-label');
      const hint = document.querySelector('#map-selection-hint');
      const modeControl = document.querySelector('#brazil-map-mode');
      const pernambucoControl = document.querySelector('#pernambuco-map-mode');
      if (modeControl) modeControl.hidden = region !== 'brasil';
      if (pernambucoControl) pernambucoControl.hidden = region !== 'pernambuco';
      const communityControl = document.querySelector('#community-layer-control');
      if (communityControl) communityControl.hidden = region !== 'pernambuco';
      const populationControl = document.querySelector('#population-layer-control');
      if (populationControl) populationControl.hidden = region !== 'pernambuco';
      if (region !== 'pernambuco') setPopulationOnlyLayer(map, false, pernambucoMapMode);
      const tooltipControl = document.querySelector('#tooltip-layer-control');
      if (tooltipControl) tooltipControl.hidden = region !== 'pernambuco';
      if (region !== 'pernambuco') {
        communityLayerEnabled = false;
        const communityShow = document.querySelector('#community-layer-show');
        const communityHide = document.querySelector('#community-layer-hide');
        if (communityShow) { communityShow.classList.remove('active'); communityShow.setAttribute('aria-pressed','false'); }
        if (communityHide) { communityHide.classList.add('active'); communityHide.setAttribute('aria-pressed','true'); }
        const communityNote = document.querySelector('#community-layer-note');
        if (communityNote) communityNote.hidden = true;
      }
      if (meshLabel) meshLabel.textContent = region === 'pernambuco'
        ? 'MALHA MUNICIPAL'
        : region === 'nordeste'
          ? 'MALHA DAS UNIDADES DA FEDERAÇÃO'
          : (brazilMapMode === 'regioes' ? 'MALHA DAS GRANDES REGIÕES' : 'MALHA DAS UNIDADES DA FEDERAÇÃO');
      if (hint && region === 'nordeste') hint.textContent = 'Selecione um estado para obter dados';
      if (hint && region === 'pernambuco') hint.textContent = pernambucoMapMode === 'subregioes'
        ? 'Selecione um recorte territorial para obter dados'
        : 'Selecione um município para explorar';

      if (region === 'pernambuco') {
        const bounds = new maplibregl.LngLatBounds();
        const geo = await loadMunicipalities();
        const walk = coords => {
          if (typeof coords[0] === 'number') bounds.extend(coords);
          else coords.forEach(walk);
        };
        geo.features.filter(isMainlandMunicipality).forEach(feature => walk(feature.geometry.coordinates));
        if (!bounds.isEmpty()) {
          const desktop = window.matchMedia('(min-width: 701px)').matches;
          // Recalcula as dimensões reais do contêiner antes do enquadramento.
          // O zoom adicional anterior aproximava excessivamente o mapa e deixava
          // apenas uma pequena parte de Pernambuco visível em telas desktop.
          map.resize();
          map.fitBounds(bounds, {
            padding: desktop
              ? { top: 42, right: 58, bottom: 42, left: 58 }
              : { top: 28, right: 35, bottom: 28, left: 35 },
            duration: 450,
            maxZoom: desktop ? 7.8 : 7.5
          });
        }
      }
      appliedRegion = region;
      console.info('Escala territorial carregada:', region);
    } catch (err) {
      console.error('Falha ao carregar a escala territorial ' + region + ':', err);
      setError(true);
    } finally {
      switching = false;
      setLoading(false);
      // Se outra aba foi escolhida durante uma requisição, aplica a escolha mais recente.
      if (mapReady && pendingRegion !== appliedRegion) {
        const nextRegion = pendingRegion;
        queueMicrotask(() => changeRegion(nextRegion));
      }
    }
  }

  initRegionalDashboard(changeRegion);

  document.querySelectorAll('#pernambuco-map-mode [data-map-mode]').forEach(button => button.addEventListener('click', () => {
    pernambucoMapMode = button.dataset.mapMode;
    document.querySelectorAll('#pernambuco-map-mode [data-map-mode]').forEach(item => {
      const active = item.dataset.mapMode === pernambucoMapMode;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    if (pendingRegion === 'pernambuco' && municipalityLoaded) {
      setPernambucoMapMode(map, pernambucoMapMode);
      setCommunityLayer(map, communityLayerEnabled, pernambucoMapMode);
      setPopulationOnlyLayer(map, populationLayerEnabled, pernambucoMapMode);
      const communityControl = document.querySelector('#community-layer-control');
      if (communityControl) communityControl.hidden = false;
    }
  }));

  document.querySelectorAll('#brazil-map-mode [data-map-mode]').forEach(button => button.addEventListener('click', async () => {
    brazilMapMode = button.dataset.mapMode;
    document.querySelectorAll('#brazil-map-mode [data-map-mode]').forEach(item => {
      const active = item.dataset.mapMode === brazilMapMode;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    if (pendingRegion === 'brasil') await changeRegion('brasil');
    const label = document.querySelector('#map-mesh-label');
    const hint = document.querySelector('#map-selection-hint');
    if (label) label.textContent = brazilMapMode === 'regioes' ? 'MALHA DAS GRANDES REGIÕES' : 'MALHA DAS UNIDADES DA FEDERAÇÃO';
    if (hint) hint.textContent = brazilMapMode === 'regioes'
      ? 'Selecione uma região para obter dados'
      : 'Selecione um estado ou distrito para obter dados';
  }));

  const communityShow = document.querySelector('#community-layer-show');
  const communityHide = document.querySelector('#community-layer-hide');
  function setCommunityVisibility(enabled) {
    if (pendingRegion !== 'pernambuco' || !municipalityLoaded) return;
    communityLayerEnabled = enabled;
    setCommunityLayer(map, communityLayerEnabled, pernambucoMapMode);
    setPopulationOnlyLayer(map, populationLayerEnabled, pernambucoMapMode);
    communityShow?.classList.toggle('active', enabled);
    communityHide?.classList.toggle('active', !enabled);
    communityShow?.setAttribute('aria-pressed', String(enabled));
    communityHide?.setAttribute('aria-pressed', String(!enabled));
    const note = document.querySelector('#community-layer-note');
    if (note) note.hidden = !enabled;
  }
  communityShow?.addEventListener('click', () => setCommunityVisibility(true));
  communityHide?.addEventListener('click', () => setCommunityVisibility(false));

  const populationShow = document.querySelector('#population-layer-show');
  const populationHide = document.querySelector('#population-layer-hide');
  function setPopulationVisibility(enabled) {
    if (pendingRegion !== 'pernambuco' || !municipalityLoaded) return;
    populationLayerEnabled = enabled;
    setPopulationOnlyLayer(map, populationLayerEnabled, pernambucoMapMode);
    populationShow?.classList.toggle('active', enabled);
    populationHide?.classList.toggle('active', !enabled);
    populationShow?.setAttribute('aria-pressed', String(enabled));
    populationHide?.setAttribute('aria-pressed', String(!enabled));
  }
  populationShow?.addEventListener('click', () => setPopulationVisibility(true));
  populationHide?.addEventListener('click', () => setPopulationVisibility(false));

  const tooltipOn = document.querySelector('#map-tooltip-on');
  const tooltipOff = document.querySelector('#map-tooltip-off');
  function setTooltipState(enabled) {
    mapTooltipEnabled = enabled;
    tooltipOn?.classList.toggle('active', enabled);
    tooltipOff?.classList.toggle('active', !enabled);
    tooltipOn?.setAttribute('aria-pressed', String(enabled));
    tooltipOff?.setAttribute('aria-pressed', String(!enabled));
  }
  tooltipOn?.addEventListener('click', () => setTooltipState(true));
  tooltipOff?.addEventListener('click', () => setTooltipState(false));

  retryButton.addEventListener('click', () => changeRegion(pendingRegion));

  let mapLoadHandled = false;
  map.on('load', async () => {
    mapLoadHandled = true;
    mapReady = true;
    await changeRegion(pendingRegion);
  });
  map.on('error', event => {
    console.error('Erro reportado pelo MapLibre:', event?.error || event);
  });
  window.setTimeout(() => {
    if (!mapLoadHandled) {
      setLoading(false);
      setError(true);
      const detail = error.querySelector('p');
      if (detail) detail.textContent = 'O mecanismo do mapa não concluiu a inicialização. Verifique se a biblioteca MapLibre e os serviços externos estão acessíveis e tente novamente.';
    }
  }, 20000);
}

start().catch(err => {
  console.error('Falha na inicialização do Atlas:', err);
  if (loading) loading.hidden = true;
  if (error) {
    error.hidden = false;
    const detail = error.querySelector('p');
    if (detail) detail.textContent = `Não foi possível iniciar o mapa: ${err?.message || 'erro inesperado'}. Verifique a conexão e tente novamente.`;
  }
});
