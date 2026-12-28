(function () {
  'use strict';

  var root = document.documentElement;
  document.documentElement.classList.add('js');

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

  /* ---------- Тень хедера при скролле ---------- */
  var header = document.getElementById('header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Плавное появление блоков ---------- */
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

  /* ---------- Форма заявки ---------- */
  var form = document.getElementById('leadForm');
  var status = document.getElementById('formStatus');

  if (form) {
    var nameInput = form.elements['name'];
    var contactInput = form.elements['contact'];
    var consentInput = form.elements['consent'];

    function markField(input, invalid) {
      var wrapper = input.closest('.field') || input.closest('.checkbox');
      if (wrapper) wrapper.classList.toggle('is-invalid', invalid);
    }

    [nameInput, contactInput].forEach(function (input) {
      input.addEventListener('input', function () {
        if (input.value.trim()) markField(input, false);
      });
    });

    consentInput.addEventListener('change', function () {
      if (consentInput.checked) markField(consentInput, false);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var valid = true;

      if (!nameInput.value.trim()) { markField(nameInput, true); valid = false; }
      if (!contactInput.value.trim()) { markField(contactInput, true); valid = false; }
      if (!consentInput.checked) { markField(consentInput, true); valid = false; }

      if (!valid) {
        status.className = 'form__status is-error';
        status.textContent = 'Пожалуйста, заполните обязательные поля и подтвердите согласие.';
        return;
      }

      /* ---------------------------------------------------------
         ЗДЕСЬ будет отправка заявки.
         Варианты:
         1) POST на бэкенд Amvera (Node/Python), который пересылает в Telegram-бот.
         2) Простой вариант: fetch к Telegram Bot API через свой прокси.
         Пока — демо-режим без сети.
         --------------------------------------------------------- */

      status.className = 'form__status is-success';
      status.textContent = 'Спасибо! Заявка отправлена. Я свяжусь с вами в течение рабочего дня.';
      form.reset();
    });
  }
})();
/* ===== Форма заявки: Web3Forms (ваш рабочий ключ) ===== */
var form = document.getElementById('tg-form');
var statusEl = document.getElementById('formStatus');

if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var nameInput = form.elements['name'];
    var contactInput = form.elements['contact'];

    if (!nameInput.value.trim() || !contactInput.value.trim()) {
      if (statusEl) {
        statusEl.className = 'form__status is-error';
        statusEl.textContent = 'Пожалуйста, укажите имя и способ связи.';
      }
      return;
    }

    var formData = new FormData(form);
    formData.append('access_key', 'a8e48c35-dbb4-4144-a528-f3d7111f1f4c');
    formData.append('from_name', 'Мастерская Геральдики');
    formData.append('subject', 'Новая заявка с сайта геральдики');

    if (statusEl) {
      statusEl.className = 'form__status';
      statusEl.textContent = 'Отправляю…';
    }

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData
    })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (result.success) {
          if (statusEl) {
            statusEl.className = 'form__status is-success';
            statusEl.textContent = 'Благодарю! Ваше послание доставлено Мастеру на почту.';
          }
          form.reset();
        } else {
          if (statusEl) {
            statusEl.className = 'form__status is-error';
            statusEl.textContent = 'Ошибка: ' + (result.message || 'не удалось отправить');
          }
        }
      })
      .catch(function () {
        if (statusEl) {
          statusEl.className = 'form__status is-error';
          statusEl.textContent = 'Сбой сети. Проверьте интернет и попробуйте ещё раз.';
        }
      });
  });
}
