// Conexão do Atlas: registra a cópia do aparelho e avisa o que depende de internet.
(() => {
  const FOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><rect width="640" height="420" fill="#EDE6D8"/><text x="320" y="205" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#783F32">Foto disponível com internet</text><text x="320" y="243" text-anchor="middle" font-family="sans-serif" font-size="19" fill="#705F4B">A imagem fica em outro site.</text></svg>');
  let semInternet = false;
  let aviso = null;

  const externo = endereco => /^https?:/.test(endereco || '') && new URL(endereco, location.href).origin !== location.origin;

  function mostrar(titulo, texto, tipo) {
    aviso?.remove();
    aviso = document.createElement('div');
    aviso.className = 'atlas-conexao' + (tipo ? ' ' + tipo : '');
    aviso.setAttribute('role', 'status');
    const corpo = document.createElement('div');
    const forte = document.createElement('strong');
    forte.textContent = titulo;
    const paragrafo = document.createElement('p');
    paragrafo.textContent = texto;
    corpo.append(forte, paragrafo);
    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.textContent = '×';
    fechar.setAttribute('aria-label', 'Fechar aviso');
    fechar.addEventListener('click', () => { aviso?.remove(); aviso = null; });
    aviso.append(corpo, fechar);
    document.body.append(aviso);
  }

  function trocarFoto(imagem) {
    if (!semInternet || imagem.dataset.fotoOriginal || !externo(imagem.src)) return;
    imagem.dataset.fotoOriginal = imagem.src;
    imagem.src = FOTO;
  }

  function mudar(valor) {
    if (valor === semInternet) return;
    semInternet = valor;
    document.documentElement.classList.toggle('sem-internet', valor);
    if (valor) {
      document.querySelectorAll('img').forEach(imagem => { if (imagem.complete && !imagem.naturalWidth) trocarFoto(imagem); });
      if (!sessionStorage.getItem('atlas-aviso-sem-internet')) {
        sessionStorage.setItem('atlas-aviso-sem-internet', '1');
        mostrar('Você está sem internet', 'Os mapas, os dados do Censo, as histórias e os relatórios continuam funcionando. Vídeos, algumas fotos e links para outros sites precisam de conexão.');
      }
    } else {
      sessionStorage.removeItem('atlas-aviso-sem-internet');
      document.querySelectorAll('img[data-foto-original]').forEach(imagem => { imagem.src = imagem.dataset.fotoOriginal; delete imagem.dataset.fotoOriginal; });
      mostrar('A internet voltou', 'Vídeos, fotos e links já podem ser abertos.', 'conectado');
      const atual = aviso;
      setTimeout(() => { if (aviso === atual) { aviso.remove(); aviso = null; } }, 6000);
    }
    document.dispatchEvent(new CustomEvent('atlas:conexao', { detail: { semInternet } }));
  }

  // O aparelho pode estar em um Wi-Fi sem internet; por isso o Atlas também testa a conexão.
  async function conferir() {
    if (!navigator.onLine) { mudar(true); return; }
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 10000);
    try {
      const resposta = await fetch('manifest.webmanifest?sem-copia=' + Date.now(), { cache: 'no-store', signal: controle.signal });
      mudar(!resposta.ok);
    } catch { mudar(true); }
    clearTimeout(limite);
  }

  window.atlasSemInternet = () => semInternet;
  window.addEventListener('offline', () => mudar(true));
  window.addEventListener('online', conferir);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) conferir(); });
  document.addEventListener('error', event => { if (event.target instanceof HTMLImageElement) trocarFoto(event.target); }, true);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!semInternet || !link || !externo(link.href)) return;
    event.preventDefault();
    mostrar('Este link precisa de internet', 'Ele abre uma página de outro site. Tente de novo quando houver conexão.');
    conferir();
  }, true);
  conferir();

  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('sw.js');
      const registro = await navigator.serviceWorker.ready;
      if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.();
      const canal = new MessageChannel();
      canal.port1.onmessage = ({ data }) => {
        if (!data.pronto || semInternet || localStorage.getItem('atlas-copia-pronta')) return;
        localStorage.setItem('atlas-copia-pronta', '1');
        mostrar('Atlas pronto para usar sem internet', 'Os mapas e os dados já estão guardados neste aparelho. Os vídeos continuam precisando de conexão.', 'conectado');
      };
      registro.active.postMessage('preparar', [canal.port2]);
    } catch (erro) { console.warn('O Atlas não pôde guardar a cópia para uso sem internet:', erro); }
  });
})();
