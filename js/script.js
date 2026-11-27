/* ==========================================================================
   Bry Software — interactions
   Mobile menu, active navigation, project carousel, Netlify form.
   No dependencies.
   ========================================================================== */

(function () {
  'use strict';

  var i18n = window.BryI18n;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function prefersReduced() {
    return reduceQuery.matches;
  }

  function tr(key, vars, fallback) {
    return i18n ? i18n.t(key, vars, fallback) : fallback;
  }

  /* ------------------------------------------------------------------------
     Header: scrolled state + active section
     ------------------------------------------------------------------------ */

  var header = document.querySelector('.site-header');
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );
  var navSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  function updateNavState() {
    var activeId = '';

    navSections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= 150) {
        activeId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      var isActive = activeId !== '' && link.getAttribute('href') === '#' + activeId;
      link.classList.toggle('is-active', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  var scrollQueued = false;

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;

    window.requestAnimationFrame(function () {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      updateNavState();
      scrollQueued = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     Mobile menu (accessible disclosure)
     ------------------------------------------------------------------------ */

  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');

  if (toggle && menu) {
    var menuOpen = false;

    var setMenuLabel = function (open) {
      var key = open ? 'a11y.menuClose' : 'a11y.menuOpen';
      var fallback = open ? 'Cerrar menú' : 'Abrir menú';
      toggle.setAttribute('aria-label', tr(key, null, fallback));
      toggle.setAttribute('data-i18n-aria-label', key);
    };

    var setMenu = function (open, returnFocus) {
      menuOpen = open;
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      setMenuLabel(open);

      if (!open && returnFocus) toggle.focus();
    };

    toggle.addEventListener('click', function () {
      setMenu(!menuOpen);
    });

    menu.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (!link) return;

      var href = link.getAttribute('href');
      setMenu(false);

      if (href && href.charAt(0) === '#') {
        var target = document.querySelector(href);
        var heading = target ? target.querySelector('h1, h2') : null;

        if (heading) {
          heading.setAttribute('tabindex', '-1');
          window.setTimeout(function () {
            heading.focus({ preventScroll: true });
          }, 220);
        }
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuOpen) {
        setMenu(false, true);
      }
    });

    document.addEventListener('click', function (event) {
      if (!menuOpen) return;
      if (menu.contains(event.target) || toggle.contains(event.target)) return;
      setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && menuOpen) setMenu(false);
    });

    document.addEventListener('bry:languagechange', function () {
      if (menuOpen) setMenuLabel(true);
    });
  }

  /* ------------------------------------------------------------------------
     Project carousel
     ------------------------------------------------------------------------ */

  var FALLBACK_STATUS = {
    'a11y.status': 'Proyecto {current} de {total}',
    'a11y.goTo': 'Ir a: {title}',
    'contact.form.sending': 'Enviando…',
    'contact.form.success': '¡Listo! Recibimos tu mensaje. Te escribimos en menos de 24 horas hábiles.',
    'contact.form.error': 'No pudimos enviar el formulario. Escribinos directo a hola@brysoftware.com.',
    'contact.form.submit': 'Enviar mensaje'
  };

  function setupCarousel(root) {
    var viewport = root.querySelector('[data-carousel-viewport]');
    var track = root.querySelector('[data-carousel-track]');
    var slides = track ? Array.prototype.slice.call(track.children) : [];

    if (!viewport || !track || slides.length === 0) return;

    var prevBtn = root.querySelector('[data-carousel-prev]');
    var nextBtn = root.querySelector('[data-carousel-next]');
    var dotsWrap = root.querySelector('[data-carousel-dots]');
    var statusEl = root.querySelector('[data-carousel-status]');
    var dots = [];
    var index = 0;
    var lastStatus = '';

    var slideTitle = function (i) {
      return tr('projects.items.' + i + '.title', null, '') || String(i + 1);
    };

    var statusText = function () {
      return tr(
        'a11y.status',
        { current: index + 1, total: slides.length },
        'Proyecto ' + (index + 1) + ' de ' + slides.length
      );
    };

    var paint = function (force) {
      dots.forEach(function (dot, i) {
        if (i === index) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });

      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= slides.length - 1;

      if (statusEl) {
        var text = statusText();
        if (force || text !== lastStatus) {
          statusEl.textContent = text;
          lastStatus = text;
        }
      }
    };

    var leftFor = function (i) {
      var trackLeft = track.getBoundingClientRect().left;
      var slideLeft = slides[i].getBoundingClientRect().left;
      return Math.max(0, slideLeft - trackLeft);
    };

    var goTo = function (i, instant) {
      var next = Math.max(0, Math.min(slides.length - 1, i));
      index = next;
      paint();

      var behavior = instant || prefersReduced() ? 'auto' : 'smooth';

      try {
        viewport.scrollTo({ left: leftFor(next), behavior: behavior });
      } catch (error) {
        viewport.scrollLeft = leftFor(next);
      }
    };

    var syncFromScroll = function () {
      var viewportLeft = viewport.getBoundingClientRect().left;
      var nearest = 0;
      var best = Infinity;

      slides.forEach(function (slide, i) {
        var distance = Math.abs(slide.getBoundingClientRect().left - viewportLeft);
        if (distance < best) {
          best = distance;
          nearest = i;
        }
      });

      if (nearest !== index) {
        index = nearest;
        paint();
      }
    };

    var updateLabels = function () {
      dots.forEach(function (dot, i) {
        var title = slideTitle(i);
        dot.setAttribute('aria-label', tr('a11y.goTo', { title: title }, 'Ir a: ' + title));
      });
      paint(true);
    };

    if (dotsWrap) {
      slides.forEach(function (slide, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.addEventListener('click', function () {
          goTo(i);
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(index + 1);
      });
    }

    var settleTimer = 0;

    viewport.addEventListener(
      'scroll',
      function () {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(syncFromScroll, 90);
      },
      { passive: true }
    );

    viewport.addEventListener('keydown', function (event) {
      var key = event.key;

      if (key === 'ArrowRight' || key === 'ArrowLeft') {
        event.preventDefault();
        goTo(index + (key === 'ArrowRight' ? 1 : -1));
      } else if (key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (key === 'End') {
        event.preventDefault();
        goTo(slides.length - 1);
      }
    });

    var resizeTimer = 0;

    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        goTo(index, true);
      }, 150);
    });

    document.addEventListener('bry:languagechange', updateLabels);

    if (i18n && i18n.ready) {
      i18n.ready.then(updateLabels);
    }

    updateLabels();
  }

  document.querySelectorAll('[data-carousel]').forEach(setupCarousel);

  /* ------------------------------------------------------------------------
     Contact form (Netlify Forms, progressive enhancement)
     ------------------------------------------------------------------------ */

  var form = document.getElementById('contact-form');

  if (form) {
    var statusEl = document.getElementById('form-status');
    var submitBtn = form.querySelector('[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.querySelector('[data-i18n]') : null;
    var sending = false;
    var statusKey = null;
    var statusClass = '';

    var setStatus = function (key, className) {
      statusKey = key;
      statusClass = className || '';

      if (!statusEl) return;

      statusEl.classList.remove('is-success', 'is-error');
      if (className) statusEl.classList.add(className);

      statusEl.textContent = key ? tr(key, null, FALLBACK_STATUS[key] || '') : '';
    };

    var setSending = function (value) {
      sending = value;

      if (submitBtn) submitBtn.disabled = value;
      form.setAttribute('aria-busy', value ? 'true' : 'false');

      if (submitLabel) {
        submitLabel.textContent = value
          ? tr('contact.form.sending', null, FALLBACK_STATUS['contact.form.sending'])
          : tr('contact.form.submit', null, FALLBACK_STATUS['contact.form.submit']);
      }
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (sending) return;

      setStatus('contact.form.sending', '');
      setSending(true);

      var body = new URLSearchParams(new FormData(form)).toString();

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          form.reset();
          setStatus('contact.form.success', 'is-success');
        })
        .catch(function () {
          setStatus('contact.form.error', 'is-error');
        })
        .finally(function () {
          setSending(false);
        });
    });

    document.addEventListener('bry:languagechange', function () {
      if (statusKey) setStatus(statusKey, statusClass);
      setSending(sending);
    });
  }

  /* ------------------------------------------------------------------------
     Menu, carousel and form are initialised above.
     ------------------------------------------------------------------------ */
})();
