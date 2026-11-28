/* Логика: рендер карточек, фильтры, анимации, формы */

(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const qsa = (sel, root = document) => root.querySelectorAll(sel);
  const formatPrice = (n) => n.toLocaleString('ru-RU') + ' BYN';

  /* ---------- 1. Отрисовка карточек ---------- */
  function renderDestinations() {
    const grid = byId('destinations-grid');
    if (!grid) return;
    const countries = [
      { country: 'Турция', sub: 'Анталия · Бодрум', price: 1890,
        img: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80&auto=format' },
      { country: 'Мальдивы', sub: 'Мале · атоллы', price: 5500,
        img: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80&auto=format' },
      { country: 'Италия', sub: 'Рим · Венеция', price: 2750,
        img: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800&q=80&auto=format' },
      { country: 'Греция', sub: 'Санторини · Крит', price: 2400,
        img: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&q=80&auto=format' },
      { country: 'Таиланд', sub: 'Пхукет · Самуи', price: 3200,
        img: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80&auto=format' },
      { country: 'ОАЭ', sub: 'Дубай · Абу-Даби', price: 2950,
        img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80&auto=format' },
    ];

    grid.innerHTML = countries.map((c, i) => `
      <a class="dest-card reveal" style="--i:${i}" href="#tours" aria-label="${c.country} — туры от ${formatPrice(c.price)}">
        <img src="${c.img}" alt="${c.country}" loading="lazy" />
        <div class="dest-card__body">
          <div>
            <div class="dest-card__country">${c.country}</div>
            <div class="dest-card__sub">${c.sub}</div>
          </div>
          <span class="dest-card__price">от ${formatPrice(c.price)}</span>
        </div>
      </a>
    `).join('');
  }

  function renderTours() {
    const grid = byId('tours-grid');
    if (!grid) return;

    grid.innerHTML = TOURS.map((t, i) => `
      <article class="tour-card reveal" style="--i:${i % 3}" data-type="${t.type}" data-price="${t.price}">
        <div class="tour-card__media">
          <img src="${t.image}" alt="${t.country}, ${t.city}" loading="lazy" />
          ${t.hot ? '<span class="badge badge--hot">Хит продаж</span>' : ''}
        </div>
        <div class="tour-card__body">
          <div class="tour-card__meta">
            <span>${t.country} · ${t.city}</span>
            <span class="rating">★ ${t.rating.toFixed(1)} <small>(${t.reviews})</small></span>
          </div>
          <h3 class="tour-card__title">${t.title}</h3>
          <p class="tour-card__info">${t.days} дней · ${t.dates} · ${t.type}</p>
          <div class="tour-card__foot">
            <div class="price">
              <small>от</small>
              <strong>${formatPrice(t.price)}</strong>
              ${t.oldPrice ? `<s>${formatPrice(t.oldPrice)}</s>` : ''}
            </div>
            <a class="btn btn--ghost btn--sm" href="#contacts">Забронировать</a>
          </div>
        </div>
      </article>
    `).join('');
  }

  function renderReviews() {
    const grid = byId('reviews-grid');
    if (!grid) return;
    grid.innerHTML = REVIEWS.map((r, i) => `
      <article class="review reveal" style="--i:${i % 3}">
        <div class="review__head">
          <img class="review__avatar" src="${r.avatar}" alt="" loading="lazy" />
          <div>
            <div class="review__name">${r.name}</div>
            <div class="review__trip">${r.trip}</div>
          </div>
        </div>
        <div class="review__stars" aria-label="Оценка ${r.rating} из 5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        <p class="review__text">${r.text}</p>
      </article>
    `).join('');
  }

  function renderArticles() {
    const grid = byId('blog-grid');
    if (!grid) return;
    grid.innerHTML = ARTICLES.map((a, i) => `
      <a class="article reveal" style="--i:${i % 3}" href="${a.url}">
        <div class="article__media"><img src="${a.image}" alt="${a.title}" loading="lazy" /></div>
        <div class="article__body">
          <span class="article__tag">${a.tag}</span>
          <h3 class="article__title">${a.title}</h3>
          <p class="article__excerpt">${a.excerpt}</p>
        </div>
      </a>
    `).join('');
  }

  /* ---------- 2. Фильтры каталога ---------- */
  function setupFilters() {
    const typesWrap = byId('filter-types');
    const budgetSelect = byId('filter-budget');
    const emptyMsg = byId('tours-empty');
    if (!typesWrap) return;

    const types = ['Все', ...new Set(TOURS.map(t => t.type))];
    typesWrap.innerHTML = types.map((t, i) => `
      <button type="button" class="chip-toggle${i === 0 ? ' is-active' : ''}" data-type="${t}">${t}</button>
    `).join('');

    let activeType = 'Все';
    let activeBudget = 'all';

    const apply = () => {
      let visible = 0;
      qsa('.tour-card').forEach(card => {
        const type = card.dataset.type;
        const price = +card.dataset.price;
        const okType = activeType === 'Все' || type === activeType;
        const okBudget =
          activeBudget === 'all' ||
          (activeBudget === 'low' && price < 2500) ||
          (activeBudget === 'mid' && price >= 2500 && price <= 3500) ||
          (activeBudget === 'high' && price > 3500);
        const show = okType && okBudget;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      emptyMsg.hidden = visible > 0;
    };

    typesWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-toggle');
      if (!btn) return;
      activeType = btn.dataset.type;
      qsa('.chip-toggle', typesWrap).forEach(b => b.classList.toggle('is-active', b === btn));
      apply();
    });

    budgetSelect.addEventListener('change', () => {
      activeBudget = budgetSelect.value;
      apply();
    });
  }

  /* ---------- 3. Появление при прокрутке ---------- */
  function setupReveal() {
    const els = qsa('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ---------- 4. Мобильное меню ---------- */
  function setupMobileMenu() {
    const burger = document.querySelector('.burger');
    const menu = byId('mobile-menu');
    if (!burger || !menu) return;

    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    menu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        burger.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
      }
    });
  }

  /* ---------- 5. Countdown ---------- */
  function setupCountdown() {
    const wrap = document.querySelector('[data-countdown]');
    if (!wrap) return;
    const target = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // +3 дня

    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor(diff / 3600000) % 24;
      const m = Math.floor(diff / 60000) % 60;
      const s = Math.floor(diff / 1000) % 60;
      wrap.querySelector('[data-cd="days"]').textContent = pad(d);
      wrap.querySelector('[data-cd="hours"]').textContent = pad(h);
      wrap.querySelector('[data-cd="minutes"]').textContent = pad(m);
      wrap.querySelector('[data-cd="seconds"]').textContent = pad(s);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 6. Форма поиска ---------- */
  function setupSearchForm() {
    const form = byId('search-form');
    if (!form) return;
    const hint = form.querySelector('.search__hint');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const dest = byId('sf-dest').value || 'любое направление';
      hint.textContent = `Подбираем туры: ${dest}. Менеджер свяжется с вами в течение 15 минут.`;
      form.reset();
      setTimeout(() => { hint.textContent = ''; }, 6000);
    });
  }

  /* ---------- 7. Форма заявки ---------- */
  function setupLeadForm() {
    const form = byId('lead-form');
    if (!form) return;
    const status = form.querySelector('.form-status');
    const btn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = '';
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const agree = form.querySelector('input[type="checkbox"]').checked;

      if (name.length < 2) { status.textContent = 'Пожалуйста, укажите имя.'; status.style.color = 'var(--coral)'; return; }
      if (phone.replace(/\D/g, '').length < 9) { status.textContent = 'Проверьте номер телефона.'; status.style.color = 'var(--coral)'; return; }
      if (!agree) { status.textContent = 'Нужно согласие с политикой.'; status.style.color = 'var(--coral)'; return; }

      btn.disabled = true;
      const original = btn.textContent;
      btn.textContent = 'Отправляем…';

      setTimeout(() => {
        status.style.color = 'var(--turquoise)';
        status.textContent = `Спасибо, ${name}! Мы свяжемся с вами в течение 15 минут.`;
        form.reset();
        btn.disabled = false;
        btn.textContent = original;
      }, 900);
    });
  }

  /* ---------- 8. Инициализация ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderDestinations();
    renderTours();
    renderReviews();
    renderArticles();
    setupFilters();
    setupReveal();
    setupMobileMenu();
    setupCountdown();
    setupSearchForm();
    setupLeadForm();
  });
})();
