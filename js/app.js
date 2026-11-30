/* ==========================================================================
   Elevate Lab® — Lógica interactiva modular (sin dependencias)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.ElevateData;
  if (!DATA) return;

  const AGENDA_STORAGE_KEY = 'elevatelab_agenda_v1';

  const state = {
    scheduleFilters: {
      discipline: 'all',
      coach: 'all',
      period: 'all',
      mobileDay: 'L'
    },
    recommender: {
      mode: 'both',
      freq: '2x',
      horizon: 'month'
    },
    bookingContext: null,
    agenda: loadAgenda(),
    lastFocused: null
  };

  /* ----------------------------------------------------------------------
     Utilidades base
     ---------------------------------------------------------------------- */
  function $(selector, root = document) {
    return root.querySelector(selector);
  }

  function $$(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function buildWhatsAppUrl(message, number = DATA.studio.whatsappNumber) {
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function showToast(text) {
    const region = $('#toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = text;
    region.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function loadAgenda() {
    try {
      const raw = localStorage.getItem(AGENDA_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAgenda() {
    try {
      localStorage.setItem(AGENDA_STORAGE_KEY, JSON.stringify(state.agenda));
    } catch {
      // Ignorar si almacenamiento privado bloquea escritura
    }
    updateAgendaBadge();
  }

  function updateAgendaBadge() {
    const badge = $('#agenda-count');
    if (badge) {
      badge.textContent = String(state.agenda.length);
    }
  }

  /* ----------------------------------------------------------------------
     1. Estado en vivo en America/Panama & Próxima sesión
     ---------------------------------------------------------------------- */
  function getPanamaNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: DATA.studio.timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);

    const map = {};
    for (const part of parts) {
      map[part.type] = part.value;
    }

    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dayIndex = weekdayMap[map.weekday] ?? now.getDay();
    const hour = Number(map.hour === '24' ? 0 : map.hour);
    const minute = Number(map.minute);
    const totalMinutes = hour * 60 + minute;

    const clockText = new Intl.DateTimeFormat('es-PA', {
      timeZone: DATA.studio.timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(now);

    return { dayIndex, hour, minute, totalMinutes, clockText };
  }

  function parseTime24(time24) {
    const [h, m] = time24.split(':').map(Number);
    return h * 60 + m;
  }

  function findNextSweatClass(nowInfo) {
    const classes = DATA.scheduleClasses;
    let best = null;
    let bestOffset = Infinity;

    for (const cls of classes) {
      let dayDiff = (cls.dayIndex - nowInfo.dayIndex + 7) % 7;
      const clsMinutes = parseTime24(cls.time24);
      if (dayDiff === 0 && clsMinutes <= nowInfo.totalMinutes) {
        dayDiff = 7;
      }
      const offsetMinutes = dayDiff * 1440 + (clsMinutes - nowInfo.totalMinutes);
      if (offsetMinutes > 0 && offsetMinutes < bestOffset) {
        bestOffset = offsetMinutes;
        best = { cls, dayDiff };
      }
    }
    return best;
  }

  function initLiveStatus() {
    const nowInfo = getPanamaNow();
    const isWeekday = nowInfo.dayIndex >= 1 && nowInfo.dayIndex <= 5;
    const isSaturday = nowInfo.dayIndex === 6;

    let isOpen = false;
    let statusMessage = 'Cerrado ahora · Abre L–V 5:00 a.m.';

    if (isWeekday && nowInfo.totalMinutes >= 5 * 60 && nowInfo.totalMinutes < 20 * 60) {
      isOpen = true;
      statusMessage = 'Abierto ahora · Hasta 8:00 p.m.';
    } else if (isSaturday && nowInfo.totalMinutes >= 6 * 60 && nowInfo.totalMinutes < 12 * 60) {
      isOpen = true;
      statusMessage = 'Abierto hoy · Hasta 12:00 p.m.';
    } else if (isWeekday && nowInfo.totalMinutes < 5 * 60) {
      statusMessage = 'Abre hoy 5:00 a.m.';
    } else if (isSaturday && nowInfo.totalMinutes < 6 * 60) {
      statusMessage = 'Abre hoy 6:00 a.m.';
    } else if (nowInfo.dayIndex === 5 && nowInfo.totalMinutes >= 20 * 60) {
      statusMessage = 'Cerrado · Sáb abre 6:00 a.m.';
    } else {
      statusMessage = 'Cerrado · Lunes abre 5:00 a.m.';
    }

    const headerPill = $('#live-status-pill');
    const headerText = $('#live-status-text');
    const heroBadge = $('#hero-studio-badge');
    const heroStatus = $('#hero-studio-status');
    const clockEl = $('#panama-clock');

    if (headerPill && headerText) {
      headerPill.classList.toggle('is-closed', !isOpen);
      headerText.textContent = isOpen ? 'Abierto ahora' : 'Cerrado';
      headerPill.title = `${statusMessage} (Panamá ${nowInfo.clockText})`;
    }

    if (heroBadge && heroStatus) {
      heroBadge.classList.toggle('is-closed', !isOpen);
      heroStatus.textContent = statusMessage;
    }

    if (clockEl) {
      clockEl.textContent = `Panamá · ${nowInfo.clockText}`;
    }

    const next = findNextSweatClass(nowInfo);
    const nextTitleEl = $('#next-class-title');
    const nextMetaEl = $('#next-class-meta');
    const nextBtn = $('#book-next-class-btn');

    if (next && nextTitleEl && nextMetaEl && nextBtn) {
      const whenPrefix =
        next.dayDiff === 0 ? 'Hoy' : next.dayDiff === 1 ? 'Mañana' : next.cls.dayName;
      nextTitleEl.textContent = `${next.cls.discipline} · ${next.cls.timeLabel}`;
      nextMetaEl.textContent = `${whenPrefix} (${next.cls.dayName}) · Coach ${next.cls.coach} · ${next.cls.durationMin} min`;
      nextBtn.onclick = () => openBookingDialog({ type: 'class', item: next.cls });
    }
  }

  /* ----------------------------------------------------------------------
     2. Navegación, scroll y menú móvil
     ---------------------------------------------------------------------- */
  function initNavigation() {
    const header = $('#site-header');
    const toggle = $('#mobile-nav-toggle');
    const drawer = $('#mobile-drawer');

    function setDrawer(open) {
      if (!toggle || !drawer) return;
      toggle.setAttribute('aria-expanded', String(open));
      drawer.hidden = !open;
    }

    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        setDrawer(!isOpen);
      });

      $$('.mobile-nav-link, [data-open-booking]', drawer).forEach((el) => {
        el.addEventListener('click', () => setDrawer(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          setDrawer(false);
          toggle.focus();
        }
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        if (header) {
          header.classList.toggle('is-scrolled', window.scrollY > 24);
        }
      },
      { passive: true }
    );
  }

  /* ----------------------------------------------------------------------
     3. Espacios y Disciplinas
     ---------------------------------------------------------------------- */
  function renderSpaces() {
    const grid = $('#spaces-grid');
    if (!grid) return;

    grid.innerHTML = DATA.spaces
      .map(
        (space) => `
      <article class="space-card reveal">
        <div class="space-media">
          <img src="${escapeHtml(space.image)}" alt="${escapeHtml(space.imageAlt)}" loading="lazy">
          <div class="space-media-overlay" aria-hidden="true"></div>
          <span class="badge-burgundy space-media-tag">${escapeHtml(space.badge)}</span>
        </div>
        <div class="space-body">
          <h3 class="space-title">${escapeHtml(space.title)}</h3>
          <p class="space-desc">${escapeHtml(space.description)}</p>
          <ul class="space-list">
            ${space.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
          <div class="space-footer">
            ${
              space.ctaFilter
                ? `<a href="planes.html?categoria=${encodeURIComponent(
                    space.ctaFilter
                  )}" class="btn btn-burgundy">${escapeHtml(space.ctaLabel)}</a>`
                : `<a href="horario.html" class="btn btn-burgundy">${escapeHtml(
                    space.ctaLabel
                  )}</a>`
            }
          </div>
        </div>
      </article>
    `
      )
      .join('');
  }

  function renderDisciplines() {
    const grid = $('#disciplines-grid');
    if (!grid) return;

    grid.innerHTML = DATA.disciplines
      .map((disc) => {
        const bars = Array.from({ length: 5 }, (_, idx) => {
          const active = idx < disc.intensity ? 'is-on' : '';
          return `<span class="intensity-bar ${active}"></span>`;
        }).join('');

        return `
        <article class="discipline-card reveal">
          <div class="discipline-top">
            <span class="discipline-space">${escapeHtml(disc.space)}</span>
            <div class="intensity-meter" aria-label="Intensidad ${disc.intensity} de 5 (${escapeHtml(
              disc.intensityLabel
            )})" title="Intensidad: ${escapeHtml(disc.intensityLabel)}">
              ${bars}
            </div>
          </div>
          <h3 class="discipline-name">${escapeHtml(disc.name)}</h3>
          <p class="discipline-desc">${escapeHtml(disc.description)}</p>
          <div class="discipline-meta">
            <span>${escapeHtml(disc.duration)} · ${escapeHtml(disc.coach)}</span>
            ${
              disc.filterableInSchedule
                ? `<a href="horario.html?disciplina=${encodeURIComponent(
                    disc.id
                  )}" class="btn btn-ghost btn-xs">Ver horarios →</a>`
                : `<a href="planes.html?categoria=functional-gym" class="btn btn-ghost btn-xs">Ver pases →</a>`
            }
          </div>
        </article>
      `;
      })
      .join('');
  }

  /* ----------------------------------------------------------------------
     4. Horario Semanal (Desktop Matriz + Móvil Tabs + Filtros)
     ---------------------------------------------------------------------- */
  function matchesScheduleFilters(cls) {
    const { discipline, coach, period } = state.scheduleFilters;
    if (discipline !== 'all' && cls.disciplineId !== discipline) return false;
    if (coach !== 'all' && cls.coachId !== coach) return false;
    if (period !== 'all' && cls.period !== period) return false;
    return true;
  }

  function applyScheduleFilter(partial) {
    Object.assign(state.scheduleFilters, partial);

    // Sincronizar UI de controles
    $$('#schedule-discipline-filters .filter-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.disc === state.scheduleFilters.discipline);
    });

    const coachSelect = $('#schedule-coach-select');
    if (coachSelect) coachSelect.value = state.scheduleFilters.coach;

    $$('[data-period]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.period === state.scheduleFilters.period);
    });

    renderScheduleViews();
  }

  function initScheduleControls() {
    const params = new URLSearchParams(window.location.search);
    const paramDisc = params.get('disciplina');
    const paramCoach = params.get('coach');
    const paramPeriod = params.get('jornada');

    if (paramDisc) state.scheduleFilters.discipline = paramDisc;
    if (paramCoach) state.scheduleFilters.coach = paramCoach;
    if (paramPeriod === 'AM' || paramPeriod === 'PM') state.scheduleFilters.period = paramPeriod;

    const discContainer = $('#schedule-discipline-filters');
    if (discContainer) {
      const options = [
        { id: 'all', label: 'Todas' },
        { id: 'sculpt', label: 'Sculpt' },
        { id: 'pilates-mat', label: 'Pilates Mat' },
        { id: 'yoga-flow', label: 'Yoga Flow' },
        { id: 'box-burn', label: 'Box & Burn' },
        { id: 'hipopresivos', label: 'Hipopresivos' }
      ];

      discContainer.innerHTML = options
        .map(
          (opt) => `
        <button type="button" class="filter-pill ${
          opt.id === state.scheduleFilters.discipline ? 'is-active' : ''
        }" data-disc="${escapeHtml(opt.id)}">
          ${escapeHtml(opt.label)}
        </button>
      `
        )
        .join('');

      $$('.filter-pill', discContainer).forEach((btn) => {
        btn.addEventListener('click', () => {
          applyScheduleFilter({ discipline: btn.dataset.disc });
        });
      });
    }

    const coachSelect = $('#schedule-coach-select');
    if (coachSelect) {
      coachSelect.value = state.scheduleFilters.coach;
      coachSelect.addEventListener('change', () => {
        applyScheduleFilter({ coach: coachSelect.value });
      });
    }

    $$('[data-period]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.period === state.scheduleFilters.period);
      btn.addEventListener('click', () => {
        applyScheduleFilter({ period: btn.dataset.period });
      });
    });

    const resetBtn = $('#reset-schedule-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        applyScheduleFilter({ discipline: 'all', coach: 'all', period: 'all' });
      });
    }

    // Tabs de días en móvil
    const mobileTabs = $('#mobile-day-tabs');
    if (mobileTabs) {
      mobileTabs.innerHTML = DATA.scheduleDays
        .map(
          (d) => `
        <button
          type="button"
          role="tab"
          aria-selected="${d.code === state.scheduleFilters.mobileDay ? 'true' : 'false'}"
          class="mobile-day-tab ${d.code === state.scheduleFilters.mobileDay ? 'is-active' : ''}"
          data-mobile-day="${escapeHtml(d.code)}"
        >
          ${escapeHtml(d.code)}
        </button>
      `
        )
        .join('');

      $$('.mobile-day-tab', mobileTabs).forEach((tab) => {
        tab.addEventListener('click', () => {
          state.scheduleFilters.mobileDay = tab.dataset.mobileDay;
          $$('.mobile-day-tab', mobileTabs).forEach((t) => {
            const active = t.dataset.mobileDay === state.scheduleFilters.mobileDay;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', String(active));
          });
          renderMobileSchedule();
        });
      });
    }

    renderScheduleViews();
  }

  function renderScheduleViews() {
    const matching = DATA.scheduleClasses.filter(matchesScheduleFilters);
    const hasFilters =
      state.scheduleFilters.discipline !== 'all' ||
      state.scheduleFilters.coach !== 'all' ||
      state.scheduleFilters.period !== 'all';

    const countEl = $('#schedule-count');
    const resetBtn = $('#reset-schedule-filters');
    if (countEl) {
      countEl.textContent =
        matching.length === 1 ? '1 sesión coincide' : `${matching.length} sesiones coinciden`;
    }
    if (resetBtn) {
      resetBtn.hidden = !hasFilters;
    }

    renderDesktopMatrix(hasFilters);
    renderMobileSchedule(hasFilters);
  }

  function renderDesktopMatrix(hasFilters) {
    const board = $('#schedule-matrix');
    if (!board) return;

    const sunIcon =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    const moonIcon =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    let html = `
      <div class="board-header-bar">
        <div></div>
        <div class="board-days-pill">
          ${DATA.scheduleDays
            .map(
              (d) => `
            <div class="board-day-head">
              ${escapeHtml(d.code)}
              <span class="board-day-sub">${escapeHtml(d.full)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    let lastPeriod = null;

    for (const slot of DATA.scheduleSlots) {
      if (slot.period !== lastPeriod) {
        lastPeriod = slot.period;
        html += `
          <div class="board-period-divider">
            ${slot.period === 'AM' ? sunIcon : moonIcon}
            <span>${slot.period === 'AM' ? 'JORNADA A.M.' : 'JORNADA P.M.'}</span>
          </div>
        `;
      }

      html += `<div class="board-row">
        <div class="board-time-cell">
          ${slot.period === 'AM' ? sunIcon : moonIcon}
          <span>${escapeHtml(slot.timeLabel)}</span>
        </div>`;

      for (const day of DATA.scheduleDays) {
        const cls = DATA.scheduleClasses.find(
          (item) => item.dayCode === day.code && item.time24 === slot.time24
        );
        if (!cls) {
          html += `<div class="board-slot-cell"></div>`;
          continue;
        }
        const matched = matchesScheduleFilters(cls);
        const dimmedClass = hasFilters && !matched ? 'is-dimmed' : '';
        html += `
          <div class="board-slot-cell">
            <button
              type="button"
              class="class-pill-btn ${dimmedClass}"
              data-class-id="${escapeHtml(cls.id)}"
              aria-label="Reservar ${escapeHtml(cls.discipline)} el ${escapeHtml(cls.dayName)} a las ${escapeHtml(
          cls.timeLabel
        )} con ${escapeHtml(cls.coach)}"
            >
              <span class="class-pill-tag">${escapeHtml(cls.discipline)}</span>
              <span class="class-pill-coach">${escapeHtml(cls.coach)}</span>
            </button>
          </div>
        `;
      }

      html += `</div>`;
    }

    board.innerHTML = html;

    $$('[data-class-id]', board).forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = DATA.scheduleClasses.find((c) => c.id === btn.dataset.classId);
        if (cls) openBookingDialog({ type: 'class', item: cls });
      });
    });
  }

  function renderMobileSchedule(hasFilters = false) {
    const list = $('#mobile-day-list');
    if (!list) return;

    const items = hasFilters
      ? DATA.scheduleClasses.filter(matchesScheduleFilters)
      : DATA.scheduleClasses.filter((c) => c.dayCode === state.scheduleFilters.mobileDay);

    if (!items.length) {
      list.innerHTML = `<div class="agenda-empty">No hay sesiones para este filtro o día seleccionado.</div>`;
      return;
    }

    list.innerHTML = items
      .map(
        (cls) => `
      <div class="mobile-class-card">
        <div>
          <span class="mobile-class-time">${escapeHtml(cls.dayName)} · ${escapeHtml(cls.timeLabel)}</span>
          <h4 class="mobile-class-name">${escapeHtml(cls.discipline)}</h4>
          <p class="mobile-class-coach">Coach ${escapeHtml(cls.coach)} · ${cls.durationMin} min</p>
        </div>
        <button type="button" class="btn btn-burgundy btn-sm" data-mobile-book="${escapeHtml(cls.id)}">
          Reservar
        </button>
      </div>
    `
      )
      .join('');

    $$('[data-mobile-book]', list).forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = DATA.scheduleClasses.find((c) => c.id === btn.dataset.mobileBook);
        if (cls) openBookingDialog({ type: 'class', item: cls });
      });
    });
  }

  /* ----------------------------------------------------------------------
     5. Recomendador interactivo & Planes de Precios
     ---------------------------------------------------------------------- */
  function computeRecommendedPlan() {
    const { mode, freq, horizon } = state.recommender;

    if (mode === 'gym') {
      if (horizon === 'short' && freq === 'trial') {
        return {
          planId: 'daily-pass',
          category: 'Functional Gym',
          name: 'DAILY PASS',
          price: '$5',
          period: '1 día',
          why: 'La mejor entrada si solo deseas probar un día en nuestro piso de fuerza y cardio.'
        };
      }
      if (horizon === 'short') {
        return {
          planId: 'weekly-reset',
          category: 'Functional Gym',
          name: 'WEEKLY RESET',
          price: '$25',
          period: '1 semana',
          why: 'Ideal para activar tu cuerpo durante una semana completa en Functional Gym.'
        };
      }
      if (horizon === 'quarter') {
        return {
          planId: 'lifestyle-pass',
          category: 'Functional Gym',
          name: 'LIFESTYLE PASS',
          price: '$160',
          period: '3 meses',
          why: 'Pensado para asegurar tu compromiso de entrenamiento constante durante 3 meses completos en Functional Gym.'
        };
      }
      return {
        planId: 'monthly-routine',
        category: 'Functional Gym',
        name: 'MONTHLY ROUTINE',
        price: '$45',
        period: '1 mes',
        why: 'Acceso mensual flexible ($45/mes) para ganar fuerza y mejorar tu condición física a tu ritmo.'
      };
    }

    if (mode === 'sweat') {
      if (freq === 'trial' && horizon === 'short') {
        return {
          planId: 'single-class',
          category: 'Elevate Sweat Room',
          name: 'SINGLE CLASS',
          price: '$12',
          period: '1 clase',
          why: 'Perfecta para probar Pilates Mat, Sculpt, Yoga Flow, Box & Burn o Hipopresivos con mat incluido.'
        };
      }
      if (freq === '3x') {
        return {
          planId: 'pack-12',
          category: 'Elevate Sweat Room',
          name: '12 CLASS PACK',
          price: '$110',
          period: '30 días · $9.17 / clase',
          why: 'Tu mejor opción para entrenar 3 veces por semana en Sweat Room. Ahorras $34 frente a clases sueltas.'
        };
      }
      if (freq === '2x') {
        return {
          planId: 'pack-8',
          category: 'Elevate Sweat Room',
          name: '8 CLASS PACK',
          price: '$70',
          period: '30 días · $8.75 / clase',
          why: 'El costo por clase más eficiente ($8.75) para entrenar 2 veces por semana en cualquier disciplina.'
        };
      }
      return {
        planId: 'pack-4',
        category: 'Elevate Sweat Room',
        name: '4 CLASS PACK',
        price: '$40',
        period: '30 días · $10.00 / clase',
        why: 'Ideal para iniciar o complementar tu semana con 1 clase grupal y mat incluido.'
      };
    }

    // mode === 'both'
    if (freq === '3x' || freq === '2x') {
      return {
        planId: 'elevate-pro',
        category: 'Elevate All Access',
        name: 'ELEVATE PRO',
        price: '$100',
        period: '30 días · Fuerza + 8 clases',
        why: 'Combina acceso al Functional Gym + 8 clases en Sweat Room (2x/sem) ahorrando $15 frente a contratarlos por separado.'
      };
    }

    return {
      planId: 'elevate-plus',
      category: 'Elevate All Access',
      name: 'ELEVATE PLUS',
      price: '$75',
      period: '30 días · Fuerza + 4 clases',
      why: 'Lo mejor de dos mundos: Functional Gym + 4 clases grupales a elección ahorrando $10 frente a planes separados.'
    };
  }

  function renderRecommendation() {
    const out = $('#recommender-result');
    if (!out) return;
    const rec = computeRecommendedPlan();

    out.innerHTML = `
      <div>
        <span class="rec-result-label">RECOMENDACIÓN · ${escapeHtml(rec.category)}</span>
        <h4 class="rec-result-name">${escapeHtml(rec.name)}</h4>
        <div class="rec-result-price-row">
          <span class="rec-result-price">${escapeHtml(rec.price)}</span>
          <span class="rec-result-period">${escapeHtml(rec.period)}</span>
        </div>
        <p class="rec-result-why">${escapeHtml(rec.why)}</p>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="rec-choose-btn">
        Elegir ${escapeHtml(rec.name)}
      </button>
    `;

    $('#rec-choose-btn', out)?.addEventListener('click', () => {
      const plan = findPlanById(rec.planId);
      if (plan) openBookingDialog({ type: 'plan', item: plan });
    });
  }

  function initPlanRecommender() {
    $$('#plan-recommender .rec-options').forEach((group) => {
      const key = group.dataset.recGroup;
      $$('.rec-chip', group).forEach((chip) => {
        chip.addEventListener('click', () => {
          state.recommender[key] = chip.dataset.value;
          $$('.rec-chip', group).forEach((c) => c.classList.toggle('is-selected', c === chip));
          renderRecommendation();
        });
      });
    });

    renderRecommendation();
  }

  function findPlanById(planId) {
    for (const cat of DATA.plans) {
      const found = cat.items.find((p) => p.id === planId);
      if (found) {
        return { ...found, category: cat.verticalTitle };
      }
    }
    return null;
  }

  function selectPlanTab(categoryId) {
    $$('#plan-filter-tabs .plan-tab').forEach((tab) => {
      const active = tab.dataset.planFilter === categoryId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    $$('#plans-grid .plan-category-card').forEach((card) => {
      card.hidden = categoryId !== 'all' && card.dataset.category !== categoryId;
    });
  }

  function renderPlans() {
    const grid = $('#plans-grid');
    if (!grid) return;

    grid.innerHTML = DATA.plans
      .map(
        (cat) => `
      <article class="plan-category-card reveal" data-category="${escapeHtml(cat.categoryId)}">
        <div class="plan-vertical-spine">
          <h3 class="plan-spine-title">${escapeHtml(cat.verticalTitle)}</h3>
          <p class="plan-spine-sub">${escapeHtml(cat.subtitle)}</p>
        </div>

        <div class="plan-tiers-body">
          ${cat.items
            .map(
              (tier) => `
            <div class="plan-tier-row ${tier.featured ? 'is-featured' : ''}">
              <div class="plan-tier-head">
                <div class="plan-tier-title-wrap">
                  <h4 class="plan-tier-name">${escapeHtml(tier.name)}</h4>
                  <span class="plan-tier-period">${escapeHtml(tier.period)}</span>
                  ${
                    tier.badge
                      ? `<span class="badge-burgundy">${escapeHtml(tier.badge)}</span>`
                      : ''
                  }
                </div>

                <div class="plan-tier-price-cta">
                  <span class="plan-tier-price">$${tier.price}</span>
                  <button type="button" class="btn btn-burgundy btn-sm" data-plan-id="${escapeHtml(
                    tier.id
                  )}">
                    Elegir
                  </button>
                </div>
              </div>
              <p class="plan-tier-desc">${escapeHtml(tier.description)}</p>
            </div>
          `
            )
            .join('')}

          <p class="plan-category-footnote">${escapeHtml(cat.footnote)}</p>
        </div>
      </article>
    `
      )
      .join('');

    $$('[data-plan-id]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const plan = findPlanById(btn.dataset.planId);
        if (plan) openBookingDialog({ type: 'plan', item: plan });
      });
    });

    $$('#plan-filter-tabs .plan-tab').forEach((tab) => {
      tab.addEventListener('click', () => selectPlanTab(tab.dataset.planFilter));
    });

    const catParam = new URLSearchParams(window.location.search).get('categoria');
    if (catParam && ['functional-gym', 'sweat-room', 'all-access'].includes(catParam)) {
      selectPlanTab(catParam);
    }
  }

  /* ----------------------------------------------------------------------
     6. Coaches y Comunidad
     ---------------------------------------------------------------------- */
  function renderCoaches() {
    const grid = $('#coaches-grid');
    if (!grid) return;

    grid.innerHTML = DATA.coaches
      .map((coach) => {
        const classes = DATA.scheduleClasses.filter((c) => c.coachId === coach.id);
        return `
        <article class="coach-card reveal">
          <div class="coach-head">
            <div class="coach-avatar" aria-hidden="true">${escapeHtml(coach.initials)}</div>
            <div>
              <h3 class="coach-name">${escapeHtml(coach.name)}</h3>
              <p class="coach-role">${escapeHtml(coach.role)}</p>
            </div>
          </div>

          <p class="coach-bio">${escapeHtml(coach.bio)}</p>

          <div class="coach-slots" aria-label="Horarios de ${escapeHtml(coach.name)}">
            ${classes
              .map(
                (c) =>
                  `<span class="coach-slot-tag">${escapeHtml(c.dayCode)} ${escapeHtml(
                    c.timeLabel
                  )} · ${escapeHtml(c.discipline)}</span>`
              )
              .join('')}
          </div>

          <div class="coach-footer">
            ${
              coach.instagramUrl
                ? `<a href="${escapeHtml(
                    coach.instagramUrl
                  )}" target="_blank" rel="noopener noreferrer" class="coach-handle">${escapeHtml(
                    coach.handle
                  )} ↗</a>`
                : `<span class="coach-handle">${classes.length} sesiones / sem</span>`
            }
            <a href="horario.html?coach=${encodeURIComponent(
              coach.id
            )}" class="btn btn-ghost btn-xs">
              Ver sus clases →
            </a>
          </div>
        </article>
      `;
      })
      .join('');
  }

  function renderPartners() {
    const grid = $('#partners-grid');
    if (!grid) return;

    grid.innerHTML = DATA.events.wellnessDiaries.partners
      .map(
        (p) => `
      <div class="partner-chip">
        <strong>${escapeHtml(p.name)}</strong>
        <span>${escapeHtml(p.handle)}</span>
        <small>${escapeHtml(p.role)}</small>
      </div>
    `
      )
      .join('');
  }

  function renderFaqs() {
    const list = $('#faq-list');
    if (!list) return;

    list.innerHTML = DATA.faqs
      .map(
        (faq, idx) => `
      <details class="faq-item" name="elevate-faq" ${idx === 0 ? 'open' : ''}>
        <summary class="faq-summary">
          <span>${escapeHtml(faq.q)}</span>
          <span class="faq-icon" aria-hidden="true">+</span>
        </summary>
        <div class="faq-answer">
          <p>${escapeHtml(faq.a)}</p>
        </div>
      </details>
    `
      )
      .join('');
  }

  /* ----------------------------------------------------------------------
     7. Elevate Lab Tools (Zonas FC + Hidratación & Nutrición)
     ---------------------------------------------------------------------- */
  function calculateHeartRateZones() {
    const ageInput = $('#hr-age');
    const restInput = $('#hr-rest');
    const out = $('#hr-results');
    if (!ageInput || !out) return;

    const age = Number(ageInput.value);
    if (!Number.isFinite(age) || age < 14 || age > 85) {
      out.innerHTML = '<p class="lab-disclaimer">Ingresa una edad válida entre 14 y 85 años.</p>';
      return;
    }

    const hrMax = Math.round(208 - 0.7 * age);
    const restVal = restInput && restInput.value.trim() !== '' ? Number(restInput.value) : null;
    const useKarvonen = Number.isFinite(restVal) && restVal >= 38 && restVal <= 110;

    const zones = [
      {
        name: 'Z1 · Recuperación & Respiración',
        disciplines: 'Yoga Flow · Hipopresivos',
        minPct: 0.5,
        maxPct: 0.6,
        color: '#6b7280'
      },
      {
        name: 'Z2 · Base Aeróbica & Control',
        disciplines: 'Pilates Mat · Cardio constante',
        minPct: 0.6,
        maxPct: 0.7,
        color: '#8f4756'
      },
      {
        name: 'Z3 · Resistencia Muscular',
        disciplines: 'Sculpt · Functional Strength',
        minPct: 0.7,
        maxPct: 0.8,
        color: '#a82942'
      },
      {
        name: 'Z4 · Umbral Metabólico',
        disciplines: 'Box & Burn · Circuitos',
        minPct: 0.8,
        maxPct: 0.9,
        color: '#7a162b'
      },
      {
        name: 'Z5 · Potencia Máxima',
        disciplines: 'Sprints · Rondas intensas',
        minPct: 0.9,
        maxPct: 1.0,
        color: '#d94865'
      }
    ];

    const calcBpm = (pct) =>
      useKarvonen ? Math.round((hrMax - restVal) * pct + restVal) : Math.round(hrMax * pct);

    out.innerHTML = `
      <div class="hr-summary">
        <div>
          <span class="contact-label">FC MÁXIMA ESTIMADA (TANAKA)</span>
          <div class="hr-max-val">${hrMax} lpm</div>
        </div>
        <span class="badge-burgundy">${
          useKarvonen ? `Karvonen · Reposo ${restVal} lpm` : 'Basado en % FC Máx'
        }</span>
      </div>
      <div class="zones-list">
        ${zones
          .map((z) => {
            const minBpm = calcBpm(z.minPct);
            const maxBpm = calcBpm(z.maxPct);
            return `
            <div class="zone-row">
              <div class="zone-row-top">
                <strong>${escapeHtml(z.name)} <small>(${escapeHtml(z.disciplines)})</small></strong>
                <span>${minBpm}–${maxBpm} lpm</span>
              </div>
              <div class="zone-bar-track">
                <div class="zone-bar-fill" style="width:${Math.round(z.maxPct * 100)}%; background:${z.color}"></div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  function calculateHydrationNutrition() {
    const sex = $('#nutri-sex')?.value || 'female';
    const age = Number($('#nutri-age')?.value);
    const rawWeight = Number($('#nutri-weight')?.value);
    const unit = $('#nutri-weight-unit')?.value || 'kg';
    const heightCm = Number($('#nutri-height')?.value);
    const activity = Number($('#nutri-activity')?.value) || 1.55;
    const goal = $('#nutri-goal')?.value || 'maintain';
    const out = $('#hydration-results');
    if (!out) return;

    const weightKg = unit === 'lb' ? rawWeight * 0.453592 : rawWeight;
    if (
      !Number.isFinite(age) ||
      age < 15 ||
      age > 85 ||
      !Number.isFinite(weightKg) ||
      weightKg < 35 ||
      weightKg > 250 ||
      !Number.isFinite(heightCm) ||
      heightCm < 130 ||
      heightCm > 220
    ) {
      out.innerHTML = '<p class="lab-disclaimer">Revisa edad, peso y estatura dentro de rangos válidos.</p>';
      return;
    }

    // Mifflin-St Jeor
    const baseBmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
    const tdee = baseBmr * activity;
    const goalAdjust = goal === 'cut' ? -350 : goal === 'gain' ? 280 : 0;
    const targetKcal = Math.round(Math.max(1250, tdee + goalAdjust));

    const proteinPerKg = goal === 'maintain' ? 1.6 : 1.9;
    const proteinGrams = Math.round(weightKg * proteinPerKg);

    // 35 ml/kg + 0.5 L extra por sesión/clima cálido de Penonomé
    const waterLiters = (weightKg * 0.035 + 0.5).toFixed(1);

    out.innerHTML = `
      <div class="nutri-kpis">
        <div class="nutri-kpi">
          <span>Calorías diarias</span>
          <strong>${targetKcal} kcal</strong>
        </div>
        <div class="nutri-kpi">
          <span>Meta proteína</span>
          <strong>${proteinGrams} g / día</strong>
        </div>
        <div class="nutri-kpi">
          <span>Hidratación diaria</span>
          <strong>${waterLiters} L</strong>
        </div>
      </div>
      <p class="lab-disclaimer">
        Cálculo orientativo usando la ecuación Mifflin-St Jeor e hidratación ajustada para clima cálido y días de
        entrenamiento. No reemplaza evaluación nutricional clínica.
      </p>
    `;
  }

  function initLabTools() {
    const tabs = $$('.lab-tab');
    const panels = $$('.lab-panel');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('aria-controls');
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => {
          panel.hidden = panel.id !== targetId;
        });
      });
    });

    $('#hr-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      calculateHeartRateZones();
    });

    $('#hydration-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      calculateHydrationNutrition();
    });

    calculateHeartRateZones();
    calculateHydrationNutrition();
  }

  /* ----------------------------------------------------------------------
     8. Modales nativos <dialog>: Reserva & Mi Agenda (.ics + WhatsApp)
     ---------------------------------------------------------------------- */
  function setupDialogDismiss(dialog, closeBtn) {
    if (!dialog) return;

    closeBtn?.addEventListener('click', () => dialog.close());

    // Cierre al hacer clic en el ::backdrop
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', () => {
      if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
        state.lastFocused.focus();
      }
    });
  }

  function populateBookingChoices(context) {
    const select = $('#booking-choice');
    const wrap = $('#booking-choice-wrap');
    if (!select || !wrap) return;

    if (context.type === 'class') {
      wrap.hidden = false;
      select.innerHTML = DATA.scheduleClasses
        .map(
          (c) =>
            `<option value="class:${escapeHtml(c.id)}">${escapeHtml(c.dayName)} ${escapeHtml(
              c.timeLabel
            )} · ${escapeHtml(c.discipline)} (${escapeHtml(c.coach)})</option>`
        )
        .join('');
      select.value = `class:${context.item.id}`;
    } else if (context.type === 'plan') {
      wrap.hidden = false;
      const options = [];
      for (const cat of DATA.plans) {
        for (const p of cat.items) {
          options.push(
            `<option value="plan:${escapeHtml(p.id)}">${escapeHtml(cat.verticalTitle)} — ${escapeHtml(
              p.name
            )} ($${p.price})</option>`
          );
        }
      }
      select.innerHTML = options.join('');
      select.value = `plan:${context.item.id}`;
    } else if (context.type === 'event') {
      wrap.hidden = true;
      select.innerHTML = `<option value="event:bloom">Bloom &amp; Balance ($30)</option>`;
    } else {
      wrap.hidden = false;
      select.innerHTML = `
        <option value="general:sweat">Clase grupal en Elevate Sweat Room</option>
        <option value="general:gym">Pase o membresía Functional Gym</option>
        <option value="general:allaccess">Plan combinado Elevate All Access</option>
        <option value="event:bloom">Evento Bloom &amp; Balance (5 Dic · $30)</option>
      `;
    }
  }

  function updateBookingSummaryFromSelection() {
    const summary = $('#booking-summary');
    const saveBtn = $('#booking-save-agenda-btn');
    const select = $('#booking-choice');
    if (!summary || !select) return;

    const val = select.value || '';
    const [kind, id] = val.split(':');

    if (kind === 'class') {
      const cls = DATA.scheduleClasses.find((c) => c.id === id);
      if (cls) {
        state.bookingContext = { type: 'class', item: cls };
        summary.innerHTML = `<strong>${escapeHtml(cls.discipline)} — ${escapeHtml(
          cls.dayName
        )} ${escapeHtml(cls.timeLabel)}</strong><span>Coach ${escapeHtml(
          cls.coach
        )} · Elevate Sweat Room · Mat y accesorios incluidos</span>`;
        if (saveBtn) saveBtn.hidden = false;
        return;
      }
    }

    if (kind === 'plan') {
      const plan = findPlanById(id);
      if (plan) {
        state.bookingContext = { type: 'plan', item: plan };
        summary.innerHTML = `<strong>${escapeHtml(plan.name)} — $${plan.price}</strong><span>${escapeHtml(
          plan.category
        )} · ${escapeHtml(plan.period)}</span>`;
        if (saveBtn) saveBtn.hidden = true;
        return;
      }
    }

    if (kind === 'event') {
      const ev = DATA.events.featured;
      state.bookingContext = { type: 'event', item: ev };
      summary.innerHTML = `<strong>${escapeHtml(ev.title)} — $${ev.price}</strong><span>${escapeHtml(
        ev.date
      )} · ${escapeHtml(ev.time)} · Elevate Sweat Room</span>`;
      if (saveBtn) saveBtn.hidden = true;
      return;
    }

    summary.innerHTML = `<strong>Elevate Lab® — Vía Sonadora, Penonomé</strong><span>Reserva directa vía WhatsApp ${escapeHtml(
      DATA.studio.whatsappDisplay
    )} o DM @elevatelab.pa</span>`;
    if (saveBtn) saveBtn.hidden = true;
  }

  function openBookingDialog(context) {
    const dialog = $('#booking-dialog');
    const title = $('#booking-dialog-title');
    const tag = $('#booking-dialog-tag');
    if (!dialog) return;

    state.lastFocused = document.activeElement;
    state.bookingContext = context;

    if (tag && title) {
      if (context.type === 'class') {
        tag.textContent = 'ELEVATE SWEAT ROOM';
        title.textContent = 'Reservar sesión grupal';
      } else if (context.type === 'plan') {
        tag.textContent = 'PLANES & PRECIOS';
        title.textContent = 'Activar plan o pase';
      } else if (context.type === 'event') {
        tag.textContent = 'EVENTO ESPECIAL';
        title.textContent = 'Bloom & Balance';
      } else {
        tag.textContent = 'ELEVATE LAB® PANAMÁ';
        title.textContent = 'Reserva tu entrenamiento';
      }
    }

    populateBookingChoices(context);
    updateBookingSummaryFromSelection();
    dialog.showModal();
  }

  function composeBookingMessage() {
    const name = ($('#booking-name')?.value || '').trim() || 'Visitante';
    const notes = ($('#booking-notes')?.value || '').trim();
    const val = $('#booking-choice')?.value || '';
    const [kind, id] = val.split(':');

    let detail = 'información general sobre entrenamientos y planes.';
    if (kind === 'class') {
      const cls = DATA.scheduleClasses.find((c) => c.id === id);
      if (cls) {
        detail = `cupo para la clase de *${cls.discipline}* el *${cls.dayName} a las ${cls.timeLabel}* (Coach ${cls.coach}).`;
      }
    } else if (kind === 'plan') {
      const plan = findPlanById(id);
      if (plan) {
        detail = `el plan *${plan.name}* (${plan.category} · $${plan.price} / ${plan.period}).`;
      }
    } else if (kind === 'event') {
      detail = `un cupo para el evento *Bloom & Balance* (5 de diciembre 2026, 9:00 a.m. - 11:00 a.m., $30).`;
    } else if (id === 'gym') {
      detail = 'un pase o membresía para el *Functional Gym*.';
    } else if (id === 'allaccess') {
      detail = 'un plan combinado *Elevate All Access* (Pro o Plus).';
    } else if (id === 'sweat') {
      detail = 'reservar una clase grupal en el *Elevate Sweat Room*.';
    }

    let msg = `Hola Elevate Lab® 👋 Soy *${name}* y me gustaría reservar ${detail}`;
    if (notes) {
      msg += `\n\nNota adicional: ${notes}`;
    }
    return msg;
  }

  function addClassToAgenda(cls) {
    if (state.agenda.some((item) => item.id === cls.id)) {
      showToast(`${cls.discipline} (${cls.dayName} ${cls.timeLabel}) ya está en tu agenda.`);
      return;
    }
    state.agenda.push({
      id: cls.id,
      dayCode: cls.dayCode,
      dayName: cls.dayName,
      dayIndex: cls.dayIndex,
      time24: cls.time24,
      timeLabel: cls.timeLabel,
      discipline: cls.discipline,
      coach: cls.coach,
      durationMin: cls.durationMin
    });
    saveAgenda();
    showToast(`Agregado a Mi Agenda: ${cls.discipline} (${cls.dayName} ${cls.timeLabel})`);
  }

  function renderAgendaItems() {
    const container = $('#agenda-items');
    const footer = $('#agenda-footer');
    if (!container || !footer) return;

    if (!state.agenda.length) {
      container.innerHTML =
        '<div class="agenda-empty">Aún no has guardado clases. Haz clic en cualquier sesión del horario semanal para añadirla aquí.</div>';
      footer.hidden = true;
      return;
    }

    footer.hidden = false;
    const sorted = [...state.agenda].sort(
      (a, b) => a.dayIndex - b.dayIndex || a.time24.localeCompare(b.time24)
    );

    container.innerHTML = sorted
      .map(
        (item) => `
      <div class="agenda-item-row">
        <div>
          <strong>${escapeHtml(item.discipline)} · ${escapeHtml(item.dayName)} ${escapeHtml(
          item.timeLabel
        )}</strong>
          <span>Coach ${escapeHtml(item.coach)} · ${item.durationMin} min · Elevate Sweat Room</span>
        </div>
        <button type="button" class="btn btn-ghost btn-xs" data-remove-agenda="${escapeHtml(
          item.id
        )}" aria-label="Quitar ${escapeHtml(item.discipline)}">
          Quitar
        </button>
      </div>
    `
      )
      .join('');

    $$('[data-remove-agenda]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.agenda = state.agenda.filter((a) => a.id !== btn.dataset.removeAgenda);
        saveAgenda();
        renderAgendaItems();
      });
    });
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatIcsLocal(date) {
    return (
      `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}T` +
      `${pad2(date.getHours())}${pad2(date.getMinutes())}00`
    );
  }

  function exportAgendaToIcs() {
    if (!state.agenda.length) return;
    const now = new Date();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Elevate Lab PA//Sweat Room Agenda//ES',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Elevate Lab Sweat Room'
    ];

    state.agenda.forEach((cls) => {
      let diff = (cls.dayIndex - now.getDay() + 7) % 7;
      const [h, m] = cls.time24.split(':').map(Number);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff, h, m, 0);
      if (start <= now) {
        start.setDate(start.getDate() + 7);
      }
      const end = new Date(start.getTime() + (cls.durationMin || 50) * 60000);

      lines.push(
        'BEGIN:VEVENT',
        `UID:${cls.id}-${start.getTime()}@elevatelab.pa`,
        `DTSTAMP:${formatIcsLocal(now)}`,
        `DTSTART;TZID=America/Panama:${formatIcsLocal(start)}`,
        `DTEND;TZID=America/Panama:${formatIcsLocal(end)}`,
        `SUMMARY:Elevate Lab® · ${cls.discipline} (${cls.coach})`,
        `LOCATION:${DATA.studio.location}`,
        `DESCRIPTION:Sesión en Elevate Sweat Room con Coach ${cls.coach}. Mat y accesorios incluidos. WhatsApp ${DATA.studio.whatsappDisplay}`,
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'elevate-lab-agenda.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Archivo elevate-lab-agenda.ics descargado.');
  }

  function initModalsAndBookings() {
    const bookingDialog = $('#booking-dialog');
    const agendaDialog = $('#agenda-dialog');

    setupDialogDismiss(bookingDialog, $('#close-booking-dialog'));
    setupDialogDismiss(agendaDialog, $('#close-agenda-dialog'));

    $('#header-book-btn')?.addEventListener('click', () => openBookingDialog({ type: 'general' }));
    $$('[data-open-booking]').forEach((btn) => {
      btn.addEventListener('click', () => openBookingDialog({ type: 'general' }));
    });
    $('#book-bloom-btn')?.addEventListener('click', () =>
      openBookingDialog({ type: 'event', item: DATA.events.featured })
    );

    $('#booking-choice')?.addEventListener('change', updateBookingSummaryFromSelection);

    $('#booking-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = buildWhatsAppUrl(composeBookingMessage());
      window.open(url, '_blank', 'noopener,noreferrer');
      bookingDialog?.close();
    });

    $('#booking-save-agenda-btn')?.addEventListener('click', () => {
      const val = $('#booking-choice')?.value || '';
      const [kind, id] = val.split(':');
      if (kind === 'class') {
        const cls = DATA.scheduleClasses.find((c) => c.id === id);
        if (cls) addClassToAgenda(cls);
      }
    });

    $('#booking-copy-msg-btn')?.addEventListener('click', async () => {
      const text = composeBookingMessage();
      try {
        await navigator.clipboard.writeText(text);
        showToast('Mensaje copiado para enviarlo por Instagram DM (@elevatelab.pa).');
      } catch {
        showToast('No se pudo copiar automáticamente; usa el botón de WhatsApp.');
      }
    });

    // Agenda modal
    $('#open-agenda-btn')?.addEventListener('click', () => {
      state.lastFocused = document.activeElement;
      renderAgendaItems();
      agendaDialog?.showModal();
    });

    $('#agenda-export-ics-btn')?.addEventListener('click', exportAgendaToIcs);

    $('#agenda-clear-btn')?.addEventListener('click', () => {
      state.agenda = [];
      saveAgenda();
      renderAgendaItems();
      showToast('Agenda vaciada.');
    });

    $('#agenda-whatsapp-btn')?.addEventListener('click', () => {
      if (!state.agenda.length) return;
      const lines = state.agenda.map(
        (c) => `• ${c.dayName} ${c.timeLabel} — ${c.discipline} (${c.coach})`
      );
      const msg = `Hola Elevate Lab® 👋 Quisiera reservar cupo para estas sesiones en el Sweat Room:\n${lines.join(
        '\n'
      )}`;
      window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
    });
  }

  /* ----------------------------------------------------------------------
     9. Contacto rápido, Copiar teléfono & Reveal Observer
     ---------------------------------------------------------------------- */
  function initUtilities() {
    $('#copy-phone-btn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(DATA.studio.whatsappDisplay);
        showToast(`Número copiado: ${DATA.studio.whatsappDisplay}`);
      } catch {
        showToast(`WhatsApp oficial: ${DATA.studio.whatsappDisplay}`);
      }
    });

    $('#quick-contact-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = ($('#qc-name')?.value || '').trim() || 'Visitante';
      const topic = $('#qc-topic')?.value || 'Consulta general';
      const msg = ($('#qc-msg')?.value || '').trim();
      const text = `Hola Elevate Lab® 👋 Soy *${name}*.\nMotivo: *${topic}*${
        msg ? `\nDetalle: ${msg}` : ''
      }`;
      window.open(buildWhatsAppUrl(text), '_blank', 'noopener,noreferrer');
    });

    // Revelación progresiva accesible sin ocultar contenido en saltos rápidos
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-reveal');
      const revealEls = $$('.reveal');
      const obs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0, rootMargin: '120px 0px 120px 0px' }
      );
      revealEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('is-visible');
        } else {
          obs.observe(el);
        }
      });
    }
  }

  /* ----------------------------------------------------------------------
     Overlay compartido entre páginas (WhatsApp FAB, Toast & Modales <dialog>)
     ---------------------------------------------------------------------- */
  function ensureSharedOverlay() {
    if (!$('.whatsapp-fab')) {
      const fab = document.createElement('a');
      fab.href = buildWhatsAppUrl(
        'Hola Elevate Lab®, quisiera información sobre horarios y planes.'
      );
      fab.target = '_blank';
      fab.rel = 'noopener noreferrer';
      fab.className = 'whatsapp-fab';
      fab.setAttribute('aria-label', 'Contactar a Elevate Lab por WhatsApp');
      fab.title = `WhatsApp ${DATA.studio.whatsappDisplay}`;
      fab.innerHTML =
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.12c-.24.68-1.39 1.3-1.93 1.38-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.08.13.08.73-.16 1.41z" /></svg>';
      document.body.appendChild(fab);
    }

    if (!$('#toast-region')) {
      const region = document.createElement('div');
      region.id = 'toast-region';
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      document.body.appendChild(region);
    }

    if (!$('#booking-dialog')) {
      const booking = document.createElement('dialog');
      booking.id = 'booking-dialog';
      booking.className = 'elevate-dialog';
      booking.setAttribute('aria-labelledby', 'booking-dialog-title');
      booking.innerHTML = `
        <div class="dialog-shell">
          <div class="dialog-head">
            <div>
              <span class="badge-burgundy" id="booking-dialog-tag">RESERVA DIRECTA</span>
              <h2 id="booking-dialog-title">Reserva tu lugar</h2>
            </div>
            <button type="button" class="dialog-close" id="close-booking-dialog" aria-label="Cerrar modal">✕</button>
          </div>
          <div class="booking-summary" id="booking-summary"></div>
          <form id="booking-form" class="dialog-form" novalidate>
            <div class="field">
              <label for="booking-name">Tu nombre completo</label>
              <input type="text" id="booking-name" placeholder="Ej. Camila Rodríguez" required>
            </div>
            <div class="field" id="booking-choice-wrap">
              <label for="booking-choice">Opción seleccionada</label>
              <select id="booking-choice"></select>
            </div>
            <div class="field">
              <label for="booking-notes">Nota o consulta adicional (opcional)</label>
              <textarea id="booking-notes" rows="2" placeholder="Ej. Es mi primera vez en Pilates Mat, quiero confirmar cupo."></textarea>
            </div>
            <div class="dialog-actions">
              <button type="submit" class="btn btn-primary btn-block">Confirmar por WhatsApp (+507 6017-5964)</button>
              <div class="dialog-secondary-actions">
                <button type="button" class="btn btn-burgundy" id="booking-save-agenda-btn">+ Guardar en Mi Agenda</button>
                <button type="button" class="btn btn-outline" id="booking-copy-msg-btn">Copiar mensaje para DM</button>
              </div>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(booking);
    }

    if (!$('#agenda-dialog')) {
      const agenda = document.createElement('dialog');
      agenda.id = 'agenda-dialog';
      agenda.className = 'elevate-dialog';
      agenda.setAttribute('aria-labelledby', 'agenda-dialog-title');
      agenda.innerHTML = `
        <div class="dialog-shell">
          <div class="dialog-head">
            <div>
              <span class="badge-burgundy">SWEAT ROOM PLANNER</span>
              <h2 id="agenda-dialog-title">Mi Agenda Semanal</h2>
            </div>
            <button type="button" class="dialog-close" id="close-agenda-dialog" aria-label="Cerrar agenda">✕</button>
          </div>
          <p class="agenda-intro">
            Organiza tus sesiones semanales en el <strong>Elevate Sweat Room</strong>, descárgalas en tu calendario (<code>.ics</code>) o envía todas tus reservas juntas por WhatsApp.
          </p>
          <div class="agenda-items" id="agenda-items"></div>
          <div class="agenda-footer" id="agenda-footer">
            <button type="button" class="btn btn-primary btn-block" id="agenda-whatsapp-btn">Reservar toda mi agenda por WhatsApp</button>
            <div class="dialog-secondary-actions">
              <button type="button" class="btn btn-outline" id="agenda-export-ics-btn">Descargar calendario (.ics)</button>
              <button type="button" class="btn btn-ghost" id="agenda-clear-btn">Vaciar agenda</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(agenda);
    }
  }

  /* ----------------------------------------------------------------------
     Inicialización
     ---------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    ensureSharedOverlay();
    updateAgendaBadge();
    renderSpaces();
    renderDisciplines();
    initScheduleControls();
    initPlanRecommender();
    renderPlans();
    renderCoaches();
    renderPartners();
    renderFaqs();
    initLabTools();
    initLiveStatus();
    initNavigation();
    initModalsAndBookings();
    initUtilities();

    setInterval(initLiveStatus, 60000);
  });
})();
