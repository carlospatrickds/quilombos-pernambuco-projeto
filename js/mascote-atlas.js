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
  const root = document.createElement('aside');
  root.className = 'atlas-guide';
  root.innerHTML = `
    <section class="atlas-guide__panel" id="zundara-panel" role="status">
      <button class="atlas-guide__close" type="button" aria-label="Fechar fala">×</button>
      <strong></strong><p></p>
    </section>
    <button class="atlas-guide__launcher" type="button" aria-label="Conversar com Zundara" aria-expanded="true" aria-controls="zundara-panel">
      <img src="assets/mascote-atlas.webp?v=20261206-zundara2" alt="Zundara, mascote-guia do Atlas" width="256" height="256">
    </button>`;
  root.querySelector('strong').textContent = isHome ? title : pageText[0] + ' · Zundara';
  root.querySelector('p').textContent = message;
  const launcher = root.querySelector('.atlas-guide__launcher');
  const panel = root.querySelector('.atlas-guide__panel');
  const close = root.querySelector('.atlas-guide__close');
  const speak = () => {
    root.classList.remove('is-talking','is-moving');
    void launcher.offsetWidth;
    root.classList.add('is-talking');
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
  };
  const toggle = () => {
    panel.hidden = !panel.hidden;
    root.classList.remove('is-talking','is-moving');
    void launcher.offsetWidth;
    root.classList.add('is-moving');
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) root.classList.add('is-talking');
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
  speak();
})();