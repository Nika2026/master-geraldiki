(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- Тема ---------- */
  var themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove('is-open');
    burger.classList.remove('is-active');
    burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-active', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- Тень хедера ---------- */
  var header = document.getElementById('header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Reveal ---------- */
 
  /* ---------- Reveal ---------- */
  (function () {
    var reveals = document.querySelectorAll('.reveal');

    function showAll() {
      reveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }

    // При отключённой анимации показываем элементы сразу.
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      showAll();
      return;
    }

    // Если браузер не поддерживает IntersectionObserver,
    // не оставляем элементы невидимыми.
    if (!('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    try {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.05,
        rootMargin: '0px 0px -30px 0px'
      });

      reveals.forEach(function (el) {
        observer.observe(el);
      });

    } catch (error) {
      showAll();
    }
  })();

  /* ---------- Карусели портфолио ---------- */
  document.querySelectorAll('.carousel-block').forEach(function (block) {
    var track = block.querySelector('[data-track]');
    var prev = block.querySelector('[data-prev]');
    var next = block.querySelector('[data-next]');
    if (!track) return;
    var step = function () {
      var card = track.querySelector('.work');
      return card ? card.offsetWidth + 18 : 300;
    };
    if (prev) prev.addEventListener('click', function () {
      track.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    if (next) next.addEventListener('click', function () {
      track.scrollBy({ left: step(), behavior: 'smooth' });
    });
  });

  /* ---------- Плеер: музыка ---------- */
  (function () {
    var audio = document.getElementById('bgMusic');
    var btn = document.getElementById('soundToggle');
    if (!audio || !btn) return;

    var isPlaying = false;

    function setPlaying(state) {
      isPlaying = state;
      btn.classList.toggle('is-playing', state);
      btn.setAttribute('aria-label', state ? 'Выключить музыку' : 'Включить музыку');
    }

    function toggleAudio() {
      if (isPlaying) {
        audio.pause();
        setPlaying(false);
      } else {
        audio.volume = 0.15;
        audio.play().then(function () {
          setPlaying(true);
        }).catch(function () {
          setPlaying(false);
        });
      }
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleAudio();
    });

    document.addEventListener('click', function () {
      if (!isPlaying) toggleAudio();
    }, { once: true });

    document.addEventListener('touchstart', function () {
      if (!isPlaying) toggleAudio();
    }, { once: true });
  })();

  
/* ---------- Форма заявки: CRM через Amvera Gateway ---------- */

var CRM_GATEWAY_URL =
  'https://crm-site-gateway-nika2026.msk1.amvera.tech/api/site-lead';

var form = document.getElementById('tg-form');
var statusEl = document.getElementById('formStatus');

if (form) {
  var nameInput = form.elements['name'];
  var channelInput = form.elements['channel'];
  var contactInput = form.elements['contact'];
  var messageInput = form.elements['message'];
  var pdInput = form.elements['consent_pd'];
  var submitButton = form.querySelector('button[type="submit"]');

  function clearInvalid(el) {
    if (!el) return;

    var wrap = el.closest('.field') || el.closest('.checkbox');

    if (wrap) {
      wrap.classList.remove('is-invalid');
    }
  }

  [nameInput, contactInput, messageInput].forEach(function (input) {
    if (input) {
      input.addEventListener('input', function () {
        clearInvalid(input);
      });
    }
  });

  if (pdInput) {
    pdInput.addEventListener('change', function () {
      clearInvalid(pdInput);
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var ok = true;

    if (!nameInput.value.trim()) {
      nameInput.closest('.field').classList.add('is-invalid');
      ok = false;
    }

    if (!contactInput.value.trim()) {
      contactInput.closest('.field').classList.add('is-invalid');
      ok = false;
    }

    if (!messageInput.value.trim()) {
      messageInput.closest('.field').classList.add('is-invalid');
      ok = false;
    }

    if (!pdInput.checked) {
      pdInput.closest('.checkbox').classList.add('is-invalid');
      ok = false;
    }

    if (!ok) {
      if (statusEl) {
        statusEl.className = 'form__status is-error';
        statusEl.textContent =
          'Заполни обязательные поля и подтверди согласие на обработку персональных данных.';
      }
      return;
    }

    var params = new URLSearchParams(location.search);

    var payload = {
      name: nameInput.value.trim(),
      contact_type: channelInput ? channelInput.value : 'other',
      contact: contactInput.value.trim(),
      message: messageInput.value.trim(),
      source: 'heraldrymaster.ru',
      interest: 'Заявка с сайта',
      privacy_consent: pdInput.checked,
      privacy_policy_language: 'ru',
      page_url: location.href,
      referrer: document.referrer || '',
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      campaign: params.get('utm_campaign') || '',
      creative: params.get('utm_content') || ''
    };

    if (statusEl) {
      statusEl.className = 'form__status';
      statusEl.textContent = 'Отправляю заявку…';
    }

    if (submitButton) {
      submitButton.disabled = true;
    }

    fetch(CRM_GATEWAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.text().then(function (text) {
          var data;

          try {
            data = JSON.parse(text);
          } catch (error) {
            throw new Error('Сервер вернул некорректный ответ.');
          }

          if (!response.ok) {
            throw new Error(
              data.message || data.error || 'Ошибка отправки заявки.'
            );
          }

          var success =
            data.success === true ||
            data.status === 'success' ||
            data.status === 'ok' ||
            (data.result && data.result.status === 'success');

          if (!success) {
            throw new Error(
              data.message || data.error || 'CRM не подтвердила приём заявки.'
            );
          }

          return data;
        });
      })
      .then(function () {
        if (typeof ym === 'function') {
          ym(116070326, 'reachGoal', 'lead_submit');
        }

        if (statusEl) {
          statusEl.className = 'form__status is-success';
          statusEl.textContent = 'Благодарю! Заявка передана Мастеру.';
        }

        form.reset();

        setTimeout(function () {
          window.location.href = 'thanks.html';
        }, 800);
      })
      .catch(function (error) {
        console.error('Ошибка отправки заявки:', error);

        if (statusEl) {
          statusEl.className = 'form__status is-error';
          statusEl.textContent =
            'Не удалось отправить заявку. Попробуй позже или напиши в Telegram @alexeyevavv.';
        }

        if (submitButton) {
          submitButton.disabled = false;
        }
      });
  });
}

})();
