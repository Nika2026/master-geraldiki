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
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Карусели в портфолио ---------- */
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
/* ---------- Форма: Web3Forms + Google Sheets CRM ---------- */
var WEB3FORMS_KEY = 'a8e48c35-dbb4-4144-a528-f3d7111f1f4c';
var CRM_WEBHOOK_URL = 'ВСТАВЬТЕ_URL_CRM_ВЕБХУКА';

var form = document.getElementById('tg-form');
var statusEl = document.getElementById('formStatus');

if (form) {
  var nameInput = form.elements['name'];
  var channelInput = form.elements['channel'];
  var contactInput = form.elements['contact'];
  var pdInput = form.elements['consent_pd'];
  var ofertaInput = form.elements['consent_oferta'];

  function clearInvalid(el) {
    var wrap = el.closest('.field') || el.closest('.checkbox');
    if (wrap) wrap.classList.remove('is-invalid');
  }

  [nameInput, contactInput].forEach(function (input) {
    if (input) input.addEventListener('input', function () { clearInvalid(input); });
  });
  [pdInput, ofertaInput].forEach(function (input) {
    if (input) input.addEventListener('change', function () { clearInvalid(input); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var ok = true;
    if (!nameInput.value.trim()) { nameInput.closest('.field').classList.add('is-invalid'); ok = false; }
    if (!contactInput.value.trim()) { contactInput.closest('.field').classList.add('is-invalid'); ok = false; }
    if (!pdInput.checked) { pdInput.closest('.checkbox').classList.add('is-invalid'); ok = false; }
    if (!ofertaInput.checked) { ofertaInput.closest('.checkbox').classList.add('is-invalid'); ok = false; }

    if (!ok) {
      if (statusEl) {
        statusEl.className = 'form__status is-error';
        statusEl.textContent = 'Заполните обязательные поля, подтвердите согласие на обработку данных и ознакомление с офертой.';
      }
      return;
    }

    var params = new URLSearchParams(location.search);
    var payload = {
      name: nameInput.value.trim(),
      channel: channelInput ? channelInput.value : 'other',
      contact: contactInput.value.trim(),
      message: (form.elements['message'].value || '').trim(),
      source: 'site',
      page_url: location.href,
      referrer: document.referrer || '',
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      consent_pd: true,
      consent_oferta: true
    };

    if (statusEl) {
      statusEl.className = 'form__status';
      statusEl.textContent = 'Отправляю…';
    }

    var w3 = new FormData();
    w3.append('access_key', WEB3FORMS_KEY);
    w3.append('from_name', 'Мастерская Геральдики');
    w3.append('subject', 'Новая заявка с сайта');
    w3.append('name', payload.name);
    w3.append('contact', payload.contact);
    w3.append('channel', payload.channel);
    w3.append('message', payload.message + (payload.message ? '\n\n' : '') + 'Источник: ' + payload.source + '\nСтраница: ' + payload.page_url);

    var sendWeb3 = fetch('https://api.web3forms.com/submit', { method: 'POST', body: w3 })
      .then(function (r) { return r.json(); })
      .catch(function () { return { success: false }; });

    var sendCRM = Promise.resolve({ success: true });
    if (CRM_WEBHOOK_URL && CRM_WEBHOOK_URL.indexOf('ВСТАВЬТЕ') !== 0) {
      sendCRM = fetch(CRM_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          action: 'site_lead',
          name: payload.name,
          channel: payload.channel,
          contact: payload.contact,
          message: payload.message,
          source: payload.source,
          page_url: payload.page_url,
          referrer: payload.referrer,
          utm_source: payload.utm_source,
          utm_medium: payload.utm_medium,
          utm_campaign: payload.utm_campaign
        }).toString()
      })
        .then(function (r) { return r.json(); })
        .catch(function () { return { success: false }; });
    }

    Promise.all([sendWeb3, sendCRM]).then(function (results) {
      var web3Ok = results[0] && results[0].success;
      if (web3Ok || (results[1] && results[1].success)) {
        if (typeof ym === 'function') ym(116070326, 'reachGoal', 'lead_submit');
        if (statusEl) {
          statusEl.className = 'form__status is-success';
          statusEl.textContent = 'Благодарю! Заявка передана Мастеру.';
        }
        form.reset();
        setTimeout(function () { window.location.href = 'thanks.html'; }, 800);
      } else {
        if (statusEl) {
          statusEl.className = 'form__status is-error';
          statusEl.textContent = 'Не удалось отправить заявку. Напишите в Telegram @alexeyevavv.';
        }
      }
    });
  });
}
/* ---------- Фоновая музыка: запуск по первому жесту ---------- */
var soundToggle = document.getElementById('soundToggle');
var bgMusic = document.getElementById('bgMusic');
var musicStarted = false;

function startMusic() {
  if (!bgMusic || musicStarted) return;
  bgMusic.volume = 0.35;
  bgMusic.play().then(function () {
    musicStarted = true;
    if (soundToggle) {
      soundToggle.classList.add('is-playing');
      soundToggle.setAttribute('aria-label', 'Выключить музыку');
    }
    document.removeEventListener('click', startMusic);
    document.removeEventListener('touchstart', startMusic);
    document.removeEventListener('keydown', startMusic);
  }).catch(function () {});
}

if (soundToggle && bgMusic) {
  soundToggle.addEventListener('click', function (e) {
    e.stopPropagation();
    if (bgMusic.paused) {
      bgMusic.play().then(function () {
        musicStarted = true;
        soundToggle.classList.add('is-playing');
        soundToggle.setAttribute('aria-label', 'Выключить музыку');
      }).catch(function () {});
    } else {
      bgMusic.pause();
      soundToggle.classList.remove('is-playing');
      soundToggle.setAttribute('aria-label', 'Включить музыку');
    }
  });

  /* Автозапуск по первому клику/касанию/клавише */
  document.addEventListener('click', startMusic, { once: true });
  document.addEventListener('touchstart', startMusic, { once: true });
  document.addEventListener('keydown', startMusic, { once: true });
}
