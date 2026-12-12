/* ЯВодій: Щоденне колесо нагород, флешкартки інтервального повторення та навчальний план */
(function () {
  window.showWheel = function showWheel() {
    if (!P) return;
    if (P.wheelDate === td()) {
      return toast('Наступне обертання буде доступне завтра');
    }
    var labels = [
      '25 монет',
      '50 монет',
      '100 монет',
      'Мідний фініш',
      'Захист серії',
      '30 монет',
      'Нічний фініш',
      'Міський парк',
    ];
    $('ov').innerHTML =
      '<div class="mod" role="dialog" aria-modal="true" aria-label="Колесо нагород">' +
        '<div class="card" style="text-align:center">' +
          '<div class="card-head" style="margin-bottom:4px">' +
            '<div style="text-align:left"><div class="kicker">ЩОДЕННА НАГОРОДА</div><h2>Колесо маленьких перемог</h2></div>' +
            '<button class="x" id="wheel-close" aria-label="Закрити">✕</button>' +
          '</div>' +
          '<p>Одне обертання на день. Монети та фініші авто зберігаються в твоєму профілі.</p>' +
          '<div class="wheel-pointer">▼</div>' +
          '<div class="wheel" id="wheel">' +
            labels
              .map(function (l, i) {
                var a = i * 45 + 22.5;
                return (
                  '<span class="wheel-label" style="transform:rotate(' +
                  a +
                  'deg) translateY(-90px) rotate(-' +
                  a +
                  'deg)">' +
                  esc(l) +
                  '</span>'
                );
              })
              .join('') +
          '</div>' +
          '<button class="btn full" id="spin">Обертати колесо</button>' +
          '<div id="wheel-result"></div>' +
        '</div>' +
      '</div>';

    $('wheel-close').onclick = function () {
      $('ov').innerHTML = '';
    };

    $('spin').onclick = function () {
      var btn = $('spin');
      var wheel = $('wheel');
      var index = Math.floor(Math.random() * labels.length);
      var targetAngle = 360 - (index * 45 + 22.5);
      var turns = 1800 + targetAngle;
      btn.disabled = true;
      wheel.style.transform = 'rotate(' + turns + 'deg)';
      setTimeout(function () {
        var reward = labels[index];
        P.garageSkins = P.garageSkins || ['olive'];
        if (index === 0) P.coins = (P.coins || 0) + 25;
        else if (index === 1) P.coins = (P.coins || 0) + 50;
        else if (index === 2) P.coins = (P.coins || 0) + 100;
        else if (index === 3) {
          if (P.garageSkins.indexOf('copper') < 0) P.garageSkins.push('copper');
          else P.coins = (P.coins || 0) + 35;
        } else if (index === 4) {
          P.streakShield = (P.streakShield || 0) + 1;
        } else if (index === 5) {
          P.coins = (P.coins || 0) + 30;
        } else if (index === 6) {
          if (P.garageSkins.indexOf('night') < 0) P.garageSkins.push('night');
          else P.coins = (P.coins || 0) + 35;
        } else {
          P.cityDecor = true;
        }
        P.wheelDate = td();
        save();
        var resBox = $('wheel-result');
        if (resBox) {
          resBox.innerHTML =
            '<div class="notice-box" style="margin-top:14px">Твоя нагорода: <b>' +
            esc(reward) +
            '</b></div>' +
            '<button class="btn g full" id="wheel-done">Продовжити</button>';
          btn.remove();
          $('wheel-done').onclick = function () {
            $('ov').innerHTML = '';
            render();
          };
        }
      }, 4100);
    };
  };

  var fcKeyHandler = null;

  function buildFlashDeck(category) {
    var isPro = !!(typeof P !== 'undefined' && P && P.pro);
    var freeRatio = typeof FREE_FLASH_RATIO === 'number' ? FREE_FLASH_RATIO : 0.4;
    function capFree(arr) {
      return isPro ? arr : arr.slice(0, Math.max(1, Math.round(arr.length * freeRatio)));
    }

    var signsDeck = capFree(SG).map(function (s, idx) {
      return {
        id: 'sg-' + s[0],
        kicker: 'ДОРОЖНІЙ ЗНАК',
        front: 'Що означає цей дорожній знак?',
        svg: sign(s[0]),
        back: s[1],
        explain: 'Запам’ятай форму, колір та дію цього знака на маршруті.',
        cat: 'signs',
        order: idx,
      };
    });

    var rulesSource = capFree(TF.concat(TD, EM));
    var rulesDeck = rulesSource.map(function (q, idx) {
      return {
        id: 'ru-' + idx,
        kicker: 'ПИТАННЯ ПДР',
        front: q[0],
        svg: '',
        back: q[1],
        explain: q[5] || '',
        cat: 'rules',
        order: idx,
      };
    });

    var lessonsDeck = capFree(LS).map(function (l, idx) {
      return {
        id: 'ls-' + idx,
        kicker: 'КОНСПЕКТ УРОКУ',
        front: l[0],
        svg: '',
        back: l[1],
        explain: 'Коротке правило з онлайн-уроку для швидкого закріплення.',
        cat: 'lessons',
        order: idx,
      };
    });

    if (category === 'signs') return sh(signsDeck, Math.random);
    if (category === 'rules') return sh(rulesDeck, Math.random).slice(0, isPro ? 20 : 12);
    if (category === 'lessons') return sh(lessonsDeck, Math.random);

    var mixed = sh(signsDeck, Math.random)
      .slice(0, isPro ? 8 : 4)
      .concat(
        sh(rulesDeck, Math.random).slice(0, isPro ? 8 : 4),
        sh(lessonsDeck, Math.random).slice(0, isPro ? 4 : 2)
      );
    return sh(mixed, Math.random);
  }

  window.startFlashcards = function startFlashcards(initialCat, customDeck) {
    setQ(1);
    if (fcKeyHandler) {
      window.removeEventListener('keydown', fcKeyHandler);
      fcKeyHandler = null;
    }

    var isPro = !!(typeof P !== 'undefined' && P && P.pro);
    var cat = initialCat || 'all';
    var deck = customDeck ? customDeck.slice() : buildFlashDeck(cat);
    var i = 0;
    var flipped = false;
    var known = 0;
    var again = 0;
    var animating = false;
    var missed = [];
    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('pdr-flashcards') || '{}');
    } catch (e) {}

    var tabs = [
      ['all', 'Усе разом'],
      ['signs', 'Дорожні знаки'],
      ['rules', 'Питання ПДР'],
      ['lessons', 'Конспекти'],
    ];

    function cleanupKeys() {
      if (fcKeyHandler) {
        window.removeEventListener('keydown', fcKeyHandler);
        fcKeyHandler = null;
      }
    }

    function commitSwipe(dir) {
      if (animating || i >= deck.length) return;
      var card = $('swipe-card');
      var stampYes = $('stamp-yes');
      var stampNo = $('stamp-no');
      if (!card) return;
      animating = true;
      card.classList.remove('dragging');
      card.style.transform = '';
      if (dir === 'right') {
        if (stampYes) stampYes.style.opacity = '1';
        if (stampNo) stampNo.style.opacity = '0';
        card.classList.add('fly-right');
        known++;
        saved[deck[i].id] = (saved[deck[i].id] || 0) + 1;
      } else {
        if (stampNo) stampNo.style.opacity = '1';
        if (stampYes) stampYes.style.opacity = '0';
        card.classList.add('fly-left');
        again++;
        if (missed.indexOf(deck[i]) < 0) missed.push(deck[i]);
        deck.push(deck[i]);
      }
      setTimeout(function () {
        animating = false;
        next();
      }, 240);
    }

    function toggleFlip() {
      if (animating) return;
      var card = $('swipe-card');
      if (!card) return;
      flipped = !flipped;
      card.classList.toggle('is-flipped', flipped);
    }

    function draw() {
      var c = deck[i];
      var pct = Math.min(100, Math.round(((i + 1) / Math.max(deck.length, 1)) * 100));
      app.innerHTML =
        '<div class="quiz-wrap">' +
          '<div class="top">' +
            '<button type="button" class="x" id="fc-back">← До навчання</button>' +
            '<span class="num">Картка ' + (i + 1) + ' / ' + deck.length + ' · Знаю: ' + known + (again ? ' · Повтор: ' + again : '') + '</span>' +
          '</div>' +
          '<div class="swipe-deck-tabs">' +
            tabs.map(function (t) {
              return '<button type="button" class="chip' + (cat === t[0] ? ' on' : '') + '" data-fc-cat="' + t[0] + '">' + esc(t[1]) + '</button>';
            }).join('') +
          '</div>' +
          (!isPro
            ? '<div class="pro-banner-inline">' +
                '<span>Безкоштовний режим: відкрито <b class="num">40%</b> бази флешкарток</span>' +
                '<button type="button" class="btn sm" id="fc-go-pro">Відкрити всі 100% у PRO →</button>' +
              '</div>'
            : '') +
          '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="swipe-stage">' +
            (i + 1 < deck.length ? '<div class="swipe-card-under" aria-hidden="true"></div>' : '') +
            '<div class="swipe-card' + (flipped ? ' is-flipped' : '') + '" id="swipe-card" role="button" tabindex="0" aria-label="Флешкартка: натисни щоб перевернути або свайпни ліворуч чи праворуч">' +
              '<div class="swipe-stamp yes" id="stamp-yes">✓ ЗНАЮ</div>' +
              '<div class="swipe-stamp no" id="stamp-no">✕ ПОВТОРИТИ</div>' +
              '<div class="flash-3d">' +
                '<div class="flash-face flash-front">' +
                  '<span class="kicker">' + esc(c.kicker) + '</span>' +
                  (c.svg ? '<div class="sign">' + c.svg + '</div>' : '') +
                  '<b>' + esc(c.front) + '</b>' +
                  '<small style="color:var(--muted)">Натисни, щоб побачити відповідь · свайп вліво/вправо</small>' +
                '</div>' +
                '<div class="flash-face flash-back">' +
                  '<span class="kicker">ВІДПОВІДЬ</span>' +
                  '<b>' + esc(c.back) + '</b>' +
                  (c.explain ? '<p class="flash-explain">' + esc(c.explain) + '</p>' : '') +
                  '<small style="color:var(--muted)">Свайп праворуч — знаю · ліворуч — повторити</small>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="flash-actions">' +
            '<button type="button" class="btn g no-btn" id="fc-again">← Не знаю</button>' +
            '<button type="button" class="btn g" id="fc-flip">Перевернути</button>' +
            '<button type="button" class="btn" id="fc-known">Знаю →</button>' +
          '</div>' +
          '<p class="lg">Свайп вліво повертає картку в кінець набору; свайп вправо зараховує як вивчену.</p>' +
        '</div>';

      $('fc-back').onclick = function () {
        cleanupKeys();
        go('learn');
      };

      if ($('fc-go-pro')) {
        $('fc-go-pro').onclick = function () {
          cleanupKeys();
          go('pro');
        };
      }

      var catBtns = app.querySelectorAll('[data-fc-cat]');
      for (var k = 0; k < catBtns.length; k++) {
        catBtns[k].onclick = function () {
          startFlashcards(this.dataset.fcCat);
        };
      }

      $('fc-again').onclick = function () { commitSwipe('left'); };
      $('fc-flip').onclick = toggleFlip;
      $('fc-known').onclick = function () { commitSwipe('right'); };

      var card = $('swipe-card');
      var stampYes = $('stamp-yes');
      var stampNo = $('stamp-no');
      var startX = 0;
      var startY = 0;
      var dx = 0;
      var dy = 0;
      var dragging = false;

      card.addEventListener('pointerdown', function (e) {
        if (animating || (e.button && e.button !== 0)) return;
        startX = e.clientX;
        startY = e.clientY;
        dx = 0;
        dy = 0;
        dragging = true;
        card.classList.add('dragging');
        try {
          card.setPointerCapture(e.pointerId);
        } catch (err) {}
      });

      card.addEventListener('pointermove', function (e) {
        if (!dragging || animating) return;
        dx = e.clientX - startX;
        dy = e.clientY - startY;
        if (Math.abs(dx) > 6) {
          card.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + (dy * 0.22).toFixed(1) + 'px, 0) rotate(' + (dx * 0.052).toFixed(2) + 'deg)';
          if (stampYes) stampYes.style.opacity = dx > 0 ? Math.min(1, dx / 90).toFixed(2) : '0';
          if (stampNo) stampNo.style.opacity = dx < 0 ? Math.min(1, -dx / 90).toFixed(2) : '0';
        }
      });

      function onPointerEnd(e) {
        if (!dragging) return;
        dragging = false;
        card.classList.remove('dragging');
        try {
          if (card.hasPointerCapture && card.hasPointerCapture(e.pointerId)) {
            card.releasePointerCapture(e.pointerId);
          }
        } catch (err) {}
        if (e.type !== 'pointercancel' && Math.hypot(dx, dy) < 8) {
          card.style.transform = '';
          if (stampYes) stampYes.style.opacity = '0';
          if (stampNo) stampNo.style.opacity = '0';
          toggleFlip();
          return;
        }
        if (e.type !== 'pointercancel' && dx >= 85) {
          commitSwipe('right');
          return;
        }
        if (e.type !== 'pointercancel' && dx <= -85) {
          commitSwipe('left');
          return;
        }
        card.style.transform = '';
        if (stampYes) stampYes.style.opacity = '0';
        if (stampNo) stampNo.style.opacity = '0';
      }

      card.addEventListener('pointerup', onPointerEnd);
      card.addEventListener('pointercancel', onPointerEnd);
    }

    function next() {
      i++;
      flipped = false;
      try {
        localStorage.setItem('pdr-flashcards', JSON.stringify(saved));
      } catch (e) {}
      if (i >= deck.length) {
        cleanupKeys();
        app.innerHTML =
          '<div class="quiz-wrap">' +
            '<div class="card res">' +
              '<div class="big">' + known + '</div>' +
              '<h2 style="margin-top:8px">Серію завершено</h2>' +
              '<p>Засвоєно карток: <b class="num">' + known + '</b>' + (again ? ' · Повторних свайпів: <b class="num">' + again + '</b>' : '') + '.</p>' +
              '<div class="hero-actions" style="justify-content:center">' +
                (!isPro ? '<button type="button" class="btn" id="fc-pro-end">Відкрити 100% у PRO →</button>' : '') +
                (missed.length ? '<button type="button" class="btn' + (!isPro ? ' g' : '') + '" id="fc-retry-missed">Повторити складні (' + missed.length + ')</button>' : '') +
                '<button type="button" class="btn' + (missed.length || !isPro ? ' g' : '') + '" id="fc-restart">Нова серія</button>' +
                '<button type="button" class="btn g" id="fc-home">До навчання</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        if ($('fc-pro-end')) {
          $('fc-pro-end').onclick = function () {
            go('pro');
          };
        }
        if ($('fc-retry-missed')) {
          $('fc-retry-missed').onclick = function () {
            startFlashcards(cat, sh(missed, Math.random));
          };
        }
        if ($('fc-restart')) {
          $('fc-restart').onclick = function () {
            startFlashcards(cat);
          };
        }
        if ($('fc-home')) {
          $('fc-home').onclick = function () {
            go('learn');
          };
        }
        return;
      }
      draw();
    }

    fcKeyHandler = function (e) {
      if (!$('swipe-card')) {
        cleanupKeys();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        commitSwipe('right');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commitSwipe('left');
      } else if ((e.key === ' ' || e.key === 'Enter') && document.activeElement && document.activeElement.tagName !== 'BUTTON') {
        e.preventDefault();
        toggleFlip();
      }
    };
    window.addEventListener('keydown', fcKeyHandler);

    draw();
  };

  window.renderPlanTab = function renderPlanTab(container) {
    var p = P.plan || (P.plan = { minutes: 40, days: [0, 1, 2, 3, 4], exam: '' });
    var ds = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
    var pct = Math.round((Object.keys(P.done || {}).length / ST.length) * 100);
    container.innerHTML =
      '<div class="bento-grid">' +
        '<div class="bento-card span-8">' +
          '<div class="kicker">ОСОБИСТИЙ РОЗКЛАД</div>' +
          '<h2>Мій план навчання</h2>' +
          '<p>Невеликі регулярні заняття допоможуть спокійно підготуватися до теорії.</p>' +
          '<div class="card-head" style="margin-top:16px">' +
            '<span>Час на день</span>' +
            '<b class="num" id="mins">' + p.minutes + ' хв</b>' +
          '</div>' +
          '<input id="minutes" type="range" min="20" max="90" step="10" value="' + p.minutes + '">' +
          '<div class="meta-line" style="justify-content:space-between"><span>20 хв</span><span>90 хв</span></div>' +
          '<div style="margin-top:18px;font-weight:600;font-size:0.9rem">Дні для навчання</div>' +
          '<div class="plan-days">' +
            ds
              .map(function (d, idx) {
                return (
                  '<button type="button" data-day="' +
                  idx +
                  '" class="' +
                  ((p.days || []).indexOf(idx) >= 0 ? 'on' : '') +
                  '">' +
                  d +
                  '</button>'
                );
              })
              .join('') +
          '</div>' +
          '<label class="setting-label">Дата іспиту або особиста ціль' +
            '<input id="exam-date" type="date" value="' + esc(p.exam || '') + '">' +
          '</label>' +
          '<button class="btn" id="plan-save">Зберегти план</button>' +
        '</div>' +
        '<div class="bento-card span-4">' +
          '<div class="kicker">ГОТОВНІСТЬ</div>' +
          '<h2>Пройдені етапи</h2>' +
          '<div class="big" style="margin:14px 0 8px">' + pct + '%</div>' +
          '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
          '<p class="num">' + Object.keys(P.done || {}).length + ' з ' + ST.length + ' етапів пройдено</p>' +
        '</div>' +
      '</div>';

    $('minutes').oninput = function () {
      $('mins').textContent = this.value + ' хв';
    };
    container.onclick = function (e) {
      var d = e.target.closest('[data-day]');
      if (d) {
        var k = +d.dataset.day;
        var idx = p.days.indexOf(k);
        if (idx < 0) p.days.push(k);
        else p.days.splice(idx, 1);
        renderPlanTab(container);
        return;
      }
      if (e.target.id === 'plan-save') {
        p.minutes = +$('minutes').value;
        p.exam = $('exam-date').value;
        save();
        toast('План збережено');
      }
    };
  };
})();
