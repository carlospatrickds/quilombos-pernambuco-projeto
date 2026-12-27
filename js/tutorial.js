// Ampliar as imagens. Se o navegador não tiver <dialog>, o link abre a imagem sozinha.
(() => {
  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'tutorial-zoom';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '× Fechar imagem';
  const image = document.createElement('img');
  dialog.append(close, image);
  document.body.append(dialog);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll('.tutorial-figura > a').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const source = link.querySelector('img');
    image.src = link.href;
    image.alt = source.alt;
    image.classList.toggle('em-pe', source.height > source.width);
    dialog.showModal();
    dialog.scrollTo(0, 0);
  }));
})();

// Vídeo do tutorial. O link do YouTube fica em data-youtube, na seção #video de tutorial.html.
// Sem link, a seção do vídeo e os botões de cada passo não aparecem.
(() => {
  const section = document.getElementById('video');
  const link = section?.dataset.youtube.trim() || '';
  const id = /^[\w-]{11}$/.test(link) ? link : link.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/)?.[1];
  if (!id) return;
  const player = section.querySelector('.tutorial-player');

  function show(start = 0, autoplay = false) {
    player.replaceChildren();
    if (window.atlasSemInternet?.()) {
      const notice = document.createElement('div');
      notice.className = 'video-sem-internet';
      const title = document.createElement('strong');
      title.textContent = 'Este vídeo precisa de internet';
      const text = document.createElement('p');
      text.textContent = 'Ele fica no YouTube e não é guardado no aparelho. O tutorial escrito continua disponível aqui. Quando a conexão voltar, o vídeo aparece neste espaço.';
      notice.append(title, text);
      player.append(notice);
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&start=${start}${autoplay ? '&autoplay=1' : ''}`;
    iframe.title = 'Tutorial do Atlas em vídeo';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    player.append(iframe);
  }

  section.hidden = false;
  show();
  document.addEventListener('atlas:conexao', () => show());

  document.querySelectorAll('.tutorial-passo').forEach(step => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tutorial-assistir';
    button.textContent = '▶ Assistir a esta parte';
    button.setAttribute('aria-label', `Assistir a esta parte: ${step.querySelector('h2').textContent}`);
    button.addEventListener('click', () => {
      show(Number(step.dataset.inicio), true);
      section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    step.querySelector('h2').after(button);
  });
})();
