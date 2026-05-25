const Services = (() => {
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    targets.forEach(el => observer.observe(el));
  }

  // Redirige al formulario de turno con el servicio preseleccionado
  function initCardLinks() {
    document.querySelectorAll('.service-card__cta').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const service = btn.closest('.service-card').dataset.service;
        const turnos = document.querySelector('#turnos');
        if (turnos) {
          turnos.scrollIntoView({ behavior: 'smooth' });
          // Pre-selecciona el servicio en el formulario (se implementa con el form)
          const select = document.querySelector('#form-service');
          if (select && service) select.value = service;
        }
      });
    });
  }

  function init() {
    initScrollReveal();
    initCardLinks();
  }

  return { init };
})();
