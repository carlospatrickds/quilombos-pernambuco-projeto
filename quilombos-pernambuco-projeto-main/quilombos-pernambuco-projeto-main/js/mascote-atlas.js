/* Zundara — mascote-guia interativo */
(() => {
  if (document.querySelector('.atlas-guide')) return;
  const path = location.pathname.toLowerCase();
  const pageText = (() => {
    if (path.includes('biblioteca-audiovisual')) return ['Biblioteca Audiovisual','Aqui você encontra vídeos e documentários relacionados às comunidades quilombolas de Pernambuco. Abra cada registro para conhecer sua origem, autoria e informações de crédito.'];
    if (path.includes('biblioteca-documental')) return ['Biblioteca Documental','Aqui estão reunidos documentos, publicações e fontes de consulta. Observe a instituição responsável, a data e a referência de cada material.'];
    if (path.includes('biblioteca')) return ['Biblioteca Visual','Explore os registros visuais catalogados no Atlas. Cada imagem deve ser lida junto de sua identificação, contexto e crédito.'];
    if (path.includes('reconhecimentos')) return ['Reconhecimentos','Esta página explica as diferentes formas de identificação, certificação, delimitação e titulação. Esses processos não significam a mesma coisa.'];
    if (path.includes('relatorios')) return ['Relatórios e dados','Aqui você consulta sínteses e informações organizadas a partir das bases utilizadas pelo Atlas. Confira sempre a fonte e o ano de referência.'];
    if (path.includes('como-ler-o-atlas')) return ['Como ler o Atlas','Vou ajudar você a interpretar os mapas, indicadores, legendas e critérios usados nesta ferramenta.'];
    return ['Atlas Territorial','Explore o mapa de Pernambuco, alterne entre municípios e recortes territoriais e use o ranking para consultar os registros catalogados.'];
  })();
  const isHome = path.endsWith('/') || path.endsWith('/index.html');
  const title = isHome ? 'Oi! Eu sou Zundara.' : 'Olá! Sou Zundara.';
  const message = isHome
    ? 'Vou acompanhar você nesta navegação e ajudar a entender as páginas, os mapas e os recursos do Atlas. Quando precisar, é só tocar em mim!'
    : pageText[1];
  // Pré-carrega as seis poses reais para trocas instantâneas.
  const poses = {
    idle: 'assets/zundara/zundara-idle.png',
    wave: 'assets/zundara/zundara-acena.png',
    point: 'assets/zundara/zundara-aponta.png',
    sleep: 'assets/zundara/zundara-bocejo.png',
    hearts: 'assets/zundara/zundara-coracoes.png',
    blink: 'assets/zundara/zundara-piscando.png'
  };
  const poseImages = {};
  Object.entries(poses).forEach(([key, src]) => {
    const image = new Image();
    image.src = src;
    poseImages[key] = image;
  });

  const root = document.createElement('aside');
  root.className = 'atlas-guide';
  root.innerHTML = `
    <section class="atlas-guide__panel" id="zundara-panel" role="status">
      <button class="atlas-guide__close" type="button" aria-label="Fechar fala">×</button>
      <strong></strong><p></p>
    </section>
    <button class="atlas-guide__launcher" type="button" aria-label="Conversar com Zundara" aria-expanded="true" aria-controls="zundara-panel">
      <img src="assets/zundara/zundara-idle.png" alt="Zundara, mascote-guia do Atlas" width="256" height="256" style="image-rendering:pixelated"><span class="zundara-blink" aria-hidden="true"></span>
    </button>`;
  root.querySelector('strong').textContent = isHome ? title : pageText[0] + ' · Zundara';
  root.querySelector('p').textContent = message;
  const launcher = root.querySelector('.atlas-guide__launcher');
  const panel = root.querySelector('.atlas-guide__panel');
  const close = root.querySelector('.atlas-guide__close');
  const character = launcher.querySelector('img');
  const setPose = (pose) => { if (poses[pose]) character.src = poses[pose]; };
  const preferenceKey = 'atlas-zundara-enabled';
  let clickPoseIndex = 0;
  const clickPoses = [
    {pose:'wave', title:'Oi! Vamos explorar?', text:'Posso mostrar os caminhos e ajudar você a conhecer os recursos do Atlas.'},
    {pose:'point', title:'Por aqui!', text:'Use os mapas, os filtros e o ranking para explorar os municípios e os registros.'},
    {pose:'hearts', title:'Que bom ter você aqui!', text:'Cada território guarda muitas histórias. Vamos conhecê-las com atenção.'}
  ];
  let enabled = localStorage.getItem(preferenceKey) !== 'false';
  const displayModeKey = 'atlas-zundara-display-mode';
  let displayMode = localStorage.getItem(displayModeKey) === 'hidden' ? 'hidden' : 'sleep';
  const preference = document.createElement('button');
  preference.type = 'button';
  preference.className = 'atlas-guide__preference';
  preference.setAttribute('aria-pressed', String(enabled));
  preference.textContent = enabled ? 'Desligar Zundara' : 'Acordar Zundara';
  const controlBar = document.createElement('div');
  controlBar.className = 'atlas-guide__controlbar';
  controlBar.appendChild(preference);

  const modeControl = document.createElement('div');
  modeControl.className = 'atlas-guide__mode';
  modeControl.setAttribute('role', 'group');
  modeControl.setAttribute('aria-label', 'Comportamento do Zundara quando desligado');
  modeControl.innerHTML = `
    <button type="button" class="atlas-guide__mode-option" data-mode="sleep" aria-label="Manter Zundara dormindo" title="Manter dormindo">M</button>
    <button type="button" class="atlas-guide__mode-option" data-mode="hidden" aria-label="Esconder Zundara" title="Esconder personagem">E</button>`;
  controlBar.appendChild(modeControl);
  root.appendChild(controlBar);
  const modeButtons = [...modeControl.querySelectorAll('[data-mode]')];

  const applyPreference = () => {
    root.classList.toggle('is-disabled', !enabled);
    root.classList.toggle('is-sleeping', !enabled && displayMode === 'sleep');
    root.classList.toggle('is-sleep-hidden', !enabled && displayMode === 'hidden');
    setPose(enabled ? 'idle' : 'sleep');
    panel.hidden = !enabled || panel.hidden;
    launcher.hidden = false;
    launcher.removeAttribute('aria-hidden');
    launcher.tabIndex = 0;
    preference.setAttribute('aria-pressed', String(enabled));
    preference.textContent = enabled ? 'Desligar Zundara' : 'Acordar Zundara';
    modeButtons.forEach(button => {
      const selected = button.dataset.mode === displayMode;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  };

  preference.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem(preferenceKey, String(enabled));
    if (!enabled && !localStorage.getItem(displayModeKey)) displayMode = 'sleep';
    if (enabled) {
      displayMode = 'sleep';
      localStorage.setItem(displayModeKey, displayMode);
      panel.hidden = false;
    } else {
      panel.hidden = true;
    }
    applyPreference();
  });

  modeButtons.forEach(button => button.addEventListener('click', () => {
    displayMode = button.dataset.mode;
    localStorage.setItem(displayModeKey, displayMode);
    applyPreference();
  }));

  applyPreference();

  const speak = () => {
    root.classList.remove('is-talking','is-moving');
    void launcher.offsetWidth;
    root.classList.add('is-talking');
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
  };
  const toggle = () => {
    if (!enabled) return;
    const action = clickPoses[clickPoseIndex % clickPoses.length];
    clickPoseIndex += 1;
    setPose(action.pose);
    root.querySelector('strong').textContent = action.title;
    root.querySelector('p').textContent = action.text;
    panel.hidden = false;
    root.classList.remove('is-talking','is-moving');
    void launcher.offsetWidth;
    root.classList.add('is-moving');
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) root.classList.add('is-talking');
    window.clearTimeout(window.__zundaraPoseTimer);
    window.__zundaraPoseTimer = window.setTimeout(() => {
      if (enabled && root.isConnected) { setPose('idle'); root.classList.remove('is-talking','is-moving'); }
    }, 4000);
  };
  launcher.addEventListener('click', toggle);
  close.addEventListener('click', () => {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded','false');
    root.classList.remove('is-talking');
    root.classList.remove('is-moving'); void launcher.offsetWidth; root.classList.add('is-moving');
    launcher.focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      panel.hidden = true; launcher.setAttribute('aria-expanded','false'); launcher.focus();
    }
  });
  document.body.appendChild(root);

  // Interação especial: ao abrir o painel do Censo, Zundara explica a metodologia
  // e, em seguida, apresenta uma pergunta de descoberta.
  const census = document.querySelector('.census-context');
  const censusSummary = census?.querySelector('.census-context-summary');
  let censusSequence = 0;
  censusSummary?.addEventListener('click', () => {
    window.setTimeout(() => {
      if (!enabled || !census.open) return;
      censusSequence += 1;
      root.classList.remove('is-talking','is-moving','is-winking');
      panel.hidden = false;
      root.querySelector('strong').textContent = 'Olha só! 🧭';
      root.querySelector('p').textContent = 'Aqui estão as informações de como o Censo foi realizado: o IBGE identificou a população quilombola por meio da autodeclaração. As pessoas responderam se se consideravam quilombolas e informaram o nome de sua comunidade.';
      launcher.setAttribute('aria-expanded','true');
      void launcher.offsetWidth;
      setPose('wave');
      root.classList.add('is-talking','is-moving');
      window.setTimeout(() => {
        if (!enabled || !census.open || !root.isConnected || censusSequence < 1) return;
        root.classList.remove('is-talking','is-moving','is-winking');
        root.querySelector('strong').textContent = 'Você sabia?';
        root.querySelector('p').textContent = 'Este foi o primeiro Censo Demográfico do Brasil a identificar especificamente a população quilombola. Um marco para conhecer sua presença no país!';
        void launcher.offsetWidth;
        setPose('hearts');
        root.classList.add('is-winking','is-talking');
      }, 4300);
    }, 180);
  });
  if (enabled) {
    setPose('wave');
    speak();
    window.setTimeout(() => { if (enabled && root.isConnected) setPose('idle'); }, 2200);
  }
})();