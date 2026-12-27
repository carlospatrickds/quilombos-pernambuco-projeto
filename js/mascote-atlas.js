/* Zundara — mascote-guia interativo */
(() => {
  if (document.querySelector('.atlas-guide')) return;
  const path = location.pathname.toLowerCase();
  const pageText = (() => {
    if (path.includes('biblioteca-audiovisual')) return ['Biblioteca Audiovisual','Aqui você encontra vídeos e documentários relacionados às comunidades quilombolas de Pernambuco. Abra cada registro para conhecer sua origem, autoria e informações de crédito.'];
    if (path.includes('biblioteca-documental')) return ['Biblioteca Documental','Aqui estão reunidos documentos, publicações e fontes de consulta. Observe a instituição responsável, a data e a referência de cada material.'];
    if (path.includes('biblioteca')) return ['Biblioteca Visual','Explore os registros visuais catalogados no Atlas. Cada imagem deve ser lida junto de sua identificação, contexto e crédito.'];
    if (path.includes('reconhecimentos')) return ['Reconhecimentos','Esta página explica as diferentes formas de identificação, certificação, delimitação e titulação. Esses processos não significam a mesma coisa.'];
    if (path.includes('jogos')) return ['Jogos do Atlas','Escolha um jogo! Todos trazem comunidades quilombolas de Pernambuco. Para jogar no papel, baixe uma ficha em PDF.'];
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
    <section class="atlas-guide__panel" id="zundara-panel">
      <button class="atlas-guide__close" type="button" aria-label="Fechar fala">×</button>
      <div role="status"><strong></strong><p></p></div>
      <div class="atlas-guide__extra" hidden></div>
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
  // O balão se fecha sozinho depois do tempo de leitura. Mouse ou foco sobre ele pausam a contagem.
  let panelTimer = null;
  const schedulePanelClose = () => {
    window.clearTimeout(panelTimer);
    if (panel.hidden) return;
    const length = panel.textContent.trim().length;
    panelTimer = window.setTimeout(() => {
      if (panel.matches(':hover') || panel.contains(document.activeElement)) { schedulePanelClose(); return; }
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      root.classList.remove('is-talking', 'is-moving');
    }, Math.max(8000, length * 80));
  };
  const extra = root.querySelector('.atlas-guide__extra');
  const clearExtra = () => { extra.replaceChildren(); extra.hidden = true; root.classList.remove('is-tour'); };
  const tourActive = () => { try { return Boolean(sessionStorage.getItem('atlas-zundara-tour')); } catch (_) { return false; } };
  const showPanel = (heading, text) => {
    clearExtra();
    root.querySelector('strong').textContent = heading;
    root.querySelector('p').textContent = text || '';
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    schedulePanelClose();
  };
  // Falas territoriais: Brasil, Nordeste, Pernambuco e itens selecionados no mapa.
  const speakTerritory = (title, text, pose = 'idle') => {
    // Durante o roteiro, as falas do mapa não interrompem a parada.
    if (!enabled || tourActive()) return;
    root.classList.remove('is-pernambuco-greeting');
    setPose(pose);
    showPanel(title, text);
    root.classList.remove('is-talking','is-moving','is-winking');
    void launcher.offsetWidth;
    root.classList.add('is-talking','is-moving');
  };
  const formatNumber = value => new Intl.NumberFormat('pt-BR').format(value);
  const populationSentence = value => Number.isFinite(value) && value > 0
    ? `${formatNumber(value)} ${value === 1 ? 'pessoa quilombola' : 'pessoas quilombolas'} no Censo 2022.`
    : 'O Atlas não tem número de população quilombola para este recorte.';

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

  const macroregionNames = {
    'NORTE':'Norte','NORDESTE':'Nordeste','SUDESTE':'Sudeste','SUL':'Sul','CENTRO-OESTE':'Centro-Oeste'
  };
  // Municípios com ficha de história no painel (mesmas comunidades do e-book).
  const communityWithHistory = {
    '2609600':'Portão do Gelo, Nação Xambá','2606200':'Povoação de São Lourenço','2606002':'Castainho',
    '2612208':'Conceição das Crioulas','2608750':'Lambedor'
  };

  let lastMunicipalityCode = null;
  let municipalitySpeechStage = 0;

  window.addEventListener('atlas:map-item-selected', (event) => {
    const { kind, name, view, population, communityCount, communitySource, hasCommunity, hasQuilombolaPopulation, code, communityName } = event.detail || {};
    if (!name) return;

    if (kind === 'state' && activeTerritorialScale === 'nordeste') {
      speakTerritory(name, populationSentence(population), 'nordeste');
    } else if (kind === 'state' && activeTerritorialScale === 'brasil') {
      const stateCode = String(event.detail?.code || '');
      const macroregion = macroregionByStateCode[stateCode];
      if (macroregion) speakTerritory(name, `${populationSentence(population)} Fica na região ${macroregionNames[macroregion]}.`, 'idle');
    } else if (kind === 'macroregion' && activeTerritorialScale === 'brasil') {
      speakTerritory(name, populationSentence(population), 'idle');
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
        const community = communityWithHistory[municipalityKey];
        speakTerritory('Memória viva', community
          ? `A história de ${community} está no painel deste município. Vale a leitura!`
          : 'Lembre-se: onde há pessoas quilombolas, há história viva!', 'hearts');
        municipalitySpeechStage = 2;
      } else {
        lastMunicipalityCode = municipalityKey;
        const facts = [];
        if (hasPopulation) facts.push(populationSentence(population));
        if (hasIdentifiedCommunity) {
          const source = communitySource ? ` (${communitySource})` : '';
          facts.push(communityCount === 1 ? `1 comunidade registrada${source}.` : `${formatNumber(communityCount)} comunidades registradas${source}.`);
        }
        if (facts.length) {
          speakTerritory(name, facts.join(' '), 'idle');
          municipalitySpeechStage = 1;
        } else {
          speakTerritory(name, 'Não encontrei registro quilombola nas bases usadas pelo Atlas. Isso não prova que não exista: cada base tem seus limites.', 'idle');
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
  let enabled = localStorage.getItem(preferenceKey) !== 'false';
  const displayModeKey = 'atlas-zundara-display-mode';
  let displayMode = localStorage.getItem(displayModeKey) === 'hidden' ? 'hidden' : 'sleep';
  const controlBar = document.createElement('div');
  controlBar.className = 'atlas-guide__controlbar';
  controlBar.innerHTML = `
    <button type="button" class="atlas-guide__menu" aria-expanded="false" aria-controls="zundara-options"></button>
    <div class="atlas-guide__options" id="zundara-options" role="group" aria-label="Opções da Zundara" hidden>
      <button type="button" class="atlas-guide__option" data-state="awake">Acordar</button>
      <button type="button" class="atlas-guide__option" data-state="sleep">Dormir</button>
      <button type="button" class="atlas-guide__option" data-state="hidden">Esconder</button>
    </div>`;
  root.appendChild(controlBar);
  const menuButton = controlBar.querySelector('.atlas-guide__menu');
  const options = controlBar.querySelector('.atlas-guide__options');
  const optionButtons = [...options.querySelectorAll('[data-state]')];
  const currentState = () => enabled ? 'awake' : displayMode;

  const setMenuOpen = open => {
    options.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
  };

  const applyPreference = () => {
    const state = currentState();
    root.classList.toggle('is-disabled', !enabled);
    root.classList.toggle('is-sleeping', state === 'sleep');
    root.classList.toggle('is-sleep-hidden', state === 'hidden');
    setPose(enabled ? 'idle' : 'sleep');
    if (!enabled) panel.hidden = true;
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
    launcher.setAttribute('aria-label', state === 'sleep' ? 'Acordar Zundara' : 'Conversar com Zundara');
    // Escondida, resta só um botão com nome para chamá-la de volta.
    menuButton.textContent = state === 'hidden' ? 'Chamar Zundara' : '⋯';
    menuButton.classList.toggle('is-call', state === 'hidden');
    menuButton.setAttribute('aria-label', state === 'hidden' ? 'Chamar Zundara' : 'Opções da Zundara');
    menuButton.title = state === 'hidden' ? '' : 'Opções da Zundara';
    optionButtons.forEach(button => { button.hidden = button.dataset.state === state; });
  };

  const changeState = state => {
    enabled = state === 'awake';
    if (!enabled) displayMode = state;
    localStorage.setItem(preferenceKey, String(enabled));
    localStorage.setItem(displayModeKey, displayMode);
    setMenuOpen(false);
    applyPreference();
  };

  menuButton.addEventListener('click', () => {
    if (currentState() === 'hidden') changeState('awake');
    else setMenuOpen(options.hidden);
  });
  optionButtons.forEach(button => button.addEventListener('click', () => {
    changeState(button.dataset.state);
    menuButton.focus();
  }));
  document.addEventListener('pointerdown', event => {
    if (!controlBar.contains(event.target)) setMenuOpen(false);
  });

  // A apresentação abre sozinha só na primeira página da visita.
  // Nas demais, a explicação da página aparece no primeiro clique na mascote.
  const greetedKey = 'atlas-zundara-greeted';
  let greetNow = true;
  try {
    greetNow = sessionStorage.getItem(greetedKey) !== 'true';
    if (enabled) sessionStorage.setItem(greetedKey, 'true');
  } catch (_) {}
  let pageIntroPending = !greetNow || !enabled;
  if (!greetNow) panel.hidden = true;

  applyPreference();

  const speak = () => {
    root.classList.remove('is-talking','is-moving');
    void launcher.offsetWidth;
    root.classList.add('is-talking');
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
  };
  // Balão com botões (convite e paradas do roteiro): fica aberto até a pessoa agir.
  const showTour = ({ title: heading, text, pose = 'wave', build }) => {
    if (!enabled) return;
    showPanel(heading, text);
    window.clearTimeout(panelTimer);
    root.classList.add('is-tour');
    build(extra);
    extra.hidden = false;
    setPose(pose);
    root.classList.remove('is-talking','is-moving');
    void launcher.offsetWidth;
    root.classList.add('is-talking');
    window.clearTimeout(window.__zundaraPoseTimer);
    window.__zundaraPoseTimer = window.setTimeout(() => { if (enabled) setPose('idle'); }, 4000);
  };
  const closeTourPanel = () => {
    panel.hidden = true;
    clearExtra();
    launcher.setAttribute('aria-expanded', 'false');
  };
  let tourPromise = null;
  const loadTour = () => {
    tourPromise ||= import(new URL('js/roteiro-zundara.js?v=v256', document.baseURI).href)
      .then(module => module.createTour({
        isHome, showTour, closePanel: closeTourPanel,
        // Com o painel do município aberto à direita, a mascote passa para a esquerda.
        dock: active => { root.classList.toggle('is-docked-left', active); positionSpeechPanel(); }
      }))
      .catch(error => {
        console.error('Roteiro da Zundara indisponível:', error);
        tourPromise = null;
        sessionStorage.removeItem('atlas-zundara-tour');
        return null;
      });
    return tourPromise;
  };
  const inviteToTour = () => showTour({
    title: 'Quer fazer um passeio comigo?',
    text: 'São quatro paradas: o mapa, uma comunidade que você escolhe, um registro sobre ela e um direito.',
    build: host => {
      const row = document.createElement('div');
      row.className = 'zundara-tour__actions';
      [['Começar o passeio', () => loadTour().then(tour => tour?.start()), true], ['Agora não', closeTourPanel, false]]
        .forEach(([label, action, primary]) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'zundara-tour__button' + (primary ? ' is-primary' : '');
          button.textContent = label;
          button.addEventListener('click', action);
          row.append(button);
        });
      host.append(row);
    }
  });

  const toggle = () => {
    if (!enabled) { changeState('awake'); return; }

    if (tourActive()) { loadTour().then(tour => tour?.resume()); return; }

    if (pageIntroPending) {
      pageIntroPending = false;
      speakTerritory(isHome ? title : pageText[0] + ' · Zundara', message, 'wave');
      window.clearTimeout(window.__zundaraPoseTimer);
      window.__zundaraPoseTimer = window.setTimeout(() => { if (enabled) setPose('idle'); }, 2200);
      return;
    }

    if (isRecognitionPage) {
      const action = recognitionSequence[Math.min(recognitionStep, recognitionSequence.length - 1)];
      recognitionStep += 1;
      setPose(action.pose);
      showPanel(action.title, action.text);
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

    inviteToTour();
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
    if (event.key === 'Escape' && !options.hidden) { setMenuOpen(false); menuButton.focus(); return; }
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
      if (!enabled || !census.open || tourActive()) return;
      censusSequence += 1;
      root.classList.remove('is-talking','is-moving','is-winking');
      showPanel('Olha só! 🧭', 'Aqui estão as informações de como o Censo foi realizado: o IBGE identificou a população quilombola por meio da autodeclaração. As pessoas responderam se se consideravam quilombolas e informaram o nome de sua comunidade.');
      launcher.setAttribute('aria-expanded','true');
      void launcher.offsetWidth;
      setPose('wave');
      root.classList.add('is-talking','is-moving');
      window.setTimeout(() => {
        if (!enabled || tourActive() || !census.open || !root.isConnected || censusSequence < 1) return;
        root.classList.remove('is-talking','is-moving','is-winking');
        showPanel('Você sabia?', 'Este foi o primeiro Censo Demográfico do Brasil a identificar especificamente a população quilombola. Um marco para conhecer sua presença no país!');
        void launcher.offsetWidth;
        setPose('hearts');
        root.classList.add('is-winking','is-talking');
      }, 4300);
    }, 180);
  });
  if (enabled) {
    setPose('wave');
    if (tourActive()) loadTour().then(tour => tour?.resume(true));
    else if (greetNow) { speak(); schedulePanelClose(); }
    window.setTimeout(() => { if (enabled && root.isConnected) setPose('idle'); }, 2200);
  }
})();
