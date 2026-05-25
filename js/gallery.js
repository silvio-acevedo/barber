const Gallery = (() => {
  let current = 0;
  let items = [];
  let lightbox, lbImg, lbTag, lbTitle, lbCounter;

  function buildLightbox() {
    lightbox = document.querySelector('.lightbox');
    lbImg     = lightbox.querySelector('.lightbox__img');
    lbTag     = lightbox.querySelector('.lightbox__caption-tag');
    lbTitle   = lightbox.querySelector('.lightbox__caption-title');
    lbCounter = lightbox.querySelector('.lightbox__counter');
  }

  function open(index) {
    current = index;
    render();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function prev() {
    current = (current - 1 + items.length) % items.length;
    render();
  }

  function next() {
    current = (current + 1) % items.length;
    render();
  }

  function render() {
    const item = items[current];
    // Fade out → swap → fade in
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = item.src;
      lbImg.alt = item.title;
      lbTag.textContent   = item.tag;
      lbTitle.textContent = item.title;
      lbCounter.textContent = `${current + 1} / ${items.length}`;
      lbImg.style.opacity = '1';
    }, 150);
  }

  function initGrid() {
    const cards = document.querySelectorAll('.gallery__item');
    items = Array.from(cards).map(card => ({
      src:   card.querySelector('img').src,
      tag:   card.dataset.tag   || '',
      title: card.dataset.title || '',
    }));

    cards.forEach((card, i) => {
      card.addEventListener('click', () => open(i));
      card.setAttribute('tabindex', '0');
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });
  }

  function initLightboxControls() {
    // Backdrop click
    lightbox.querySelector('.lightbox__backdrop').addEventListener('click', close);

    // Botones
    lightbox.querySelector('.lightbox__close').addEventListener('click', close);
    lightbox.querySelector('.lightbox__prev').addEventListener('click', (e) => { e.stopPropagation(); prev(); });
    lightbox.querySelector('.lightbox__next').addEventListener('click', (e) => { e.stopPropagation(); next(); });

    // Teclado
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape')      close();
      if (e.key === 'ArrowLeft')   prev();
      if (e.key === 'ArrowRight')  next();
    });

    // Swipe táctil
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    });

    // Transición suave de imagen
    lbImg.style.transition = 'opacity 0.15s ease';
  }

  function init() {
    buildLightbox();
    initGrid();
    initLightboxControls();
  }

  return { init };
})();
