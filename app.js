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
  const qrPatterns = Array.from({ length: 8 }, (_, index) => `assets/qr-${index}.svg`);
  const qrPreloads = qrPatterns.map((source) => { const image = new Image(); image.src = source; return image; });
  const qrIntervalMs = 2000;
  let qrIndex = 0;
  let qrTimer = null;
  function rotateQr() {
    qrIndex = (qrIndex + 1) % qrPatterns.length;
    $('#rotating-qr').src = qrPatterns[qrIndex];
  }
  function updateQrTimer() {
    clearInterval(qrTimer);
    qrTimer = null;
    if (currentPage === 'qr' && !document.hidden) qrTimer = setInterval(rotateQr, qrIntervalMs);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && currentPage === 'qr') rotateQr();
    updateQrTimer();
  });
  $('#sync-qr').addEventListener('click', () => {
    rotateQr();
    updateQrTimer();
    $('#sync-status').textContent = `Código sincronizado às ${new Date().toLocaleTimeString('pt-BR')}.`;
  });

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
    document.body.classList.toggle('qr-mode', page === 'qr');
    updateQrTimer();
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
  $$('[data-navigate]').forEach((button) => button.addEventListener('click', () => navigate(button.dataset.navigate)));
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
    showToast('Carteirinha atualizada.');
  });

  const dialog = $('#physical-dialog');
  const requestKey = 'carteirinha:physical-request:v1';
  let physicalRequest = null;
  try {
    const saved = JSON.parse(localStorage.getItem(requestKey));
    if (saved && typeof saved.id === 'string' && typeof saved.createdAt === 'string') physicalRequest = saved;
  } catch { /* The presentation works even when browser storage is unavailable. */ }

  function renderPhysicalRequest() {
    const requested = Boolean(physicalRequest);
    $('#physical-button').firstChild.textContent = requested ? 'Acompanhar carteirinha física' : 'Solicitar carteirinha física';
    $('#dialog-title').textContent = requested ? 'Sua carteirinha está a caminho.' : 'Sua carteirinha, também no bolso.';
    $('#physical-description').textContent = requested ? 'Acompanhe sua solicitação. A retirada será na Central de Atendimento ao Aluno.' : 'Confirme seus dados para solicitar sua carteirinha física.';
    $('#request-progress').hidden = !requested;
    if (requested) $('#request-progress strong').textContent = `Solicitação ${physicalRequest.id}`;
    $('#confirm-dialog').firstChild.textContent = requested ? 'Concluir' : 'Confirmar solicitação';
  }
  renderPhysicalRequest();
  $('#physical-button').addEventListener('click', () => { renderPhysicalRequest(); dialog.showModal(); });
  $('#close-dialog').addEventListener('click', () => dialog.close());
  $('#confirm-dialog').addEventListener('click', () => {
    if (physicalRequest) { dialog.close(); return; }
    // Client presentation: retain the request locally, without sending an order.
    physicalRequest = { id: `CT-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString() };
    try { localStorage.setItem(requestKey, JSON.stringify(physicalRequest)); } catch { /* Keep it in memory for this session. */ }
    renderPhysicalRequest();
    showToast('Solicitação registrada.');
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  } });

  // Fictional partners and coupons for the client presentation.
  const offers = [
    { id: 'cafe', category: 'food', categoryName: 'Alimentação', partner: 'Café do Campus', title: 'Uma pausa com 20% de desconto.', discount: '20% OFF', icon: 'coffee', theme: 'coffee', description: 'Do espresso ao cappuccino, sua pausa entre as aulas fica ainda melhor. Aproveite 20% de desconto em cafés e bebidas quentes.', coupon: 'CAMPUS20', terms: 'Apresente sua carteirinha e o cupom no atendimento. Válido para uma bebida por compra, de segunda a sexta. Não cumulativo.' },
    { id: 'cinema', category: 'culture', categoryName: 'Cultura', partner: 'Cine Aurora', title: 'Seu próximo filme por R$ 12.', discount: 'R$ 12', icon: 'film', theme: 'cinema', description: 'Uma boa história merece uma tela grande. Escolha seu filme e aproveite o ingresso especial para estudantes em sessões 2D.', coupon: 'AURORA12', terms: 'Apresente o cupom e sua carteirinha na bilheteria. Válido de segunda a quinta para sessões 2D, exceto feriados e pré-estreias.' },
    { id: 'livros', category: 'education', categoryName: 'Educação', partner: 'Livraria Horizonte', title: 'Mais histórias, 15% a menos.', discount: '15% OFF', icon: 'book', theme: 'books', description: 'Dos livros da faculdade à próxima leitura favorita. Aproveite 15% de desconto em livros e cadernos selecionados.', coupon: 'HORIZONTE15', terms: 'Informe o cupom no atendimento e apresente sua carteirinha. Válido para livros e cadernos selecionados. Não cumulativo com outras promoções.' },
    { id: 'movimento', category: 'wellness', categoryName: 'Bem-estar', partner: 'Movimento Studio', title: 'Cuide de você com 25% OFF.', discount: '25% OFF', icon: 'heart', theme: 'wellness', description: 'Encontre um tempo para você. Garanta 25% de desconto no primeiro mês de aulas de pilates, alongamento ou treinamento funcional.', coupon: 'MOVIMENTO25', terms: 'Informe o cupom ao agendar a primeira aula. Válido para novas matrículas e um plano por estudante, sujeito à disponibilidade de turmas.' },
  ];
  let selectedOffer = null;
  function renderOffers(category = 'all') {
    const filtered = offers.filter((offer) => category === 'all' || offer.category === category);
    const list = $('#offers-list');
    list.replaceChildren();
    filtered.forEach((offer) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `offer-card ${offer.theme}`;
      button.dataset.offer = offer.id;
      button.innerHTML = `<span class="offer-art" aria-hidden="true"><span class="offer-partner-icon"><svg><use href="#i-${offer.icon}"/></svg></span><strong>${offer.discount}</strong><span class="offer-art-circle"></span></span><span class="offer-body"><span class="offer-category">${offer.categoryName}</span><strong>${offer.partner}</strong><span class="offer-title">${offer.title}</span><span class="offer-cta">Ver benefício <svg><use href="#i-arrow"/></svg></span></span>`;
      button.addEventListener('click', () => openOffer(offer));
      list.append(button);
    });
    $('#offers-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'benefício disponível' : 'benefícios disponíveis'}`;
    $$('[data-category]').forEach((button) => {
      const active = button.dataset.category === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  $$('[data-category]').forEach((button) => button.addEventListener('click', () => renderOffers(button.dataset.category)));
  const offerDialog = $('#offer-dialog');
  function openOffer(offer) {
    selectedOffer = offer;
    $('#offer-partner').textContent = offer.partner;
    $('#offer-dialog-title').textContent = offer.title;
    $('#offer-description').textContent = offer.description;
    $('#offer-coupon').textContent = offer.coupon;
    $('#offer-terms').textContent = offer.terms;
    $('#copy-status').textContent = '';
    $('#offer-dialog-icon use').setAttribute('href', `#i-${offer.icon}`);
    offerDialog.showModal();
  }
  $('#close-offer').addEventListener('click', () => offerDialog.close());
  offerDialog.addEventListener('click', (event) => {
    if (event.target !== offerDialog) return;
    const bounds = offerDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) offerDialog.close();
  });
  $('#copy-coupon').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(selectedOffer.coupon);
      $('#copy-status').textContent = 'Cupom copiado. Aproveite seu benefício!';
    } catch {
      $('#copy-status').textContent = 'Toque e segure no código acima para copiar.';
    }
  });
  renderOffers();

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
    let hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloading) { reloading = true; window.location.reload(); }
      hadController = true;
    });
    $('#connection-status').textContent = 'Preparando acesso offline…';
    try {
      await navigator.serviceWorker.register('./sw.js?release=0.4.0', { scope: './', updateViaCache: 'none' });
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
