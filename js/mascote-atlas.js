/* Guia do Atlas — mascote educativo */
(() => {
  if (document.querySelector('.atlas-guide')) return;
  const page = location.pathname.toLowerCase();
  let message = 'Explore o mapa de Pernambuco, alterne entre municípios e recortes territoriais e consulte o ranking para conhecer os registros disponíveis.';
  if (page.includes('audiovisual')) {
    message = 'Nesta biblioteca você encontra documentários e vídeos relacionados às comunidades quilombolas. Consulte as informações de origem, autoria e créditos de cada registro.';
  } else if (page.includes('documental')) {
    message = 'Nesta biblioteca você pode consultar documentos e fontes para aprofundar a pesquisa. Observe sempre a instituição responsável, a data e a referência de cada material.';
  }
  const root = document.createElement('aside');
  root.className = 'atlas-guide';
  root.innerHTML = `
    <section class="atlas-guide__panel" id="atlas-guide-panel" role="status" hidden>
      <button class="atlas-guide__close" type="button" aria-label="Fechar orientação">×</button>
      <strong>Olá! Sou o guia do Atlas.</strong>
      <span class="atlas-guide__message"></span>
    </section>
    <button class="atlas-guide__launcher" type="button" aria-label="Abrir guia do Atlas" aria-expanded="false" aria-controls="atlas-guide-panel">
      <img src="assets/mascote-atlas.webp" alt="" width="256" height="256">
    </button>`;
  root.querySelector('.atlas-guide__message').textContent = message;
  const launcher = root.querySelector('.atlas-guide__launcher');
  const panel = root.querySelector('.atlas-guide__panel');
  const close = root.querySelector('.atlas-guide__close');
  const toggle = (open) => {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
  };
  launcher.addEventListener('click', () => toggle(panel.hidden));
  close.addEventListener('click', () => { toggle(false); launcher.focus(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { toggle(false); launcher.focus(); }
  });
  document.body.appendChild(root);
})();