(function () {
  'use strict';

  var WA = 'https://wa.me/79956568475';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CONSENT_KEY = 'cherry_cookie_consent_v1';
  var legalBase = document.body.getAttribute('data-legal-base') || '';

  /* --- contact links: build a prefilled WhatsApp message --- */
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

  /* --- 3D gift certificates --- */
  document.querySelectorAll('[data-cert-3d]').forEach(function (stage) {
    var inner = stage.querySelector('[data-cert-3d-inner]');
    var tilt = stage.querySelector('[data-cert-tilt]');
    if (!inner || !tilt) return;

    var ry = 0;
    var rx = 0;
    var target = 0;
    var dragging = false;
    var moved = false;
    var pointerId = null;
    var startX = 0;
    var startY = 0;
    var startRy = 0;
    var startRx = 0;

    function applyRotation() {
      inner.style.setProperty('--cert-ry', ry.toFixed(2) + 'deg');
      tilt.style.setProperty('--cert-rx', rx.toFixed(2) + 'deg');
    }
    function settle() {
      target = Math.round(ry / 180) * 180;
      ry = target;
      rx = 0;
      applyRotation();
    }
    function flip() {
      target = Math.round(ry / 180) * 180 + 180;
      ry = target;
      rx = 0;
      applyRotation();
    }

    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startRy = ry;
      startRx = rx;
      stage.classList.add('is-dragging');
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(pointerId); } catch (err) {}
      }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerId !== pointerId) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      ry = startRy + dx * 0.42;
      rx = Math.max(-22, Math.min(22, startRx - dy * 0.16));
      applyRotation();
    });
    stage.addEventListener('pointerup', function (e) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (!moved) flip();
      else settle();
    });
    stage.addEventListener('pointercancel', function (e) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      settle();
    });
    stage.addEventListener('dragstart', function (e) {
      e.preventDefault();
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        ry += e.key === 'ArrowRight' ? 30 : -30;
        target = ry;
        rx = 0;
        applyRotation();
      } else if (e.key === 'Home') {
        e.preventDefault();
        ry = 0;
        target = 0;
        rx = 0;
        applyRotation();
      }
    });
  });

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

  /* --- full price list modal --- */
  var fullPriceModal = document.getElementById('full-price-modal');
  var closeFullPriceModal = function () {};
  if (fullPriceModal) {
    var fullPriceOpener = null;
    var fullPriceCloseBtn = fullPriceModal.querySelector('[data-price-close]');
    var fullPriceScroll = fullPriceModal.querySelector('[data-price-scroll]');

    var finishCloseFullPrice = function (restoreFocus) {
      if (fullPriceScroll) fullPriceScroll.scrollTop = 0;
      var otherDialog = document.querySelector('dialog[open]');
      if (!otherDialog && !(menu && menu.classList.contains('is-open'))) {
        document.body.classList.remove('no-scroll');
      }
      if (restoreFocus && fullPriceOpener && !otherDialog && typeof fullPriceOpener.focus === 'function') {
        fullPriceOpener.focus();
      }
    };

    closeFullPriceModal = function (restoreFocus) {
      if (!fullPriceModal.open) return;
      if (typeof fullPriceModal.close === 'function') {
        fullPriceModal.close();
      } else {
        fullPriceModal.removeAttribute('open');
        finishCloseFullPrice(restoreFocus);
      }
    };

    var openFullPriceModal = function (opener) {
      fullPriceOpener = opener || null;
      if (fullPriceScroll) fullPriceScroll.scrollTop = 0;
      if (typeof fullPriceModal.showModal === 'function') {
        if (!fullPriceModal.open) fullPriceModal.showModal();
      } else {
        fullPriceModal.setAttribute('open', '');
      }
      document.body.classList.add('no-scroll');
      if (!fullPriceModal.hasAttribute('tabindex')) fullPriceModal.setAttribute('tabindex', '-1');
      fullPriceModal.focus();
      if (fullPriceCloseBtn) fullPriceCloseBtn.focus();
    };

    document.querySelectorAll('[data-open-full-price]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openFullPriceModal(btn);
      });
    });
    fullPriceModal.querySelectorAll('[data-price-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeFullPriceModal(true); });
    });
    fullPriceModal.addEventListener('click', function (e) {
      if (e.target === fullPriceModal) closeFullPriceModal(true);
    });
    fullPriceModal.addEventListener('close', function () {
      finishCloseFullPrice(true);
    });
  }

  /* --- booking modal: salon select -> call --- */
  var msgrModal = document.getElementById('msgr-modal');
  if (msgrModal) {
    var contextBox = msgrModal.querySelector('#msgr-context');
    var nextBtn = msgrModal.querySelector('[data-msgr-next]');
    var stepCall = msgrModal.querySelector('[data-msgr-step="date"]');
    var callResult = msgrModal.querySelector('[data-msgr-step="call-result"]');
    var callSalon = msgrModal.querySelector('[data-call-salon]');
    var callNumber = msgrModal.querySelector('[data-call-number]');
    var callCloseBtn = msgrModal.querySelector('[data-call-close]');
    var modalTitle = msgrModal.querySelector('#msgr-title');
    var modalNote = msgrModal.querySelector('#msgr-note');
    var salonSelect = msgrModal.querySelector('[data-msgr-salon]');
    var lastBook = null;
    var selectedSalon = null;
    var desktopQuery = window.matchMedia('(min-width: 641px)');

    function isDesktop() {
      return desktopQuery.matches;
    }

    var BOOKING_SALONS = [
      { value: 'park', label: 'ТЦ «ПАРК 1»', message: 'в ТЦ «ПАРК 1»', phone: '+7 926 939-37-98', tel: '79269393798' },
      { value: 'uspenskaya', label: 'Успенская, 26', message: 'на Успенской, 26', phone: '+7 916 508-10-78', tel: '79165081078' },
      { value: '50let', label: '50 лет Октября, 2с2', message: 'на 50 лет Октября', phone: '+7 995 656-84-75', tel: '79956568475' },
      { value: 'vilora', label: 'Вилора Трифонова, 1', message: 'на улице Вилора Трифонова, 1', phone: '+7 925 504-53-54', tel: '79255045354' }
    ];

    function salonForTrigger(btn) {
      var value = btn.getAttribute('data-salon');
      for (var i = 0; i < BOOKING_SALONS.length; i++) {
        var item = BOOKING_SALONS[i];
        if (item.value === value || item.label === value) return item;
      }
      for (var j = 0; j < BOOKING_SALONS.length; j++) {
        if (btn.getAttribute('data-salon-address') === BOOKING_SALONS[j].label) return BOOKING_SALONS[j];
      }
      return BOOKING_SALONS[1];
    }

    function bookingContext(btn) {
      if (!btn) return [];
      var service = btn.getAttribute('data-service');
      var master = btn.getAttribute('data-master');
      var rows = [];
      if (service) rows.push({ label: 'Услуга', value: service });
      if (master) rows.push({ label: 'Мастер', value: master });
      return rows;
    }

    function bookingText(btn) {
      if (!btn) return '';
      var salon = selectedSalon || salonForTrigger(btn);
      var service = btn.getAttribute('data-service');
      var master = btn.getAttribute('data-master');
      var dative = btn.getAttribute('data-master-dative');
      var text = 'Здравствуйте! Хочу записаться ';
      if (master) text += 'к мастеру ' + dative + ' ';
      if (dative) text += 'на услугу «' + master + '» ';
      else if (service) text += 'на ' + service + ' ';
      text += salon.message + '. Подскажите, когда есть свободное время?';
      return text;
    }

    function renderContext(rows) {
      if (!contextBox) return;
      contextBox.innerHTML = '';
      rows.forEach(function (row) {
        var item = document.createElement('p');
        var label = document.createElement('span');
        label.textContent = row.label;
        var val = document.createElement('b');
        val.textContent = row.value;
        item.appendChild(label);
        item.appendChild(val);
        contextBox.appendChild(item);
      });
      contextBox.hidden = rows.length === 0;
    }

    function updateSalonUi() {
      var salon = selectedSalon || BOOKING_SALONS[1];
      callSalon.textContent = salon.label;
      callNumber.textContent = salon.phone;
      callNumber.setAttribute('href', 'tel:+' + salon.tel);
      if (salonSelect) salonSelect.value = salon.value;
      renderContext(bookingContext(lastBook));
    }

    function showStep(step) {
      var isResult = step === 'call-result';
      if (stepCall) stepCall.hidden = isResult;
      if (callResult) callResult.hidden = !isResult;
      if (modalTitle) modalTitle.textContent = isResult ? 'Телефон салона' : 'Выберите салон для звонка';
      if (modalNote) {
        modalNote.textContent = isResult
          ? 'Позвоните администратору, чтобы выбрать услугу, мастера и удобное время.'
          : (isDesktop()
            ? 'Выберите салон — на следующем шаге покажем его телефон.'
            : 'Выберите салон и нажмите «Продолжить» — откроется звонок.');
      }
      if (nextBtn) nextBtn.disabled = false;
      if (isResult && callNumber) {
        setTimeout(function () { callNumber.focus(); }, 0);
      } else if (salonSelect) {
        setTimeout(function () { salonSelect.focus(); }, 0);
      }
    }

    function openMsgr(btn) {
      lastBook = btn;
      selectedSalon = salonForTrigger(btn);
      updateSalonUi();
      if (menu && menu.classList.contains('is-open')) closeMenu();
      showStep('call');
      if (typeof msgrModal.showModal === 'function') {
        if (!msgrModal.open) msgrModal.showModal();
      } else {
        msgrModal.setAttribute('open', '');
      }
      document.body.classList.add('no-scroll');
      if (!msgrModal.hasAttribute('tabindex')) msgrModal.setAttribute('tabindex', '-1');
      msgrModal.focus();
    }

    function closeMsgr() {
      if (typeof msgrModal.close === 'function' && msgrModal.open) {
        msgrModal.close();
      } else {
        msgrModal.removeAttribute('open');
        msgrModal.dispatchEvent(new Event('close'));
      }
    }

    function continueBooking() {
      if (!lastBook) return;
      var salon = selectedSalon || salonForTrigger(lastBook);
      updateSalonUi();
      if (isDesktop()) {
        showStep('call-result');
        return;
      }
      closeMsgr();
      window.location.assign('tel:+' + salon.tel);
    }

  document.querySelectorAll('[data-book]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (fullPriceModal && fullPriceModal.open && fullPriceModal.contains(btn)) {
        closeFullPriceModal(false);
      }
      openMsgr(btn);
    });
  });

    msgrModal.querySelectorAll('[data-msgr-close]').forEach(function (btn) {
      btn.addEventListener('click', closeMsgr);
    });
    if (salonSelect) {
      salonSelect.addEventListener('change', function () {
        selectedSalon = null;
        for (var i = 0; i < BOOKING_SALONS.length; i++) {
          if (BOOKING_SALONS[i].value === salonSelect.value) { selectedSalon = BOOKING_SALONS[i]; break; }
        }
        updateSalonUi();
      });
    }
    if (nextBtn) nextBtn.addEventListener('click', continueBooking);
    if (callCloseBtn) callCloseBtn.addEventListener('click', closeMsgr);
    msgrModal.addEventListener('click', function (e) {
      if (e.target === msgrModal) closeMsgr();
    });
    msgrModal.addEventListener('close', function () {
      if (!document.querySelector('dialog[open]') && !(menu && menu.classList.contains('is-open'))) {
        document.body.classList.remove('no-scroll');
      }
      if (lastBook && typeof lastBook.focus === 'function') lastBook.focus();
    });

    /* --- master works modal: gallery + lightbox --- */
    var WORK_IMAGE_BASE = 'assets/img/master-works/';
        var MASTER_WORKS = {
      emin: [
        { id: 'emin-01', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-02', w: 480, h: 853, fw: 720, fh: 1280 },
        { id: 'emin-03', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-04', w: 480, h: 853, fw: 720, fh: 1280 },
        { id: 'emin-05', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-06', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-007', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-008', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-009', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-010', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-011', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-012', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-013', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-014', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-015', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emin-016', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'emin-017', w: 480, h: 853, fw: 720, fh: 1280 }
      ],
      ekaterina: [
        { id: 'ekaterina-01', w: 480, h: 647, fw: 900, fh: 1213 },
        { id: 'ekaterina-02', w: 480, h: 647, fw: 900, fh: 1213 },
        { id: 'ekaterina-03', w: 480, h: 647, fw: 900, fh: 1213 },
        { id: 'ekaterina-04', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'ekaterina-05', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'ekaterina-06', w: 480, h: 647, fw: 780, fh: 1052 },
        { id: 'ekaterina-07', w: 480, h: 647, fw: 780, fh: 1052 }
      ],
      aleksandra: [
        { id: 'aleksandra-01', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-02', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-03', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-04', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-05', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-06', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-07', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-08', w: 480, h: 639, fw: 540, fh: 719 },
        { id: 'aleksandra-09', w: 480, h: 626, fw: 540, fh: 704 },
        { id: 'aleksandra-10', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'aleksandra-11', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'aleksandra-12', w: 480, h: 480, fw: 540, fh: 540 },
        { id: 'aleksandra-13', w: 480, h: 480, fw: 540, fh: 540 },
        { id: 'aleksandra-14', w: 480, h: 480, fw: 540, fh: 540 },
        { id: 'aleksandra-15', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-16', w: 480, h: 480, fw: 540, fh: 540 },
        { id: 'aleksandra-17', w: 480, h: 480, fw: 540, fh: 540 },
        { id: 'aleksandra-18', w: 480, h: 480, fw: 540, fh: 540 },
        { id: 'aleksandra-19', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-20', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-21', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-22', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-23', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-24', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-25', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-26', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-27', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-28', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-29', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-30', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-31', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-32', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-33', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-34', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-35', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-36', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-37', w: 480, h: 360, fw: 900, fh: 675 },
        { id: 'aleksandra-38', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'aleksandra-39', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'aleksandra-40', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-41', w: 480, h: 360, fw: 900, fh: 675 },
        { id: 'aleksandra-42', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-43', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-44', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-45', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-46', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-47', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-48', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-49', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-50', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'aleksandra-51', w: 480, h: 480, fw: 900, fh: 900 }
      ],
      emil: [
        { id: 'emil-001', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emil-002', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'emil-003', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'emil-004', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emil-005', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emil-006', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'emil-007', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'emil-008', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'emil-009', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'emil-010', w: 480, h: 480, fw: 900, fh: 900 }
      ],
      nadezhda: [
        { id: 'nadezhda-001', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'nadezhda-002', w: 480, h: 480, fw: 900, fh: 900 }
      ],
      denis: [
        { id: 'denis-001', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-002', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-003', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-004', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-005', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-006', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-007', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-008', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-009', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-010', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-011', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-012', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-013', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'denis-014', w: 480, h: 480, fw: 900, fh: 900 }
      ],
      roza: [
        { id: 'roza-001', w: 480, h: 333, fw: 900, fh: 625 },
        { id: 'roza-002', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-003', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'roza-004', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'roza-005', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-006', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-007', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-008', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-009', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-010', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-011', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-012', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-013', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-014', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-015', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-016', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-017', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-018', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-019', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-020', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-021', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-022', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-023', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-024', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'roza-025', w: 480, h: 480, fw: 900, fh: 900 }
      ],
      diana: [
        { id: 'diana-001', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-002', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-003', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-004', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-005', w: 480, h: 641, fw: 900, fh: 1201 },
        { id: 'diana-006', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-007', w: 480, h: 640, fw: 736, fh: 981 },
        { id: 'diana-008', w: 480, h: 640, fw: 736, fh: 981 },
        { id: 'diana-009', w: 480, h: 523, fw: 697, fh: 760 },
        { id: 'diana-010', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-011', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-012', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-013', w: 480, h: 832, fw: 591, fh: 1024 },
        { id: 'diana-014', w: 473, h: 980, fw: 473, fh: 980 },
        { id: 'diana-015', w: 480, h: 600, fw: 768, fh: 960 },
        { id: 'diana-016', w: 480, h: 720, fw: 591, fh: 887 },
        { id: 'diana-017', w: 480, h: 944, fw: 540, fh: 1062 },
        { id: 'diana-018', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'diana-019', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-020', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-021', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-022', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-023', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-024', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-025', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-026', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-027', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-028', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-029', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-030', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-031', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-032', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-033', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-034', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-035', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-036', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-037', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-038', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-039', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-040', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-041', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-042', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-043', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-044', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-045', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-046', w: 473, h: 640, fw: 473, fh: 640 },
        { id: 'diana-047', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-048', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-049', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-050', w: 473, h: 1024, fw: 473, fh: 1024 },
        { id: 'diana-051', w: 473, h: 960, fw: 473, fh: 960 },
        { id: 'diana-052', w: 473, h: 903, fw: 473, fh: 903 },
        { id: 'diana-053', w: 473, h: 640, fw: 473, fh: 640 },
        { id: 'diana-054', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-055', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-056', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-057', w: 473, h: 960, fw: 473, fh: 960 },
        { id: 'diana-058', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-059', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-060', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-061', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-062', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-063', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-064', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-065', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-066', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-067', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-068', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-069', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-070', w: 480, h: 600, fw: 900, fh: 1125 },
        { id: 'diana-071', w: 480, h: 640, fw: 768, fh: 1024 },
        { id: 'diana-072', w: 480, h: 861, fw: 540, fh: 969 },
        { id: 'diana-073', w: 480, h: 873, fw: 540, fh: 982 },
        { id: 'diana-074', w: 480, h: 912, fw: 540, fh: 1026 },
        { id: 'diana-075', w: 480, h: 912, fw: 540, fh: 1026 },
        { id: 'diana-076', w: 480, h: 480, fw: 900, fh: 900 },
        { id: 'diana-077', w: 480, h: 912, fw: 540, fh: 1026 },
        { id: 'diana-078', w: 480, h: 912, fw: 540, fh: 1026 },
        { id: 'diana-079', w: 480, h: 837, fw: 540, fh: 942 },
        { id: 'diana-080', w: 480, h: 873, fw: 540, fh: 982 },
        { id: 'diana-081', w: 480, h: 873, fw: 540, fh: 982 },
        { id: 'diana-082', w: 480, h: 873, fw: 540, fh: 982 },
        { id: 'diana-083', w: 480, h: 848, fw: 480, fh: 848 },
        { id: 'diana-084', w: 480, h: 848, fw: 480, fh: 848 }
      ],
      syuzana: [
        { id: 'syuzana-001', w: 480, h: 636, fw: 540, fh: 716 },
        { id: 'syuzana-002', w: 480, h: 609, fw: 540, fh: 685 },
        { id: 'syuzana-003', w: 480, h: 610, fw: 540, fh: 686 },
        { id: 'syuzana-004', w: 480, h: 604, fw: 540, fh: 680 },
        { id: 'syuzana-005', w: 480, h: 607, fw: 540, fh: 683 }
      ],
      olga: [
        { id: 'olga-001', w: 480, h: 794, fw: 618, fh: 1022 },
        { id: 'olga-002', w: 480, h: 356, fw: 900, fh: 667 },
        { id: 'olga-003', w: 480, h: 430, fw: 900, fh: 806 },
        { id: 'olga-004', w: 480, h: 553, fw: 842, fh: 970 },
        { id: 'olga-005', w: 480, h: 498, fw: 870, fh: 902 }
      ],
      nastya: [
        { id: 'nastya-001', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-002', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-003', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-004', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-005', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-006', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-007', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-008', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-009', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-010', w: 480, h: 853, fw: 900, fh: 1600 },
        { id: 'nastya-011', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'nastya-012', w: 480, h: 640, fw: 900, fh: 1200 },
        { id: 'nastya-013', w: 480, h: 853, fw: 720, fh: 1280 }
      ],
      anastasiya: [
        { id: 'anastasiya-001', w: 480, h: 484, fw: 900, fh: 908 },
        { id: 'anastasiya-002', w: 480, h: 594, fw: 900, fh: 1115 },
        { id: 'anastasiya-003', w: 480, h: 610, fw: 900, fh: 1145 },
        { id: 'anastasiya-004', w: 480, h: 600, fw: 900, fh: 1125 },
        { id: 'anastasiya-005', w: 480, h: 598, fw: 900, fh: 1121 },
        { id: 'anastasiya-006', w: 480, h: 601, fw: 900, fh: 1127 },
        { id: 'anastasiya-007', w: 480, h: 600, fw: 900, fh: 1125 },
        { id: 'anastasiya-008', w: 480, h: 603, fw: 900, fh: 1130 },
        { id: 'anastasiya-009', w: 480, h: 477, fw: 900, fh: 895 },
        { id: 'anastasiya-010', w: 480, h: 600, fw: 900, fh: 1125 },
        { id: 'anastasiya-011', w: 480, h: 641, fw: 900, fh: 1202 }
      ]
    };
    var portfolioModal = document.getElementById('portfolio-modal');
    if (portfolioModal) {
      var portfolioTitle = portfolioModal.querySelector('#portfolio-title');
      var portfolioNote = portfolioModal.querySelector('#portfolio-note');
      var portfolioGrid = portfolioModal.querySelector('[data-portfolio-grid]');
      var portfolioScroll = portfolioModal.querySelector('[data-portfolio-scroll]');
      var portfolioBook = portfolioModal.querySelector('[data-portfolio-book]');
      var portfolioLightbox = portfolioModal.querySelector('[data-portfolio-lightbox]');
      var lbImg = portfolioModal.querySelector('[data-lb-img]');
      var lbAvif = portfolioModal.querySelector('[data-lb-avif]');
      var lbWebp = portfolioModal.querySelector('[data-lb-webp]');
      var lbCount = portfolioModal.querySelector('[data-lb-count]');
      var lbClose = portfolioModal.querySelector('[data-lb-close]');
      var lbPrev = portfolioModal.querySelector('[data-lb-prev]');
      var lbNext = portfolioModal.querySelector('[data-lb-next]');
      var currentPhotos = [];
      var currentMaster = '';
      var currentIndex = 0;
      var portfolioOpener = null;
      var returnFocus = null;

      function setLightbox(index) {
        if (!currentPhotos.length) return;
        currentIndex = (index + currentPhotos.length) % currentPhotos.length;
        var photo = currentPhotos[currentIndex];
        var base = WORK_IMAGE_BASE + photo.id + '-' + photo.fw;
        lbAvif.srcset = base + '.avif';
        lbWebp.srcset = base + '.webp';
        lbImg.src = base + '.jpg';
        lbImg.width = photo.fw;
        lbImg.height = photo.fh;
        lbImg.alt = currentMaster + ' — работа ' + (currentIndex + 1);
        lbCount.textContent = (currentIndex + 1) + ' / ' + currentPhotos.length;
      }

      function openLightbox(index) {
        setLightbox(index);
        portfolioLightbox.hidden = false;
        portfolioModal.classList.add('is-lightbox');
        if (lbClose) lbClose.focus();
      }

      function closeLightbox() {
        if (portfolioLightbox.hidden) return;
        portfolioLightbox.hidden = true;
        portfolioModal.classList.remove('is-lightbox');
        var thumbs = portfolioGrid.querySelectorAll('.portfolio-thumb');
        var thumb = thumbs[currentIndex];
        if (thumb && typeof thumb.focus === 'function') thumb.focus();
      }

      function openPortfolio(card) {
        var photos = MASTER_WORKS[card.getAttribute('data-gallery')];
        if (!photos || !photos.length) return;
        var source = card.querySelector('.master-book');
        var nameEl = card.querySelector('.master-info h4');
        var roleEl = card.querySelector('.master-info p');
        currentMaster = nameEl ? nameEl.textContent : 'Работы';
        currentPhotos = photos;
        currentIndex = 0;
        portfolioOpener = card.querySelector('.master-open') || card;
        var role = roleEl ? roleEl.textContent : '';
        var salon = source ? source.getAttribute('data-salon') : '';
        portfolioTitle.textContent = currentMaster;
        portfolioNote.textContent = [role, salon, 'галерея работ'].filter(Boolean).join(' · ');
        if (portfolioBook && source) {
          ['data-master', 'data-master-dative', 'data-service', 'data-salon', 'data-salon-address'].forEach(function (name) {
            if (source.hasAttribute(name)) portfolioBook.setAttribute(name, source.getAttribute(name));
            else portfolioBook.removeAttribute(name);
          });
        }
        portfolioGrid.innerHTML = '';
        photos.forEach(function (photo, index) {
          var item = document.createElement('li');
          item.className = 'portfolio-item';
          var button = document.createElement('button');
          button.type = 'button';
          button.className = 'portfolio-thumb';
          button.setAttribute('data-photo-index', String(index));
          button.setAttribute('aria-label', 'Открыть фото ' + (index + 1) + ' из ' + photos.length);
          var picture = document.createElement('picture');
          var avif = document.createElement('source');
          avif.type = 'image/avif';
          avif.srcset = WORK_IMAGE_BASE + photo.id + '-480.avif';
          var webp = document.createElement('source');
          webp.type = 'image/webp';
          webp.srcset = WORK_IMAGE_BASE + photo.id + '-480.webp';
          var img = document.createElement('img');
          img.src = WORK_IMAGE_BASE + photo.id + '-480.jpg';
          img.width = photo.w;
          img.height = photo.h;
          img.alt = '';
          img.loading = 'lazy';
          img.decoding = 'async';
          picture.appendChild(avif);
          picture.appendChild(webp);
          picture.appendChild(img);
          button.appendChild(picture);
          item.appendChild(button);
          portfolioGrid.appendChild(item);
        });
        portfolioScroll.scrollTop = 0;
        closeLightbox();
        if (menu && menu.classList.contains('is-open')) closeMenu();
        if (typeof portfolioModal.showModal === 'function') {
          if (!portfolioModal.open) portfolioModal.showModal();
        } else {
          portfolioModal.setAttribute('open', '');
        }
        document.body.classList.add('no-scroll');
        if (!portfolioModal.hasAttribute('tabindex')) portfolioModal.setAttribute('tabindex', '-1');
      }

      function closePortfolio(restore) {
        if (!portfolioModal.open) return;
        returnFocus = restore ? portfolioOpener : null;
        if (typeof portfolioModal.close === 'function') {
          portfolioModal.close();
        } else {
          portfolioModal.removeAttribute('open');
          portfolioModal.dispatchEvent(new Event('close'));
        }
      }

      document.querySelectorAll('.master-card[data-gallery]').forEach(function (card) {
        card.addEventListener('click', function (e) {
          if (e.target.closest('[data-book]')) return;
          openPortfolio(card);
        });
        var openEl = card.querySelector('.master-open');
        if (openEl) {
          openEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openPortfolio(card);
            }
          });
        }
      });

      portfolioGrid.addEventListener('click', function (e) {
        var thumb = e.target.closest('.portfolio-thumb');
        if (!thumb) return;
        openLightbox(Number(thumb.getAttribute('data-photo-index')) || 0);
      });

      if (lbClose) lbClose.addEventListener('click', closeLightbox);
      if (lbPrev) lbPrev.addEventListener('click', function () { setLightbox(currentIndex - 1); });
      if (lbNext) lbNext.addEventListener('click', function () { setLightbox(currentIndex + 1); });
      portfolioLightbox.addEventListener('click', function (e) {
        if (e.target === portfolioLightbox) closeLightbox();
      });
      portfolioModal.querySelectorAll('[data-portfolio-close]').forEach(function (btn) {
        btn.addEventListener('click', function () { closePortfolio(true); });
      });
      if (portfolioBook) {
        portfolioBook.addEventListener('click', function () {
          if (!portfolioOpener) return;
          closePortfolio(false);
          openMsgr(portfolioBook);
        });
      }
      portfolioModal.addEventListener('click', function (e) {
        if (e.target === portfolioModal) closePortfolio(true);
      });
      portfolioModal.addEventListener('cancel', function (e) {
        if (!portfolioLightbox.hidden) {
          e.preventDefault();
          closeLightbox();
        }
      });
      portfolioModal.addEventListener('keydown', function (e) {
        if (portfolioLightbox.hidden) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeLightbox();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightbox(currentIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightbox(currentIndex + 1);
        }
      });
      portfolioModal.addEventListener('close', function () {
        closeLightbox();
        document.body.classList.toggle('no-scroll', !!msgrModal.open);
        if (returnFocus && !msgrModal.open && typeof returnFocus.focus === 'function') returnFocus.focus();
        returnFocus = null;
      });
    }

    /* --- works gallery: category filters + photo lightbox --- */
    var galleryModal = document.getElementById('gallery-modal');
    if (galleryModal) {
      var galleryStage = galleryModal.querySelector('[data-gallery-stage]');
      var galleryImg = galleryModal.querySelector('[data-gallery-img]');
      var galleryAvif = galleryModal.querySelector('[data-gallery-avif]');
      var galleryWebp = galleryModal.querySelector('[data-gallery-webp]');
      var galleryAuthor = galleryModal.querySelector('[data-gallery-author]');
      var galleryTitle = galleryModal.querySelector('#gallery-lb-title');
      var galleryCount = galleryModal.querySelector('[data-gallery-count]');
      var galleryCloseBtn = galleryModal.querySelector('[data-gallery-close]');
      var galleryPrev = galleryModal.querySelector('[data-gallery-prev]');
      var galleryNext = galleryModal.querySelector('[data-gallery-next]');
      var galleryBook = galleryModal.querySelector('[data-gallery-book]');
      var galleryPhotos = [];
      var galleryIndex = 0;
      var galleryOpener = null;
      var galleryReturnFocus = null;
      var galleryTouchX = null;
      var galleryTouchY = null;

      function visibleWorkButtons() {
        return Array.prototype.slice.call(document.querySelectorAll('.work:not([hidden]) [data-work-open]'));
      }

      function setGalleryPhoto(index) {
        if (!galleryPhotos.length) return;
        galleryIndex = (index + galleryPhotos.length) % galleryPhotos.length;
        var btn = galleryPhotos[galleryIndex];
        var id = btn.getAttribute('data-work-id');
        galleryAvif.srcset = 'assets/img/' + id + '-500.avif';
        galleryWebp.srcset = 'assets/img/' + id + '-500.webp';
        galleryImg.src = 'assets/img/' + id + '.jpg';
        galleryImg.removeAttribute('width');
        galleryImg.removeAttribute('height');
        galleryImg.alt = btn.getAttribute('data-work-alt') || '';
        galleryAuthor.textContent = btn.getAttribute('data-work-author') || '';
        galleryTitle.textContent = btn.getAttribute('data-work-service') || '';
        galleryCount.textContent = (galleryIndex + 1) + ' / ' + galleryPhotos.length;
        if (galleryBook) {
          ['data-master', 'data-master-dative', 'data-service', 'data-salon', 'data-salon-address'].forEach(function (name) {
            if (btn.hasAttribute(name)) galleryBook.setAttribute(name, btn.getAttribute(name));
            else galleryBook.removeAttribute(name);
          });
        }
      }

      function openGallery(btn) {
        galleryPhotos = visibleWorkButtons();
        var start = galleryPhotos.indexOf(btn);
        if (start < 0) start = 0;
        galleryOpener = btn;
        setGalleryPhoto(start);
        if (menu && menu.classList.contains('is-open')) closeMenu();
        if (typeof galleryModal.showModal === 'function') {
          if (!galleryModal.open) galleryModal.showModal();
        } else {
          galleryModal.setAttribute('open', '');
        }
        document.body.classList.add('no-scroll');
        if (!galleryModal.hasAttribute('tabindex')) galleryModal.setAttribute('tabindex', '-1');
        if (galleryCloseBtn) galleryCloseBtn.focus();
      }

      function closeGallery(restore) {
        if (typeof galleryModal.close === 'function' && galleryModal.open) {
          galleryReturnFocus = restore ? galleryOpener : null;
          galleryModal.close();
        } else if (galleryModal.hasAttribute('open')) {
          galleryReturnFocus = restore ? galleryOpener : null;
          galleryModal.removeAttribute('open');
          galleryModal.dispatchEvent(new Event('close'));
        }
      }

      document.querySelectorAll('[data-work-open]').forEach(function (btn) {
        btn.addEventListener('click', function () { openGallery(btn); });
      });

      document.querySelectorAll('[data-work-filter]').forEach(function (filterBtn) {
        filterBtn.addEventListener('click', function () {
          var filter = filterBtn.getAttribute('data-work-filter');
          document.querySelectorAll('[data-work-filter]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', btn === filterBtn ? 'true' : 'false');
          });
          document.querySelectorAll('.work[data-category]').forEach(function (item) {
            item.hidden = !(filter === 'all' || item.getAttribute('data-category') === filter);
          });
        });
      });

      if (galleryCloseBtn) galleryCloseBtn.addEventListener('click', function () { closeGallery(true); });
      if (galleryPrev) galleryPrev.addEventListener('click', function () { setGalleryPhoto(galleryIndex - 1); });
      if (galleryNext) galleryNext.addEventListener('click', function () { setGalleryPhoto(galleryIndex + 1); });
      galleryModal.addEventListener('click', function (e) {
        if (e.target === galleryModal || e.target === galleryStage) closeGallery(true);
      });
      galleryModal.addEventListener('cancel', function () {
        galleryReturnFocus = galleryOpener;
      });
      galleryModal.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setGalleryPhoto(galleryIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setGalleryPhoto(galleryIndex + 1);
        }
      });
      if (galleryStage) {
        galleryStage.addEventListener('touchstart', function (e) {
          if (e.touches.length !== 1) return;
          galleryTouchX = e.touches[0].clientX;
          galleryTouchY = e.touches[0].clientY;
        }, { passive: true });
        galleryStage.addEventListener('touchend', function (e) {
          if (galleryTouchX === null || !e.changedTouches.length) return;
          var dx = e.changedTouches[0].clientX - galleryTouchX;
          var dy = e.changedTouches[0].clientY - galleryTouchY;
          galleryTouchX = null;
          galleryTouchY = null;
          if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
          setGalleryPhoto(galleryIndex + (dx < 0 ? 1 : -1));
        }, { passive: true });
      }
      if (galleryBook) {
        galleryBook.addEventListener('click', function () {
          if (!galleryPhotos.length) return;
          closeGallery(false);
          openMsgr(galleryBook);
        });
      }
      galleryModal.addEventListener('close', function () {
        document.body.classList.toggle('no-scroll', !!document.querySelector('dialog[open]') || !!(menu && menu.classList.contains('is-open')));
        if (galleryReturnFocus && !msgrModal.open && typeof galleryReturnFocus.focus === 'function') galleryReturnFocus.focus();
        galleryReturnFocus = null;
        galleryOpener = null;
      });
    }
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
