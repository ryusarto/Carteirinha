(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const student = window.STUDENT;
  $$('[data-field]').forEach((element) => { element.textContent = student[element.dataset.field] ?? ''; });

  const card = $('#student-card');
  const stage = $('#card-stage');
  let side = 'front';
  let currentPage = 'wallet';
  let toastTimeout;

  function showToast(message) {
    clearTimeout(toastTimeout);
    $('#toast').textContent = message;
    $('#toast').classList.add('visible');
    toastTimeout = setTimeout(() => $('#toast').classList.remove('visible'), 3200);
  }

  function setSide(nextSide) {
    if (nextSide !== side && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      card.getAnimations().forEach((animation) => animation.cancel());
      card.animate([{ opacity: .3, transform: 'scaleX(.85)' }, { opacity: 1, transform: 'scaleX(1)' }], { duration: 260, easing: 'ease-out' });
    }
    side = nextSide;
    const isBack = side === 'back';
    card.classList.toggle('flipped', isBack);
    card.setAttribute('aria-pressed', String(isBack));
    card.setAttribute('aria-label', `Carteirinha, ${isBack ? 'verso' : 'frente'}. Toque para mostrar ${isBack ? 'a frente' : 'o verso'}.`);
    $('#card-front').setAttribute('aria-hidden', String(isBack));
    $('#card-front').inert = isBack;
    $('#card-back').setAttribute('aria-hidden', String(!isBack));
    $('#card-back').inert = !isBack;
    $('#flip-button span').textContent = isBack ? 'Ver frente' : 'Ver verso';
    $$('.side-dot').forEach((dot) => {
      const selected = dot.dataset.side === side;
      dot.classList.toggle('active', selected);
      dot.setAttribute('aria-pressed', String(selected));
    });
  }

  const toggleSide = () => setSide(side === 'front' ? 'back' : 'front');
  $('#flip-button').addEventListener('click', toggleSide);
  $$('.side-dot').forEach((dot) => dot.addEventListener('click', () => setSide(dot.dataset.side)));

  // The click generated after a swipe must not flip the card a second time.
  let gestureStart = null;
  let suppressClick = false;
  card.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    suppressClick = false;
    gestureStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointerup', (event) => {
    if (!gestureStart || gestureStart.id !== event.pointerId) return;
    const dx = event.clientX - gestureStart.x;
    const dy = event.clientY - gestureStart.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick = true;
      toggleSide();
    }
    gestureStart = null;
  });
  card.addEventListener('pointercancel', () => { gestureStart = null; });
  card.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    toggleSide();
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      toggleSide();
    }
  });

  function fitCard() {
    if (stage.clientWidth) stage.style.setProperty('--card-scale', stage.clientWidth / 300);
  }
  new ResizeObserver(fitCard).observe(stage);
  fitCard();

  function navigate(page, updateHash = true) {
    if (!['wallet', 'home', 'offers', 'qr'].includes(page)) page = 'wallet';
    currentPage = page;
    ['wallet', 'home', 'offers', 'qr'].forEach((name) => { $(`#${name}-page`).hidden = name !== page; });
    $$('.bottom-nav button').forEach((button) => {
      const active = button.dataset.page === page;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    if (updateHash) history.replaceState(null, '', `#${page === 'wallet' ? 'carteirinha' : page}`);
    $('#back-button').setAttribute('aria-label', page === 'wallet' ? 'Voltar para o início' : 'Voltar para a carteirinha');
    document.title = `${({ wallet: 'Carteirinha digital', home: 'Início', offers: 'Ofertas', qr: 'QR Code' })[page]} · Henrique`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    fitCard();
  }
  $$('.bottom-nav button').forEach((button) => button.addEventListener('click', () => navigate(button.dataset.page)));
  $('#back-button').addEventListener('click', () => navigate(currentPage === 'wallet' ? 'home' : 'wallet'));
  $('#open-wallet').addEventListener('click', () => navigate('wallet'));
  $$('.wordmark, [data-return]').forEach((button) => button.addEventListener('click', (event) => { event.preventDefault(); navigate('wallet'); }));
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1) === 'carteirinha' ? 'wallet' : location.hash.slice(1), false));
  navigate(location.hash.slice(1) === 'carteirinha' ? 'wallet' : location.hash.slice(1), false);

  $('#refresh-button').addEventListener('click', async () => {
    const button = $('#refresh-button');
    if (button.disabled) return;
    button.disabled = true;
    button.classList.add('refreshing');
    await new Promise((resolve) => setTimeout(resolve, 650));
    setSide('front');
    button.classList.remove('refreshing');
    button.disabled = false;
    showToast('Dados de demonstração atualizados.');
  });

  const dialog = $('#physical-dialog');
  $('#physical-button').addEventListener('click', () => dialog.showModal());
  $('#close-dialog').addEventListener('click', () => dialog.close());
  $('#confirm-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  } });

  let offlineReady = false;
  function updateConnectionStatus() {
    $('#connection-status').textContent = offlineReady
      ? (navigator.onLine ? 'Pronta para usar offline neste aparelho.' : 'Sem internet · carteirinha disponível neste aparelho.')
      : 'Seus dados, sempre à mão.';
  }
  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);

  async function prepareOffline() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    $('#connection-status').textContent = 'Preparando acesso offline…';
    try {
      await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' });
      await navigator.serviceWorker.ready;
      offlineReady = true;
      updateConnectionStatus();
    } catch (error) {
      $('#connection-status').textContent = 'Não foi possível preparar o acesso offline. Tente novamente com internet.';
      console.warn('Acesso offline indisponível:', error);
    }
  }
  prepareOffline();
})();
