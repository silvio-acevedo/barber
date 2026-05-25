const Reviews = (() => {
  let track, cards, dots;
  let current = 0;
  let perPage = 1;
  let total = 0;
  let autoTimer = null;

  function getPerPage() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640)  return 2;
    return 1;
  }

  function maxIndex() {
    return Math.max(0, total - perPage);
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));

    const cardWidth = cards[0].offsetWidth;
    const gap = 20; // --space-5
    track.style.transform = `translateX(-${current * (cardWidth + gap)}px)`;

    // Dots
    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    // Botones
    const btnPrev = document.querySelector('.reviews__btn--prev');
    const btnNext = document.querySelector('.reviews__btn--next');
    if (btnPrev) btnPrev.disabled = current === 0;
    if (btnNext) btnNext.disabled = current >= maxIndex();
  }

  function buildDots() {
    const container = document.querySelector('.reviews__dots');
    if (!container) return;
    container.innerHTML = '';
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.className = 'reviews__dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Ir a reseña ${i + 1}`);
      btn.addEventListener('click', () => { stopAuto(); goTo(i); });
      container.appendChild(btn);
    }
    dots = container.querySelectorAll('.reviews__dot');
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => {
      goTo(current >= maxIndex() ? 0 : current + 1);
    }, 5000);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  function initControls() {
    const btnPrev = document.querySelector('.reviews__btn--prev');
    const btnNext = document.querySelector('.reviews__btn--next');

    btnPrev?.addEventListener('click', () => { stopAuto(); goTo(current - 1); });
    btnNext?.addEventListener('click', () => { stopAuto(); goTo(current + 1); });

    // Pausa al hover
    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);

    // Swipe táctil
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        stopAuto();
        diff > 0 ? goTo(current + 1) : goTo(current - 1);
      }
    });
  }

  function initResize() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newPer = getPerPage();
        if (newPer !== perPage) {
          perPage = newPer;
          current = 0;
          buildDots();
          goTo(0);
        }
      }, 200);
    });
  }

  function init() {
    track = document.querySelector('.reviews__track');
    if (!track) return;

    cards = track.querySelectorAll('.review-card');
    total = cards.length;
    perPage = getPerPage();

    buildDots();
    initControls();
    initResize();
    goTo(0);
    startAuto();
  }

  return { init };
})();
