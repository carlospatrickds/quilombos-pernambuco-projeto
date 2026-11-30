const button = document.querySelector('#sankofa-audio-button');
const audio = document.querySelector('#sankofa-audio');
const status = document.querySelector('#sankofa-audio-status');
if (button && audio) {
  const icon = button.querySelector('.sankofa-audio-icon');
  const label = button.querySelector('.sankofa-audio-label');
  const reset = () => {
    button.setAttribute('aria-pressed', 'false');
    icon.textContent = '▶';
    label.textContent = 'Ouvir pronúncia';
  };
  button.addEventListener('click', async () => {
    if (!audio.paused) {
      audio.pause();
      reset();
      status.textContent = 'Reprodução pausada.';
      return;
    }
    try {
      await audio.play();
      button.setAttribute('aria-pressed', 'true');
      icon.textContent = 'Ⅱ';
      label.textContent = 'Pausar áudio';
      status.textContent = 'Reproduzindo a gravação de pronúncia.';
    } catch (error) {
      reset();
      status.textContent = 'Não foi possível carregar o áudio. Verifique se o arquivo assets/adinkra/sankofa.mp3 foi publicado.';
    }
  });
  audio.addEventListener('ended', () => {
    reset();
    status.textContent = 'Reprodução concluída.';
  });
  audio.addEventListener('error', () => {
    reset();
    status.textContent = 'Áudio ainda não disponível no site.';
  });
}
