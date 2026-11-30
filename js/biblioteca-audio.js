// Reprodução dos áudios de pronúncia dos símbolos Adinkra.
document.querySelectorAll('.sankofa-audio-button').forEach((button) => {
  const card = button.closest('.library-card');
  const audio = card?.querySelector('audio[src$=".mp3"]');
  const status = card?.querySelector('.sankofa-audio-status');
  if (!audio) return;

  const icon = button.querySelector('.sankofa-audio-icon');
  const label = button.querySelector('.sankofa-audio-label');
  const reset = () => {
    button.setAttribute('aria-pressed', 'false');
    if (icon) icon.textContent = '▶';
    if (label) label.textContent = 'Ouvir pronúncia';
  };

  button.addEventListener('click', async () => {
    // Garante que apenas um dos três áudios toque por vez.
    document.querySelectorAll('.library-card audio[src$=".mp3"]').forEach((other) => {
      if (other !== audio) {
        other.pause();
        other.currentTime = 0;
        const otherButton = other.closest('.library-card')?.querySelector('.sankofa-audio-button');
        if (otherButton) {
          otherButton.setAttribute('aria-pressed', 'false');
          const otherIcon = otherButton.querySelector('.sankofa-audio-icon');
          const otherLabel = otherButton.querySelector('.sankofa-audio-label');
          if (otherIcon) otherIcon.textContent = '▶';
          if (otherLabel) otherLabel.textContent = 'Ouvir pronúncia';
        }
      }
    });

    if (!audio.paused) {
      audio.pause();
      reset();
      if (status) status.textContent = 'Reprodução pausada.';
      return;
    }
    try {
      await audio.play();
      button.setAttribute('aria-pressed', 'true');
      if (icon) icon.textContent = 'Ⅱ';
      if (label) label.textContent = 'Pausar áudio';
      if (status) status.textContent = 'Reproduzindo a gravação de pronúncia.';
    } catch (error) {
      reset();
      if (status) status.textContent = 'Não foi possível carregar o áudio. Verifique se o arquivo MP3 foi publicado.';
    }
  });

  audio.addEventListener('ended', () => {
    reset();
    if (status) status.textContent = 'Reprodução concluída.';
  });
  audio.addEventListener('error', () => {
    reset();
    if (status) status.textContent = 'Áudio ainda não disponível no site.';
  });
});