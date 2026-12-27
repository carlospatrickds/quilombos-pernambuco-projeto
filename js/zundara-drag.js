/* Zundara arrastável — v264
   Movimentação livre temporária: não grava posição no localStorage.
   Este arquivo só acompanha o dedo ou o mouse. Quem mantém a mascote e o balão
   dentro da tela é positionSpeechPanel, em mascote-atlas.js.
*/
(() => {
  const DRAG_THRESHOLD = 5;

  function initializeZundaraDrag() {
    const root = document.querySelector('.atlas-guide');
    const launcher = root?.querySelector('.atlas-guide__launcher');
    if (!root || !launcher || launcher.dataset.dragReady === 'true') return false;

    launcher.dataset.dragReady = 'true';

    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;
    let moved = false;
    let suppressClick = false;

    const moveTo = (left, top) => root.dispatchEvent(new CustomEvent('zundara:move', { detail: { left, top } }));

    const onPointerDown = (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      if (pointerId !== null) return;

      // Touch and pen are supported through Pointer Events.
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;

      const rect = root.getBoundingClientRect();
      offsetX = event.clientX - rect.left - launcher.offsetLeft;
      offsetY = event.clientY - rect.top - launcher.offsetTop;
      moved = false;

      launcher.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (pointerId === null || event.pointerId !== pointerId) return;

      const dx = event.clientX - startX;
      const dy = event.clientY - startY;

      if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

      if (!moved) {
        moved = true;
        root.classList.add('is-dragging');
      }

      event.preventDefault();
      moveTo(event.clientX - offsetX, event.clientY - offsetY);
    };

    const finishPointer = (event) => {
      if (pointerId === null || (event && event.pointerId !== pointerId)) return;

      if (moved) {
        suppressClick = true;
        root.classList.remove('is-dragging');
        // The browser emits click after pointerup. Suppress only that click,
        // leaving ordinary taps/clicks available for Zundara's existing actions.
        window.setTimeout(() => { suppressClick = false; }, 0);
      }

      try {
        if (launcher.hasPointerCapture?.(pointerId)) launcher.releasePointerCapture(pointerId);
      } catch (_) {}

      pointerId = null;
      moved = false;
    };

    launcher.addEventListener('pointerdown', onPointerDown);
    launcher.addEventListener('pointermove', onPointerMove, { passive: false });
    launcher.addEventListener('pointerup', finishPointer);
    launcher.addEventListener('pointercancel', finishPointer);
    launcher.addEventListener('lostpointercapture', finishPointer);

    launcher.addEventListener('click', (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }, true);

    // Impede que o navegador arraste a imagem ou uma seleção de texto no lugar da mascote.
    launcher.addEventListener('mousedown', (event) => event.preventDefault());
    launcher.addEventListener('dragstart', (event) => event.preventDefault());

    return true;
  }

  if (!initializeZundaraDrag()) {
    const observer = new MutationObserver(() => {
      if (initializeZundaraDrag()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
