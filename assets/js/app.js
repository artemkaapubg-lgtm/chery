(function () {
  'use strict';

  var WA = 'https://wa.me/79956568475';
  var MAX = 'https://max.ru/';
  var MAX_SHARE = 'https://max.ru/:share?text=';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CONSENT_KEY = 'cherry_cookie_consent_v1';
  var legalBase = document.body.getAttribute('data-legal-base') || '';

  /* --- booking links: build a prefilled WhatsApp message --- */
  document.querySelectorAll('[data-wa-text]').forEach(function (el) {
    var text = el.getAttribute('data-wa-text');
    el.setAttribute('href', WA + '?text=' + encodeURIComponent(text));
  });

  /* --- sticky header shadow --- */
  var header = document.querySelector('.site-header');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-stuck', y > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- burger menu --- */
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('.mobile-menu');
  var menuClose = document.querySelector('.mobile-menu-close');

  function openMenu() {
    if (!menu || !burger) return;
    menu.classList.add('is-open');
    menu.removeAttribute('inert');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    var first = menu.querySelector('a, button');
    if (first) first.focus();
  }
  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove('is-open');
    menu.setAttribute('inert', '');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    burger.focus();
  }
  if (burger) burger.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) closeMenu();
  });

  /* --- salons dropdown in header --- */
  document.querySelectorAll('[data-salon-menu]').forEach(function (wrap) {
    var btn = wrap.querySelector('.salon-toggle');
    var panel = wrap.querySelector('.salon-panel');
    if (!btn || !panel) return;

    function isOpen() { return btn.getAttribute('aria-expanded') === 'true'; }
    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!isOpen());
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !wrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        btn.focus();
      }
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
  });

  /* --- colouring calculator --- */
  var calc = document.querySelector('.calc');
  if (calc) {
    var PRICES = {
      tone: {
        short: { no: [2600, 2600], yes: [3400, 3400] },
        mid: { no: [3600, 3600], yes: [4500, 4500] },
        long: { no: [4900, 4900], yes: [5500, 6000] }
      },
      highlights: {
        short: { no: [3600, 3600], yes: [4000, 4000] },
        mid: { no: [4500, 4500], yes: [5300, 5300] },
        long: { no: [5500, 5500], yes: [0, 0] }
      },
      color: {
        short: { no: [4000, 4000], yes: [5000, 5000] },
        mid: { no: [5400, 5400], yes: [6500, 6500] },
        long: { no: [6800, 6800], yes: [7000, 10000] }
      }
    };
    var SERVICE = { tone: 'окрашивание в один тон', highlights: 'мелирование', color: 'колорирование' };
    var LENGTH = { short: 'короткие волосы', mid: 'средние волосы', long: 'длинные волосы' };
    var HAIRCUT = { no: 'без стрижки', yes: 'со стрижкой' };

    var state = { length: 'mid', service: 'tone', haircut: 'no' };
    var priceEl = calc.querySelector('.calc-price');
    var ctaEl = calc.querySelector('[data-wa-text]');

    function money(n) {
      return n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₽';
    }

    function render() {
      var row = PRICES[state.service][state.length][state.haircut];
      var from = row[0], to = row[1];
      var label;

      if (!from) {
        label = 'от 5 500 ₽ и выше';
      } else if (from === to) {
        label = 'от ' + money(from);
      } else {
        label = money(from) + ' — ' + money(to);
      }
      if (priceEl) priceEl.textContent = label;
      if (ctaEl) {
        ctaEl.setAttribute('data-service',
          SERVICE[state.service] + ' (' + LENGTH[state.length] + ', ' + HAIRCUT[state.haircut] + ')');
        ctaEl.setAttribute('data-salon', '50 лет Октября');
        ctaEl.setAttribute('data-salon-address', '50 лет Октября, 2с2');
        ctaEl.setAttribute('data-wa-text',
          'Здравствуйте! Хочу записаться на ' + SERVICE[state.service] + ' (' +
          LENGTH[state.length] + ', ' + HAIRCUT[state.haircut] + ') в салон на 50 лет Октября. ' +
          'Ориентир по прайсу — ' + label + '. Когда есть свободное время?');
        ctaEl.setAttribute('href', WA + '?text=' + encodeURIComponent(ctaEl.getAttribute('data-wa-text')));
      }
    }

    calc.querySelectorAll('.seg').forEach(function (seg) {
      seg.addEventListener('click', function () {
        var group = seg.closest('.calc-row');
        group.querySelectorAll('.seg').forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
        seg.setAttribute('aria-pressed', 'true');
        var key = group.getAttribute('data-field');
        if (key) state[key] = seg.getAttribute('data-value');
        render();
      });
    });
    render();
  }

  /* --- price rows: service + salon go to the booking modal --- */
  function priceServiceLabel(li) {
    var first = li.querySelector('span');
    var label = first ? first.textContent.replace(/\s+/g, ' ').trim() : '';
    if (!label) return '';
    var sub = li.closest('.price-sub');
    var headingEl = sub ? sub.querySelector('h3') : null;
    var heading = headingEl ? headingEl.textContent.replace(/\s+/g, ' ').trim() : '';
    if (!heading) return label;
    var headingWords = heading.toLowerCase().replace(/[^a-zа-яё0-9\s-]/gi, ' ').split(/\s+/).filter(function (w) {
      return w.length >= 4;
    });
    var low = label.toLowerCase();
    var repeated = headingWords.some(function (w) {
      return low.indexOf(w.slice(0, 5)) !== -1;
    });
    if (repeated) return label;
    var lowerLabel = /^[A-ZА-ЯЁ]{2}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1);
    return heading + ', ' + lowerLabel;
  }
  document.querySelectorAll('.price-list li').forEach(function (li) {
    if (li.querySelector('.price-row')) return;
    var label = priceServiceLabel(li);
    if (!label) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'price-row';
    btn.setAttribute('data-book', '');
    btn.setAttribute('data-service', label);
    btn.setAttribute('data-salon', '50 лет Октября');
    btn.setAttribute('data-salon-address', '50 лет Октября, 2с2');
    while (li.firstChild) btn.appendChild(li.firstChild);
    var mark = document.createElement('span');
    mark.className = 'price-row-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
    btn.appendChild(mark);
    li.appendChild(btn);
  });


  /* --- review rating: number -> five star icons (Lucide star geometry) --- */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var STAR_PATH = 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z';
  function renderStars(el) {
    var score = parseInt((el.textContent || '').trim(), 10);
    if (!(score >= 1 && score <= 5)) return;
    el.textContent = '';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Оценка ' + score + ' из 5');
    for (var i = 1; i <= 5; i++) {
      var star = document.createElementNS(SVG_NS, 'svg');
      star.setAttribute('viewBox', '0 0 24 24');
      star.setAttribute('aria-hidden', 'true');
      star.setAttribute('class', i <= score ? 'star' : 'star star--dim');
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', STAR_PATH);
      star.appendChild(path);
      el.appendChild(star);
    }
  }
  document.querySelectorAll('.review-stars').forEach(renderStars);

  /* --- reviews: salon tabs + two endless rows sliding in opposite directions --- */
  var reviewsRoot = document.querySelector('.reviews');
  if (reviewsRoot) {
    var marquee = reviewsRoot.querySelector('[data-reviews-marquee]');
    var reviewTabs = Array.prototype.slice.call(reviewsRoot.querySelectorAll('[data-reviews-salon]'));
    var reviewsDataEl = document.getElementById('reviews-data');
    var reviewsData = null;
    if (reviewsDataEl) {
      try {
        reviewsData = JSON.parse(reviewsDataEl.textContent);
      } catch (e) {
        reviewsData = null;
      }
    }
    if (marquee && reviewTabs.length && reviewsData) {
      var rows = [];
      var currentSalon = 'uspenskaya';
      var SPEED = 34; // px/s — медленно и непрерывно
      var relayout = null;
      var ratingEl = reviewsRoot.querySelector('[data-reviews-rating]');
      var summaryEl = reviewsRoot.querySelector('[data-reviews-summary]');
      var linkEl = reviewsRoot.querySelector('[data-reviews-link]');

      function plural(count, one, few, many) {
        var n = Math.abs(count) % 100;
        var n1 = n % 10;
        if (n > 10 && n < 20) return many;
        if (n1 > 1 && n1 < 5) return few;
        if (n1 === 1) return one;
        return many;
      }
      function reviewCard(review, index, total, salonLabel) {
        var figure = document.createElement('figure');
        figure.className = 'review';
        figure.setAttribute('role', 'group');
        figure.setAttribute('aria-roledescription', 'отзыв');
        figure.setAttribute('aria-label', 'Отзыв ' + (index + 1) + ' из ' + total + ' — ' + salonLabel);
        var quote = document.createElement('blockquote');
        quote.className = 'review-text';
        quote.textContent = review.text;
        figure.appendChild(quote);
        var caption = document.createElement('figcaption');
        caption.className = 'review-author';
        var stars = document.createElement('span');
        stars.className = 'review-stars';
        stars.textContent = String(review.rating);
        renderStars(stars);
        caption.appendChild(stars);
        var author = document.createElement('b');
        author.textContent = review.author;
        caption.appendChild(author);
        if (review.date) {
          var date = document.createElement('span');
          date.textContent = review.date;
          caption.appendChild(date);
        }
        figure.appendChild(caption);
        return figure;
      }
      function buildRow(list, reverse) {
        var row = document.createElement('div');
        row.className = 'marquee-row' + (reverse ? ' marquee-row--reverse' : '');
        var setA = document.createElement('div');
        setA.className = 'marquee-set';
        var setB = document.createElement('div');
        setB.className = 'marquee-set';
        setB.setAttribute('aria-hidden', 'true');
        list.forEach(function (card) {
          setA.appendChild(card);
          setB.appendChild(card.cloneNode(true));
        });
        row.appendChild(setA);
        row.appendChild(setB);
        marquee.appendChild(row);
        rows.push(row);
      }
      function layout() {
        var gap = parseFloat(getComputedStyle(marquee).getPropertyValue('--marquee-gap')) || 14;
        rows.forEach(function (row, i) {
          var shift = row.firstElementChild.offsetWidth + gap;
          if (!shift) return;
          var duration = Math.max(shift / SPEED, 24);
          row.style.setProperty('--shift', shift.toFixed(1) + 'px');
          row.style.setProperty('--dur', duration.toFixed(1) + 's');
          row.style.animationDelay = i ? (-duration * 0.35).toFixed(1) + 's' : '0s';
        });
      }
      function buildReviews(salonId) {
        var salon = reviewsData[salonId];
        if (!salon) return;
        var reviews = Array.isArray(salon.reviews) ? salon.reviews : [];
        if (!reviews.length) return;
        marquee.innerHTML = '';
        rows = [];
        var cards = reviews.map(function (review, index) {
          return reviewCard(review, index, reviews.length, salon.label);
        });
        var halves = [[], []];
        cards.forEach(function (card, index) { halves[index % 2].push(card); });
        buildRow(halves[0], false);
        buildRow(halves[1].reverse(), true);
        marquee.classList.add('is-ready');
        marquee.scrollLeft = 0;
        marquee.setAttribute('aria-labelledby', 'reviews-tab-' + salonId);
        if (ratingEl) ratingEl.textContent = Number(salon.rating).toFixed(1).replace('.', ',');
        if (summaryEl) {
          summaryEl.textContent = 'на Яндексе · ' + salon.reviewCount + ' ' +
            plural(salon.reviewCount, 'отзыв', 'отзыва', 'отзывов');
        }
        if (linkEl && salon.canonical) linkEl.href = salon.canonical;
        reviewTabs.forEach(function (tab) {
          var active = tab.getAttribute('data-reviews-salon') === salonId;
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
          tab.tabIndex = active ? 0 : -1;
        });
        currentSalon = salonId;
        requestAnimationFrame(layout);
      }
      reviewTabs.forEach(function (tab, index) {
        tab.addEventListener('click', function () {
          var salonId = tab.getAttribute('data-reviews-salon');
          if (salonId && salonId !== currentSalon) buildReviews(salonId);
        });
        tab.addEventListener('keydown', function (event) {
          var next = null;
          if (event.key === 'ArrowRight') next = reviewTabs[(index + 1) % reviewTabs.length];
          else if (event.key === 'ArrowLeft') next = reviewTabs[(index - 1 + reviewTabs.length) % reviewTabs.length];
          else if (event.key === 'Home') next = reviewTabs[0];
          else if (event.key === 'End') next = reviewTabs[reviewTabs.length - 1];
          if (!next) return;
          event.preventDefault();
          next.focus();
          var salonId = next.getAttribute('data-reviews-salon');
          if (salonId && salonId !== currentSalon) buildReviews(salonId);
        });
      });
      window.addEventListener('resize', function () {
        clearTimeout(relayout);
        relayout = setTimeout(layout, 150);
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
      buildReviews('uspenskaya');
    }
  }

  /* --- booking modal: messenger -> date -> continue --- */
  var msgrModal = document.getElementById('msgr-modal');
  if (msgrModal) {
    var waOption = msgrModal.querySelector('[data-msgr="whatsapp"]');
    var maxOption = msgrModal.querySelector('[data-msgr="max"]');
    var callOption = msgrModal.querySelector('[data-msgr="call"]');
    var contextBox = msgrModal.querySelector('#msgr-context');
    var consentBox = msgrModal.querySelector('[data-consent]');
    var consentError = msgrModal.querySelector('#msgr-consent-error');
    var dateInput = msgrModal.querySelector('[data-msgr-date]');
    var dateError = msgrModal.querySelector('#msgr-date-error');
    var selectedBox = msgrModal.querySelector('[data-selected-msgr]');
    var nextBtn = msgrModal.querySelector('[data-msgr-next]');
    var backBtn = msgrModal.querySelector('[data-msgr-back]');
    var stepMessenger = msgrModal.querySelector('[data-msgr-step="messenger"]');
    var stepDate = msgrModal.querySelector('[data-msgr-step="date"]');
    var callResult = msgrModal.querySelector('[data-msgr-step="call-result"]');
    var callSalon = msgrModal.querySelector('[data-call-salon]');
    var callNumber = msgrModal.querySelector('[data-call-number]');
    var callCloseBtn = msgrModal.querySelector('[data-call-close]');
    var modalTitle = msgrModal.querySelector('#msgr-title');
    var modalNote = msgrModal.querySelector('#msgr-note');
    var salonSelect = msgrModal.querySelector('[data-msgr-salon]');
    var waHint = waOption ? waOption.querySelector('.msgr-hint') : null;
    var callHint = callOption ? callOption.querySelector('.msgr-hint') : null;
    var footPhone = msgrModal.querySelector('.msgr-foot a');
    var lastBook = null;
    var selectedMsgr = '';
    var selectedSalon = null;
    var desktopQuery = window.matchMedia('(min-width: 641px)');
    function isDesktop() { return desktopQuery.matches; }
    var BOOKING_SALONS = [
      { value: 'vilora', label: 'Вилора Трифонова, 1', message: 'на улице Вилора Трифонова, 1', phone: '+7 925 504-53-54', wa: '79255045354' },
      { value: 'park', label: 'ТЦ «ПАРК 1»', message: 'в ТЦ «ПАРК 1»', phone: '+7 926 939-37-98', wa: '79269393798' },
      { value: 'uspenskaya', label: 'Успенская, 26', message: 'на Успенской, 26', phone: '+7 916 508-10-78', wa: '79165081078' },
      { value: '50let', label: '50 лет Октября, 2с2', message: 'на 50 лет Октября', phone: '+7 995 656-84-75', wa: '79956568475' }
    ];

    function findSalon(value) {
      for (var i = 0; i < BOOKING_SALONS.length; i++) {
        if (BOOKING_SALONS[i].value === value) return BOOKING_SALONS[i];
      }
      return null;
    }

    function salonForTrigger(el) {
      var address = el ? (el.getAttribute('data-salon-address') || el.getAttribute('data-salon') || '') : '';
      if (address) {
        for (var i = 0; i < BOOKING_SALONS.length; i++) {
          var salon = BOOKING_SALONS[i];
          if (address === salon.label || address === salon.message) return salon;
        }
      }
      return findSalon('uspenskaya') || BOOKING_SALONS[BOOKING_SALONS.length - 1];
    }

    function addSalonToText(text, salon) {
      var phrase = 'в салон ' + salon.message;
      var out = text;
      var replaced = false;
      [
        'в салон на 50 лет Октября',
        'в салон на улице Вилора Трифонова, 1',
        'в салон в ТЦ «ПАРК 1»',
        'в салон на Успенской, 26',
        'в салон Cherry',
        'в Cherry'
      ].forEach(function (part) {
        if (out.indexOf(part) !== -1) {
          out = out.split(part).join(phrase);
          replaced = true;
        }
      });
      if (!replaced) {
        if (/[.!?]\s*$/.test(out)) out = out.replace(/([.!?])\s*$/, ' ' + phrase + '$1');
        else out += ' ' + phrase + '.';
      }
      return out;
    }

    function bookingContext(el) {
      return {
        salon: el ? (el.getAttribute('data-salon') || '') : '',
        salonAddress: el ? (el.getAttribute('data-salon-address') || '') : '',
        service: el ? (el.getAttribute('data-service') || '') : '',
        master: el ? (el.getAttribute('data-master') || '') : '',
        masterDative: el ? (el.getAttribute('data-master-dative') || '') : ''
      };
    }

    function bookingText(el) {
      var explicit = el ? el.getAttribute('data-wa-text') : '';
      var ctx = bookingContext(el);
      var salon = selectedSalon || salonForTrigger(el);
      if (explicit) return addSalonToText(explicit, salon);
      if (!ctx.salon && !ctx.service && !ctx.master) {
        return 'Здравствуйте! Хочу записаться в салон ' + salon.message + '. Подскажите, когда есть свободное время.';
      }
      var master = ctx.masterDative || ctx.master;
      var req = 'Хочу записаться';
      if (master) req += ' к мастеру ' + master;
      if (ctx.service) req += ' на услугу «' + ctx.service + '»';
      req += ' в салон ' + salon.message;
      return 'Здравствуйте! ' + req + '. Подскажите, когда есть свободное время?';
    }

    function renderContext(el) {
      if (!contextBox) return;
      var ctx = bookingContext(el);
      var rows = [];
      if (ctx.salonAddress || ctx.salon || ctx.service || ctx.master) {
        rows.push(['Салон', selectedSalon ? selectedSalon.label : (ctx.salonAddress || ctx.salon)]);
      }
      if (ctx.service) rows.push(['Услуга', ctx.service]);
      if (ctx.master) rows.push(['Мастер', ctx.master]);
      contextBox.textContent = '';
      if (!rows.length) {
        contextBox.hidden = true;
        return;
      }
      rows.forEach(function (row) {
        var p = document.createElement('p');
        var label = document.createElement('span');
        var value = document.createElement('b');
        label.textContent = row[0];
        value.textContent = row[1];
        p.appendChild(label);
        p.appendChild(value);
        contextBox.appendChild(p);
      });
      contextBox.hidden = false;
    }

    function updateSalonUi() {
      if (!selectedSalon) return;
      if (salonSelect && salonSelect.value !== selectedSalon.value) salonSelect.value = selectedSalon.value;
      if (waHint) waHint.textContent = selectedSalon.phone;
      if (callHint) callHint.textContent = selectedSalon.phone;
      if (callSalon) callSalon.textContent = selectedSalon.label;
      if (callNumber) {
        callNumber.textContent = selectedSalon.phone;
        callNumber.href = 'tel:+' + selectedSalon.wa;
      }
      if (footPhone) {
        footPhone.textContent = selectedSalon.phone;
        footPhone.href = 'tel:+' + selectedSalon.wa;
      }
      renderContext(lastBook);
    }

    function todayIso() {
      var now = new Date();
      var month = String(now.getMonth() + 1);
      var day = String(now.getDate());
      return now.getFullYear() + '-' + (month.length < 2 ? '0' + month : month) + '-' + (day.length < 2 ? '0' + day : day);
    }

    function parseDateValue(value) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
      if (!m) return null;
      var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
      var date = new Date(y, mo - 1, d);
      if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) return null;
      return date;
    }

    var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    function formatDateLabel(date) {
      return date.getDate() + ' ' + MONTHS_GEN[date.getMonth()] + ' ' + date.getFullYear();
    }

    function updateDateMin() {
      if (dateInput) dateInput.min = todayIso();
    }

    function syncNext() {
      if (!nextBtn) return;
      var isCall = selectedMsgr === 'call';
      nextBtn.disabled = !selectedMsgr || (!isCall && (!dateInput || !parseDateValue(dateInput.value)));
    }

    function showStep(step) {
      var isMessenger = step === 'messenger';
      var isDate = step === 'date';
      var isCall = isDate && selectedMsgr === 'call';
      msgrModal.classList.toggle('is-call', isCall);
      if (stepMessenger) stepMessenger.hidden = !isMessenger;
      if (stepDate) stepDate.hidden = !isDate;
      if (callResult) callResult.hidden = step !== 'call-result';
      if (modalTitle) {
        modalTitle.textContent = step === 'call-result'
          ? 'Телефон салона'
          : (isDate
            ? (isCall ? 'Выберите салон для звонка' : 'Выберите салон и дату визита')
            : 'Как удобнее записаться?');
      }
      if (modalNote) {
        var callStepNote = isDesktop()
          ? 'Шаг 2 из 2. Выберите салон — на следующем шаге покажем его телефон.'
          : 'Шаг 2 из 2. Нажмите «Продолжить» — откроется звонок в выбранный салон.';
        modalNote.textContent = step === 'call-result'
          ? 'Позвоните администратору, чтобы выбрать услугу, мастера и удобное время.'
          : (isDate
            ? (isCall
              ? callStepNote
              : 'Шаг 2 из 2. Салон и дата попадут в сообщение вместе с услугой.')
            : 'Шаг 1 из 2. Выберите мессенджер или позвоните в салон.');
      }
      updateDateMin();
      if (dateInput) dateInput.required = isDate && !isCall;
      syncNext();
      if (isDate) {
        var focusEl = isCall ? salonSelect : dateInput;
        if (focusEl) setTimeout(function () { focusEl.focus(); }, 0);
      }
      if (step === 'call-result' && callNumber) {
        setTimeout(function () { callNumber.focus(); }, 0);
      }
    }

    function selectMessenger(el) {
      selectedMsgr = el.getAttribute('data-msgr') || '';
      msgrModal.querySelectorAll('.msgr-opt').forEach(function (opt) {
        var on = opt === el;
        opt.classList.toggle('is-selected', on);
        opt.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (selectedBox) {
        selectedBox.textContent = selectedMsgr === 'max'
          ? 'MAX'
          : (selectedMsgr === 'call' ? 'Позвонить' : 'WhatsApp');
      }
      if (dateError) dateError.hidden = true;
      showStep('date');
    }

    function resetMessengerChoice() {
      selectedMsgr = '';
      msgrModal.querySelectorAll('.msgr-opt').forEach(function (opt) {
        opt.classList.remove('is-selected');
        opt.setAttribute('aria-pressed', 'false');
      });
      if (selectedBox) selectedBox.textContent = '';
    }

    function openMsgr(btn) {
      lastBook = btn;
      selectedSalon = salonForTrigger(btn);
      resetMessengerChoice();
      if (dateInput) dateInput.value = '';
      if (dateError) dateError.hidden = true;
      if (consentBox) consentBox.checked = false;
      if (consentError) consentError.hidden = true;
      updateSalonUi();
      if (menu && menu.classList.contains('is-open')) closeMenu();
      showStep('messenger');
      if (typeof msgrModal.showModal === 'function') {
        if (!msgrModal.open) msgrModal.showModal();
      } else {
        msgrModal.setAttribute('open', '');
      }
      document.body.classList.add('no-scroll');
      if (!msgrModal.hasAttribute('tabindex')) msgrModal.setAttribute('tabindex', '-1');
      msgrModal.focus();
      var firstOpt = msgrModal.querySelector('.msgr-opt');
      if (firstOpt) setTimeout(function () { firstOpt.focus(); }, 0);
    }

    function closeMsgr() {
      if (typeof msgrModal.close === 'function' && msgrModal.open) {
        msgrModal.close();
      } else {
        msgrModal.removeAttribute('open');
        document.body.classList.remove('no-scroll');
      }
    }

    function continueBooking() {
      if (!selectedMsgr || !lastBook) return;
      var salon = selectedSalon || salonForTrigger(lastBook);
      if (selectedMsgr === 'call') {
        if (dateError) dateError.hidden = true;
        if (consentError) consentError.hidden = true;
        if (isDesktop()) {
          updateSalonUi();
          showStep('call-result');
          return;
        }
        closeMsgr();
        window.location.assign('tel:+' + salon.wa);
        return;
      }
      var date = parseDateValue(dateInput ? dateInput.value : '');
      if (!date) {
        if (dateError) dateError.hidden = false;
        if (dateInput) dateInput.focus();
        return;
      }
      if (dateError) dateError.hidden = true;
      if (consentBox && !consentBox.checked) {
        if (consentError) consentError.hidden = false;
        consentBox.focus();
        return;
      }
      if (consentError) consentError.hidden = true;
      var text = bookingText(lastBook) + ' Желаемая дата визита — ' + formatDateLabel(date) + '.';
      var url = selectedMsgr === 'max'
        ? MAX_SHARE + encodeURIComponent(text)
        : 'https://wa.me/' + salon.wa + '?text=' + encodeURIComponent(text);
      var opened = window.open(url, '_blank');
      if (opened) {
        try { opened.opener = null; } catch (e) {}
      }
      if (!opened) window.location.href = url;
      closeMsgr();
    }

    document.querySelectorAll('[data-book]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openMsgr(el);
      });
    });
    msgrModal.querySelectorAll('[data-msgr-close]').forEach(function (el) {
      el.addEventListener('click', closeMsgr);
    });
    if (consentBox) {
      consentBox.addEventListener('change', function () {
        if (consentBox.checked && consentError) consentError.hidden = true;
      });
    }
    msgrModal.querySelectorAll('.msgr-opt').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        selectMessenger(el);
      });
    });
    if (dateInput) {
      dateInput.addEventListener('input', function () {
        if (dateError) dateError.hidden = !dateInput.value || !!parseDateValue(dateInput.value);
        syncNext();
      });
    }
    if (salonSelect) {
      salonSelect.addEventListener('change', function () {
        selectedSalon = findSalon(salonSelect.value) || selectedSalon;
        updateSalonUi();
        syncNext();
      });
    }
    if (nextBtn) nextBtn.addEventListener('click', continueBooking);
    if (callCloseBtn) callCloseBtn.addEventListener('click', closeMsgr);
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        showStep('messenger');
        var current = msgrModal.querySelector('.msgr-opt.is-selected') || msgrModal.querySelector('.msgr-opt');
        if (current) current.focus();
      });
    }
    msgrModal.addEventListener('click', function (e) {
      if (e.target === msgrModal) closeMsgr();
    });
    msgrModal.addEventListener('close', function () {
      document.body.classList.remove('no-scroll');
      if (lastBook) lastBook.focus();
    });
  }

  /* --- cookie consent: banner + embedded Yandex map --- */
  function readConsent() {
    try {
      return window.localStorage.getItem(CONSENT_KEY);
    } catch (e) {
      return null;
    }
  }
  function writeConsent(value) {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch (e) {
      /* storage may be unavailable in private browsing */
    }
  }

  var mapEmbeds = Array.prototype.slice.call(document.querySelectorAll('[data-map-embed]'));
  mapEmbeds.forEach(function (embed) {
    var placeholder = embed.querySelector('.map-placeholder');
    embed._placeholderHtml = placeholder ? placeholder.outerHTML : '';
  });

  function setMapEmbed(embed, accepted) {
    var src = embed.getAttribute('data-map-src');
    if (!src) return;
    if (accepted) {
      if (embed.querySelector('iframe')) return;
      var iframe = document.createElement('iframe');
      iframe.setAttribute('src', src);
      iframe.setAttribute('width', '1000');
      iframe.setAttribute('height', '400');
      iframe.setAttribute('title', 'Салон Cherry на карте Красногорска');
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('allowfullscreen', '');
      embed.innerHTML = '';
      embed.appendChild(iframe);
    } else if (embed.querySelector('iframe')) {
      embed.innerHTML = embed._placeholderHtml || '';
    }
  }

  function applyConsent() {
    var choice = readConsent();
    mapEmbeds.forEach(function (embed) {
      setMapEmbed(embed, choice === 'accepted');
    });
  }

  var cookieBanner = null;
  function buildCookieBanner() {
    if (cookieBanner) return cookieBanner;
    cookieBanner = document.createElement('div');
    cookieBanner.className = 'cookie-banner';
    cookieBanner.id = 'cookie-banner';
    cookieBanner.setAttribute('role', 'region');
    cookieBanner.setAttribute('aria-label', 'Использование файлов cookie');
    cookieBanner.hidden = true;
    cookieBanner.innerHTML =
      '<div class="cookie-text"><p>Мы используем необходимые файлы cookie для работы сайта и сервис Яндекс.Карт — только с вашего согласия. Подробнее — в <a href="' + legalBase + 'cookies.html">политике использования cookie</a>.</p></div>' +
      '<div class="cookie-actions">' +
        '<button class="btn btn-sm" type="button" data-cookie-accept>Принять</button>' +
        '<button class="cookie-btn" type="button" data-cookie-reject>Только необходимые</button>' +
      '</div>';
    document.body.appendChild(cookieBanner);
    cookieBanner.querySelector('[data-cookie-accept]').addEventListener('click', function () {
      writeConsent('accepted');
      hideCookieBanner();
      applyConsent();
    });
    cookieBanner.querySelector('[data-cookie-reject]').addEventListener('click', function () {
      writeConsent('rejected');
      hideCookieBanner();
      applyConsent();
    });
    return cookieBanner;
  }
  function showCookieBanner(focusAccept) {
    buildCookieBanner();
    cookieBanner.hidden = false;
    if (focusAccept) {
      var accept = cookieBanner.querySelector('[data-cookie-accept]');
      if (accept) accept.focus();
    }
  }
  function hideCookieBanner() {
    if (cookieBanner) cookieBanner.hidden = true;
  }
  function initCookies() {
    var saved = readConsent();
    if (saved !== 'accepted' && saved !== 'rejected') showCookieBanner(false);
    applyConsent();
    mapEmbeds.forEach(function (embed) {
      embed.addEventListener('click', function (e) {
        if (!e.target.closest('[data-map-load]')) return;
        writeConsent('accepted');
        hideCookieBanner();
        applyConsent();
      });
    });
    document.querySelectorAll('[data-cookie-open]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        showCookieBanner(true);
      });
    });
  }
  initCookies();

  /* --- nearest salon route --- */
  var routeButton = document.querySelector('[data-nearest-route]');
  var routeStatus = document.querySelector('[data-route-status]');
  var routeLabel = routeButton ? routeButton.querySelector('[data-route-label]') : null;
  var routeSalons = Array.prototype.slice.call(document.querySelectorAll('.salon-card[data-salon-lat][data-salon-lon][data-salon-name]')).map(function (card) {
    return {
      name: card.getAttribute('data-salon-name'),
      lat: parseFloat(card.getAttribute('data-salon-lat')),
      lon: parseFloat(card.getAttribute('data-salon-lon'))
    };
  }).filter(function (salon) {
    return salon.name && isFinite(salon.lat) && isFinite(salon.lon);
  });
  var routeBusy = false;
  var routeDefaultLabel = routeLabel ? routeLabel.textContent : '';

  function routeDistanceKm(lat1, lon1, lat2, lon2) {
    var rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad;
    var dLon = (lon2 - lon1) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function nearestRouteSalon(lat, lon) {
    var best = null;
    routeSalons.forEach(function (salon) {
      var distance = routeDistanceKm(lat, lon, salon.lat, salon.lon);
      if (!isFinite(distance)) return;
      if (!best || distance < best.distance) {
        best = { name: salon.name, lat: salon.lat, lon: salon.lon, distance: distance };
      }
    });
    return best;
  }

  function formatRouteDistance(km) {
    if (km < 1) return Math.round(km * 1000) + ' м';
    return km.toFixed(1).replace('.', ',') + ' км';
  }

  function setRouteStatus(text, isError) {
    if (!routeStatus) return;
    routeStatus.textContent = text;
    routeStatus.classList.toggle('is-error', !!isError);
  }

  function resetRouteButton() {
    routeBusy = false;
    if (!routeButton) return;
    routeButton.disabled = false;
    routeButton.removeAttribute('aria-busy');
    if (routeLabel) routeLabel.textContent = routeDefaultLabel;
  }

  if (routeButton) {
    if (!routeSalons.length) {
      routeButton.disabled = true;
      routeButton.setAttribute('aria-busy', 'false');
      setRouteStatus('Не удалось загрузить адреса салонов. Обновите страницу.', true);
    } else {
      routeButton.addEventListener('click', function () {
        if (routeBusy) return;
        var geo = navigator.geolocation;
        if (!geo || typeof geo.getCurrentPosition !== 'function') {
          setRouteStatus('Браузер не поддерживает геолокацию. Выберите салон в списке ниже.', true);
          return;
        }
        routeBusy = true;
        routeButton.disabled = true;
        routeButton.setAttribute('aria-busy', 'true');
        if (routeLabel) routeLabel.textContent = 'Определяем местоположение…';
        setRouteStatus('Запрашиваем доступ к геолокации…', false);

        try {
          geo.getCurrentPosition(function (position) {
          var lat = position.coords.latitude;
          var lon = position.coords.longitude;
          if (!isFinite(lat) || !isFinite(lon)) {
            resetRouteButton();
            setRouteStatus('Не удалось получить корректные координаты. Попробуйте ещё раз.', true);
            return;
          }
          var nearest = nearestRouteSalon(lat, lon);
          if (!nearest) {
            resetRouteButton();
            setRouteStatus('Не удалось выбрать салон. Выберите его в списке ниже.', true);
            return;
          }
          var routeUrl = 'https://yandex.ru/maps/?rtext=' +
            encodeURIComponent(lat.toFixed(6) + ',' + lon.toFixed(6) + '~' + nearest.lat + ',' + nearest.lon) +
            '&rtt=pd';
          resetRouteButton();
          setRouteStatus('Ближайший салон — ' + nearest.name + ', ' + formatRouteDistance(nearest.distance) +
            '. Открываем пеший маршрут в Яндекс.Картах.');
          var opened = window.open(routeUrl, '_blank');
          if (opened) {
            try { opened.opener = null; } catch (e) {}
          }
          if (!opened) window.location.href = routeUrl;
        }, function (error) {
          resetRouteButton();
          var message = 'Не удалось определить местоположение. Попробуйте ещё раз или выберите салон в списке ниже.';
          if (error && error.code === 1) {
            message = 'Доступ к геолокации не выдан. Разрешите его в браузере или выберите салон в списке ниже.';
          } else if (error && error.code === 2) {
            message = 'Местоположение недоступно. Попробуйте ещё раз или выберите салон в списке ниже.';
          } else if (error && error.code === 3) {
            message = 'Не удалось получить местоположение вовремя. Попробуйте ещё раз или выберите салон в списке ниже.';
          }
          setRouteStatus(message, true);
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 });
        } catch (error) {
          resetRouteButton();
          setRouteStatus('Не удалось запустить геолокацию. Попробуйте ещё раз или выберите салон в списке ниже.', true);
        }
      });
    }
  }

  /* --- footer year --- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
