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
    idle: 'assets/zundara/zundara-piscando.png',
    wave: 'assets/zundara/zundara-acena.png',
    point: 'assets/zundara/zundara-aponta.png',
    sleep: 'assets/zundara/zundara-dorme.webp',
    hearts: 'assets/zundara/zundara-coracoes.png',
    blink: 'assets/zundara/zundara-piscando.png',
    pernambuco: 'assets/zundara/zundara-pernambuco.webp?v=20261209-v196',
    nordeste: 'assets/zundara/zundara-06-comemorando.png?v=20261209-v198',
    brasil: 'assets/zundara/zundara-04-encantada.webp?v=20261209-v199'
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
      <img src="assets/zundara/zundara-piscando.png" alt="Zundara, mascote-guia do Atlas" width="256" height="256" style="image-rendering:pixelated"><span class="zundara-blink" aria-hidden="true"></span>
    </button>`;
  root.querySelector('strong').textContent = isHome ? title : pageText[0] + ' · Zundara';
  root.querySelector('p').textContent = message;
  const launcher = root.querySelector('.atlas-guide__launcher');
  const panel = root.querySelector('.atlas-guide__panel');
  const close = root.querySelector('.atlas-guide__close');
  const character = launcher.querySelector('img');
  const setPose = (pose) => { if (poses[pose]) character.src = poses[pose]; };
  // Falas territoriais: Brasil, Nordeste, Pernambuco e itens selecionados no mapa.
  const speakTerritory = (title, text, pose = 'idle') => {
    if (!enabled) return;
    root.classList.remove('is-pernambuco-greeting');
    setPose(pose);
    root.querySelector('strong').textContent = title;
    root.querySelector('p').textContent = text || '';
    panel.hidden = false;
    root.classList.remove('is-talking','is-moving','is-winking');
    void launcher.offsetWidth;
    root.classList.add('is-talking','is-moving');
    launcher.setAttribute('aria-expanded', 'true');
  };

  // Mantém a escala selecionada pela navegação como fonte de verdade.
  // Isso evita depender de um estado interno do mapa que pode ficar defasado
  // durante a troca assíncrona entre Brasil, Nordeste e Pernambuco.
  let activeTerritorialScale = 'pernambuco';
  window.addEventListener('atlas:region-selected', (event) => {
    const region = event.detail?.region;
    if (region) activeTerritorialScale = region;
    if (region === 'pernambuco') {
      speakTerritory('Pernambuco meu país', '', 'pernambuco');
    } else if (region === 'nordeste') {
      speakTerritory('Ê NORDESTE!!', 'Pernambuco meu país', 'nordeste');
    } else if (region === 'brasil') {
      speakTerritory('BRASIL DOS BRASILEIROS', 'Explore as cinco grandes regiões do país.', 'brasil');
    }
  });

  const macroregionByStateCode = {
    '11':'NORTE','12':'NORTE','13':'NORTE','14':'NORTE','15':'NORTE','16':'NORTE','17':'NORTE',
    '21':'NORDESTE','22':'NORDESTE','23':'NORDESTE','24':'NORDESTE','25':'NORDESTE','26':'NORDESTE','27':'NORDESTE','28':'NORDESTE','29':'NORDESTE',
    '31':'SUDESTE','32':'SUDESTE','33':'SUDESTE','35':'SUDESTE',
    '41':'SUL','42':'SUL','43':'SUL',
    '50':'CENTRO-OESTE','51':'CENTRO-OESTE','52':'CENTRO-OESTE','53':'CENTRO-OESTE'
  };

  let lastMunicipalityCode = null;
  let municipalitySpeechStage = 0;

  window.addEventListener('atlas:map-item-selected', (event) => {
    const { kind, name, view, hasCommunity, hasQuilombolaPopulation, code, communityName } = event.detail || {};
    if (!name) return;

    if (kind === 'state' && activeTerritorialScale === 'nordeste') {
      speakTerritory(name.toLocaleUpperCase('pt-BR'), 'Estado selecionado no Nordeste.', 'nordeste');
    } else if (kind === 'state' && activeTerritorialScale === 'brasil') {
      const stateCode = String(event.detail?.code || '');
      const macroregion = macroregionByStateCode[stateCode];
      if (macroregion) speakTerritory(macroregion, 'Região do Brasil selecionada.', 'idle');
    } else if (kind === 'macroregion' && activeTerritorialScale === 'brasil') {
      speakTerritory(name.toLocaleUpperCase('pt-BR'), 'Região selecionada no Brasil.', 'idle');
    } else if (kind === 'municipality' && activeTerritorialScale === 'pernambuco') {
      if (communityName) {
        speakTerritory(communityName, `${communityName} fica em ${name}! Veja mais dados do Censo 2022 para esse município.`, 'wave');
        lastMunicipalityCode = String(code || name);
        municipalitySpeechStage = 1;
        return;
      }
      const municipalityKey = String(code || name);
      const hasIdentifiedCommunity = hasCommunity === true;
      const hasPopulation = hasQuilombolaPopulation === true;

      if (municipalityKey === lastMunicipalityCode && municipalitySpeechStage === 1 &&
          (hasIdentifiedCommunity || hasPopulation)) {
        speakTerritory('Memória viva', 'lembre-se onde há pessoas quilombolas há história viva!', 'hearts');
        municipalitySpeechStage = 2;
      } else {
        lastMunicipalityCode = municipalityKey;
        if (hasIdentifiedCommunity) {
          speakTerritory(name, 'Eii! aqui tem comunidade quilombola viu?', 'idle');
          municipalitySpeechStage = 1;
        } else if (hasPopulation) {
          speakTerritory(name, 'Que massa! aqui tem povo remanescente de quilombos, viu?', 'idle');
          municipalitySpeechStage = 1;
        } else {
          speakTerritory(name, '', 'idle');
          municipalitySpeechStage = 0;
        }
      }
    }
  });
  const isRecognitionPage = path.includes('reconhecimentos');
  const recognitionSequence = [
    {
      pose: 'wave',
      title: 'Autodefinição e certificação',
      text: 'A autodefinição é o direito de a própria comunidade se reconhecer como quilombola, a partir de sua identidade e trajetória coletiva. A Fundação Cultural Palmares respeita essa autodefinição e realiza a certificação, registrando a comunidade em seu Cadastro Geral. Essa certidão não é título de propriedade nem significa que o território já esteja delimitado ou regularizado.'
    },
    {
      pose: 'hearts',
      title: 'Vamos saber ainda mais?',
      text: 'A certificação é uma dimensão do reconhecimento, mas existe também um caminho relacionado à garantia do território. Toque em mim mais uma vez para conhecer a regularização territorial.'
    },
    {
      pose: 'point',
      title: 'Regularização territorial',
      text: 'A regularização territorial reúne procedimentos técnicos e administrativos para identificar, reconhecer e delimitar o território tradicionalmente ocupado e garantir sua proteção jurídica. Na esfera federal, o INCRA atua nas áreas de sua competência; outros entes públicos podem atuar nas terras sob seu domínio. A certificação da Fundação Cultural Palmares, sozinha, não conclui esse processo.'
    },
    {
      pose: 'hearts',
      title: 'Sabia que existe ainda outro conceito?',
      text: 'Mesmo quando um território passa por etapas de identificação e regularização, isso não significa necessariamente que já tenha recebido o título. Há uma etapa específica que formaliza a titulação coletiva. Toque novamente para conhecê-la.'
    },
    {
      pose: 'wave',
      title: 'Titulação coletiva',
      text: 'A titulação é a etapa em que, após os procedimentos administrativos e fundiários cabíveis, é expedido o título coletivo do território. Conforme as informações apresentadas nesta página, o título é emitido em nome da associação legalmente constituída que representa a comunidade e tem caráter coletivo e pró-indiviso. Portanto, comunidade certificada, território em regularização e território titulado são situações diferentes.'
    },
    {
      pose: 'hearts',
      title: 'Quer saber ainda mais?',
      text: 'Se você quiser saber ainda mais, leia o conteúdo desta página e acesse as fontes que estão no rodapé do texto.'
    }
  ];
  let recognitionStep = 0;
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
  preference.textContent = enabled ? '×' : '✓';
  preference.setAttribute('aria-label', enabled ? 'Desligar Zundara' : 'Ligar Zundara');
  preference.title = enabled ? 'Desligar Zundara' : 'Ligar Zundara';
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
    preference.textContent = enabled ? '×' : '✓';
    preference.setAttribute('aria-label', enabled ? 'Desligar Zundara' : 'Ligar Zundara');
    preference.title = enabled ? 'Desligar Zundara' : 'Ligar Zundara';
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

    if (isRecognitionPage) {
      const action = recognitionSequence[Math.min(recognitionStep, recognitionSequence.length - 1)];
      recognitionStep += 1;
      setPose(action.pose);
      root.querySelector('strong').textContent = action.title;
      root.querySelector('p').textContent = action.text;
      panel.hidden = false;
      root.classList.remove('is-talking','is-moving','is-winking');
      void launcher.offsetWidth;
      root.classList.add('is-moving','is-talking');
      launcher.setAttribute('aria-expanded', 'true');
      window.clearTimeout(window.__zundaraPoseTimer);
      window.__zundaraPoseTimer = window.setTimeout(() => {
        if (enabled && root.isConnected) {
          setPose('idle');
          root.classList.remove('is-talking','is-moving','is-winking');
        }
      }, 5200);
      return;
    }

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

  // v210: mantém o balão dentro da janela, abrindo para o lado com mais espaço.
  const positionSpeechPanel = () => {
    if (!root.isConnected) return;
    const launcherRect = launcher.getBoundingClientRect();
    const centerX = launcherRect.left + launcherRect.width / 2;
    const opensRight = centerX < window.innerWidth / 2;
    if (opensRight === root.classList.contains('is-panel-left')) return;
    const previousOffset = launcher.offsetLeft;
    root.classList.toggle('is-panel-left', opensRight);
    // Depois de arrastada, a mascote fica onde foi solta: só o balão muda de lado.
    if (root.style.left) {
      const maxLeft = Math.max(24, window.innerWidth - root.offsetWidth - 24);
      const left = parseFloat(root.style.left) - (launcher.offsetLeft - previousOffset);
      root.style.left = `${Math.min(Math.max(left, 24), maxLeft)}px`;
    }
  };
  positionSpeechPanel();
  window.addEventListener('resize', positionSpeechPanel, { passive: true });
  if (window.ResizeObserver) {
    const zundaraResizeObserver = new ResizeObserver(positionSpeechPanel);
    zundaraResizeObserver.observe(root);
  }
  launcher.addEventListener('pointerup', () => requestAnimationFrame(positionSpeechPanel));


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
  if (enabled && !isRecognitionPage) {
    setPose('wave');
    speak();
    window.setTimeout(() => { if (enabled && root.isConnected) setPose('idle'); }, 2200);
  } else if (isRecognitionPage) {
    if (enabled) {
      root.querySelector('strong').textContent = 'Reconhecimentos · Zundara';
      root.querySelector('p').textContent = 'Esta página explica as diferentes formas de identificação, certificação, delimitação e titulação. Esses processos não significam a mesma coisa.';
      panel.hidden = false;
      launcher.setAttribute('aria-expanded', 'true');
      setPose('wave');
      speak();
      window.setTimeout(() => {
        if (enabled && root.isConnected) setPose('idle');
      }, 2200);
    } else {
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      setPose('sleep');
    }
  }
})();