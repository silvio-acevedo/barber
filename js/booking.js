const Booking = (() => {
  // ── Número de WhatsApp del negocio ─────────
  // CAMBIAR por el número real del cliente (solo dígitos, con código de país)
  const WA_NUMBER = '5491100000000';

  // ── Horarios disponibles ────────────────────
  const HORARIOS = [
    '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30',
    '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30',
    '18:00', '18:30', '19:00',
  ];

  // ── Nombres de servicios para el mensaje ───
  const SERVICIOS = {
    'corte-clasico':   'Corte Clásico',
    'fade':            'Fade / Degradado',
    'barba':           'Barba',
    'combo-premium':   'Combo Premium',
  };

  let form, successPanel;

  // ── Poblar grid de horarios (pills) ────────
  function buildHorarios() {
    const grid = document.querySelector('#time-slots-grid');
    if (!grid) return;
    HORARIOS.forEach(h => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'time-slot';
      btn.textContent = h;
      btn.dataset.value = h;
      btn.addEventListener('click', () => selectTimeSlot(btn, h));
      grid.appendChild(btn);
    });
  }

  function selectTimeSlot(btn, value) {
    const grid = document.querySelector('#time-slots-grid');
    grid.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    document.querySelector('#form-horario').value = value;
    clearError('form-horario');
  }

  // ── Custom select ───────────────────────────
  function initCustomSelect() {
    const customSelect = document.querySelector('#custom-servicio');
    const nativeSelect = document.querySelector('#form-servicio');
    if (!customSelect || !nativeSelect) return;

    const trigger = customSelect.querySelector('.custom-select__trigger');
    const valueEl  = customSelect.querySelector('.custom-select__value');
    const dropdown = customSelect.querySelector('.custom-select__dropdown');
    const options  = customSelect.querySelectorAll('.custom-select__option:not(.placeholder)');

    function openDropdown() {
      customSelect.classList.add('open');
      customSelect.setAttribute('aria-expanded', 'true');
      trigger.setAttribute('aria-expanded', 'true');
    }

    function closeDropdown() {
      customSelect.classList.remove('open');
      customSelect.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', () => {
      customSelect.classList.contains('open') ? closeDropdown() : openDropdown();
    });

    options.forEach(opt => {
      opt.addEventListener('click', () => {
        const val  = opt.dataset.value;
        const name = opt.querySelector('.custom-select__option-name').textContent;

        // Sync to native select
        nativeSelect.value = val;

        // Update trigger label
        valueEl.textContent = name;
        customSelect.classList.add('has-value');

        // Mark selected visually
        options.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');

        closeDropdown();
        clearError('form-servicio');
      });
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (!customSelect.contains(e.target)) closeDropdown();
    });

    // Keyboard: Escape closes
    trigger.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeDropdown();
    });
  }

  // ── Fecha mínima = hoy ──────────────────────
  function setMinDate() {
    const input = document.querySelector('#form-fecha');
    if (!input) return;
    const today = new Date().toISOString().split('T')[0];
    input.min = today;
  }

  // ── Validación por campo ────────────────────
  function getFieldError(id, value) {
    switch (id) {
      case 'form-nombre':
        if (!value.trim()) return 'El nombre es obligatorio';
        if (value.trim().length < 2) return 'Ingresá tu nombre completo';
        return null;
      case 'form-telefono':
        if (!value.trim()) return 'El teléfono es obligatorio';
        if (!/^\+?[\d\s\-()]{7,15}$/.test(value.trim())) return 'Ingresá un teléfono válido';
        return null;
      case 'form-servicio':
        if (!value) return 'Seleccioná un servicio';
        return null;
      case 'form-fecha':
        if (!value) return 'Seleccioná una fecha';
        return null;
      case 'form-horario':
        if (!value) return 'Seleccioná un horario';
        return null;
      default:
        return null;
    }
  }

  function showError(id, msg) {
    // For custom select: mark the custom-select wrapper
    if (id === 'form-servicio') {
      const cs = document.querySelector('#custom-servicio');
      const errorEl = cs?.closest('.field')?.querySelector('.field__error');
      cs?.classList.add('error');
      if (errorEl) { errorEl.textContent = msg; errorEl.classList.add('visible'); }
      return;
    }
    // For time slots: mark the grid wrapper
    if (id === 'form-horario') {
      const grid = document.querySelector('#time-slots-grid');
      const errorEl = grid?.closest('.field')?.querySelector('.field__error');
      grid?.classList.add('error');
      if (errorEl) { errorEl.textContent = msg; errorEl.classList.add('visible'); }
      return;
    }
    // Standard inputs
    const input = document.querySelector(`#${id}`);
    const errorEl = input?.closest('.field')?.querySelector('.field__error');
    if (!input || !errorEl) return;
    input.classList.add('error');
    errorEl.textContent = msg;
    errorEl.classList.add('visible');
  }

  function clearError(id) {
    if (id === 'form-servicio') {
      const cs = document.querySelector('#custom-servicio');
      const errorEl = cs?.closest('.field')?.querySelector('.field__error');
      cs?.classList.remove('error');
      errorEl?.classList.remove('visible');
      return;
    }
    if (id === 'form-horario') {
      const grid = document.querySelector('#time-slots-grid');
      const errorEl = grid?.closest('.field')?.querySelector('.field__error');
      grid?.classList.remove('error');
      errorEl?.classList.remove('visible');
      return;
    }
    const input = document.querySelector(`#${id}`);
    const errorEl = input?.closest('.field')?.querySelector('.field__error');
    if (!input || !errorEl) return;
    input.classList.remove('error');
    errorEl.classList.remove('visible');
  }

  // ── Validación en tiempo real (blur) ────────
  function initLiveValidation() {
    // Standard text/date inputs
    ['form-nombre', 'form-telefono', 'form-fecha'].forEach(id => {
      const el = document.querySelector(`#${id}`);
      if (!el) return;
      el.addEventListener('blur', () => {
        const err = getFieldError(id, el.value);
        err ? showError(id, err) : clearError(id);
      });
      el.addEventListener('input', () => {
        if (el.classList.contains('error')) {
          const err = getFieldError(id, el.value);
          err ? showError(id, err) : clearError(id);
        }
      });
    });

    // Custom select: validate when trigger loses focus
    const trigger = document.querySelector('#custom-servicio .custom-select__trigger');
    trigger?.addEventListener('blur', () => {
      const val = document.querySelector('#form-servicio').value;
      const err = getFieldError('form-servicio', val);
      err ? showError('form-servicio', err) : clearError('form-servicio');
    });
  }

  // ── Generar mensaje WhatsApp ────────────────
  function buildMessage(data) {
    const servicioNombre = SERVICIOS[data.servicio] || data.servicio;
    const fechaObj = new Date(data.fecha + 'T12:00:00');
    const fechaStr = fechaObj.toLocaleDateString('es-AR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    const fechaCap = fechaStr.charAt(0).toUpperCase() + fechaStr.slice(1);

    return [
      `Hola! Quiero reservar un turno en *Elite Barber* 💈`,
      ``,
      `📋 *Nombre:* ${data.nombre}`,
      `📱 *Teléfono:* ${data.telefono}`,
      `✂️ *Servicio:* ${servicioNombre}`,
      `📅 *Fecha:* ${fechaCap}`,
      `⏰ *Horario:* ${data.horario}`,
      ``,
      `Quedo a la espera de confirmación. ¡Gracias!`,
    ].join('\n');
  }

  // ── Submit ──────────────────────────────────
  function handleSubmit(e) {
    e.preventDefault();

    const fields = ['form-nombre', 'form-telefono', 'form-servicio', 'form-fecha', 'form-horario'];
    let valid = true;

    fields.forEach(id => {
      const el = document.querySelector(`#${id}`);
      if (!el) return;
      const err = getFieldError(id, el.value);
      if (err) { showError(id, err); valid = false; }
      else clearError(id);
    });

    if (!valid) {
      // Scroll to first visible error
      const firstError = form.querySelector(
        '.field__input.error, .custom-select.error, .time-slots.error'
      );
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const btn = form.querySelector('.booking-form__submit');
    btn.classList.add('loading');

    const data = {
      nombre:   document.querySelector('#form-nombre').value.trim(),
      telefono: document.querySelector('#form-telefono').value.trim(),
      servicio: document.querySelector('#form-servicio').value,
      fecha:    document.querySelector('#form-fecha').value,
      horario:  document.querySelector('#form-horario').value,
    };

    const message = buildMessage(data);
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;

    setTimeout(() => {
      btn.classList.remove('loading');
      window.open(url, '_blank', 'noopener,noreferrer');
      showSuccess();
    }, 600);
  }

  function showSuccess() {
    form.style.display = 'none';
    successPanel.classList.add('visible');
  }

  function resetForm() {
    form.reset();
    form.style.display = 'flex';
    successPanel.classList.remove('visible');

    // Clear standard field errors
    form.querySelectorAll('.field__input').forEach(el => el.classList.remove('error'));
    form.querySelectorAll('.field__error').forEach(el => el.classList.remove('visible'));

    // Reset custom select
    const cs = document.querySelector('#custom-servicio');
    const valueEl = cs?.querySelector('.custom-select__value');
    if (cs) {
      cs.classList.remove('error', 'has-value');
      cs.querySelectorAll('.custom-select__option').forEach(o => o.classList.remove('selected'));
    }
    if (valueEl) valueEl.textContent = 'Seleccioná un servicio';
    const nativeSelect = document.querySelector('#form-servicio');
    if (nativeSelect) nativeSelect.value = '';

    // Reset time slots
    const grid = document.querySelector('#time-slots-grid');
    if (grid) {
      grid.classList.remove('error');
      grid.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
    }
    const horarioHidden = document.querySelector('#form-horario');
    if (horarioHidden) horarioHidden.value = '';
  }

  function init() {
    form = document.querySelector('.booking-form');
    successPanel = document.querySelector('.booking__success');
    if (!form) return;

    buildHorarios();
    initCustomSelect();
    setMinDate();
    initLiveValidation();

    form.addEventListener('submit', handleSubmit);

    const resetBtn = document.querySelector('.booking__success-reset');
    resetBtn?.addEventListener('click', resetForm);
  }

  return { init };
})();
