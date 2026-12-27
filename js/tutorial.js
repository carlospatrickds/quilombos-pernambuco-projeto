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

// Vídeo do tutorial. O arquivo fica no próprio site e só é baixado quando a pessoa toca para assistir.
// O YouTube (data-youtube, na seção #video) é a segunda opção.
(() => {
  const section = document.getElementById('video');
  if (!section) return;
  const player = section.querySelector('.tutorial-player');
  const video = player.querySelector('video');
  const link = section.dataset.youtube.trim();
  const id = /^[\w-]{11}$/.test(link) ? link : link.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/)?.[1];
  let youtube = false;

  function notice(titleText, bodyText) {
    const box = document.createElement('div');
    box.className = 'video-sem-internet';
    const title = document.createElement('strong');
    title.textContent = titleText;
    const text = document.createElement('p');
    text.textContent = bodyText;
    box.append(title, text);
    video.pause();
    player.replaceChildren(box);
  }

  function showYoutube(start, autoplay) {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&start=${start}${autoplay ? '&autoplay=1' : ''}`;
    iframe.title = 'Tutorial do Atlas em vídeo, no YouTube';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    video.pause();
    player.replaceChildren(iframe);
  }

  // Sem "start", só mostra o vídeo, sem baixar nada.
  function show(start) {
    if (window.atlasSemInternet?.()) {
      notice('Este vídeo precisa de internet', 'Ele não é guardado no aparelho. O tutorial escrito continua disponível aqui. Quando a conexão voltar, o vídeo aparece neste espaço.');
      return;
    }
    if (youtube) { showYoutube(start ?? 0, start !== undefined); return; }
    if (video.parentNode !== player) player.replaceChildren(video);
    if (start === undefined) return;
    if (video.error) video.load();
    const seek = () => { video.currentTime = start; };
    if (video.readyState) seek();
    else video.addEventListener('loadedmetadata', seek, { once: true });
    video.play().catch(() => {});
  }

  video.addEventListener('error', () => {
    if (youtube || window.atlasSemInternet?.()) { show(); return; }
    notice('O vídeo não abriu', id ? 'Tente de novo mais tarde ou use o botão abaixo para assistir pelo YouTube.' : 'Tente de novo mais tarde. O tutorial escrito continua disponível aqui.');
  });

  // Não interrompe quem já está assistindo ao que foi baixado.
  document.addEventListener('atlas:conexao', () => {
    if (!youtube && video.parentNode === player && !video.paused) return;
    show();
  });

  if (id) {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.className = 'tutorial-assistir';
    choice.textContent = 'Assistir pelo YouTube';
    choice.addEventListener('click', () => {
      youtube = !youtube;
      choice.textContent = youtube ? 'Voltar ao vídeo do Atlas' : 'Assistir pelo YouTube';
      show();
    });
    player.after(choice);
  }
  show();

  document.querySelectorAll('.tutorial-passo').forEach(step => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tutorial-assistir';
    button.textContent = '▶ Assistir a esta parte';
    button.setAttribute('aria-label', `Assistir a esta parte: ${step.querySelector('h2').textContent}`);
    button.addEventListener('click', () => {
      show(Number(step.dataset.inicio));
      section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    step.querySelector('h2').after(button);
  });
})();
