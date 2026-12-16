/* ============================================================
   Yamaç — Etkileşim mantığı
   - Ana sayfa / Anaokulu / Danışmanlık ekran geçişleri
   - Güneş ışını hover animasyonu
   - Hero slayt
   - Program / hizmet yazı detayı
   - İletişim formu gönderimi
   ============================================================ */

(function () {
  'use strict';

  var screens = document.querySelectorAll('.screen');
  var articleBackScreen = 'kids';
  var homeScrollHint = null;

  /** Belirtilen ekranı göster, diğerlerini gizle, en üste kaydır. */
  function showScreen(name) {
    screens.forEach(function (s) {
      s.classList.toggle('is-active', s.id === name);
    });
    document.body.classList.toggle('is-home', name === 'home');
    var homeSun = document.querySelector('.home-sun');
    if (homeSun) {
      homeSun.hidden = name !== 'home';
      homeSun.setAttribute('aria-hidden', name === 'home' ? 'false' : 'true');
    }
    window.scrollTo(0, 0);
    updateHomeScrollHint();
    // Gizli ekrandayken ölçülemeyen bileşenler (yorum slaytı) yeniden hesaplansın
    window.dispatchEvent(new Event('resize'));
  }

  function updateHomeScrollHint() {
    if (!homeScrollHint) return;
    var home = document.getElementById('home');
    var onHome = home && home.classList.contains('is-active');
    var scrolled = window.scrollY > 40;
    homeScrollHint.classList.toggle('is-hidden', !onHome || scrolled);
  }

  function bindHomeScrollHint() {
    homeScrollHint = document.querySelector('.home-scroll-hint');
    if (!homeScrollHint) return;
    window.addEventListener('scroll', updateHomeScrollHint, { passive: true });
    updateHomeScrollHint();
  }

  function bindSunRayHover() {
    var home = document.getElementById('home');
    if (!home) return;

    function setSide(side) {
      home.classList.toggle('is-hover-kids', side === 'kids');
      home.classList.toggle('is-hover-counsel', side === 'counsel');
    }

    function clearSide() {
      home.classList.remove('is-hover-kids', 'is-hover-counsel');
    }

    home.addEventListener('mousemove', function (e) {
      var rect = home.getBoundingClientRect();
      var mid = rect.left + rect.width / 2;
      setSide(e.clientX < mid ? 'kids' : 'counsel');
    });

    home.addEventListener('mouseleave', clearSide);
  }

  function initHeroSlider(root) {
    var slides = root.querySelectorAll('.hero-slide');
    if (slides.length < 2) return;

    var dots = root.querySelectorAll('.hero-dot');
    var index = 0;
    var timer = null;
    var delay = 4500;

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (slide, n) {
        slide.classList.toggle('is-active', n === index);
      });
      dots.forEach(function (dot, n) {
        dot.classList.toggle('is-active', n === index);
      });
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    function start() {
      stop();
      timer = setInterval(next, delay);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    var nextBtn = root.querySelector('.hero-slider-next');
    var prevBtn = root.querySelector('.hero-slider-prev');
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); start(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); start(); });

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        goTo(parseInt(dot.getAttribute('data-slide'), 10));
        start();
      });
    });

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    start();
  }

  function bindHeroSliders() {
    document.querySelectorAll('[data-hero-slider]').forEach(initHeroSlider);
  }

  /** Veli yorumları slaytı: masaüstünde 2, mobilde 1 kart; nokta göstergeli. */
  function initReviewSlider(root) {
    var track = root.querySelector('.k-slider-track');
    var dotsWrap = root.querySelector('.k-slider-dots');
    if (!track || !dotsWrap) return;
    var cards = track.children;
    var index = 0;
    var timer = null;
    var pages = 1;

    function perView() {
      return window.matchMedia('(max-width: 860px)').matches ? 1 : 2;
    }

    function build() {
      pages = Math.max(1, cards.length - perView() + 1);
      index = Math.min(index, pages - 1);
      dotsWrap.innerHTML = '';
      dotsWrap.hidden = pages <= 1;
      for (var i = 0; i < pages; i++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'k-dot';
        dot.setAttribute('aria-label', 'Yorum ' + (i + 1));
        dot.addEventListener('click', (function (n) {
          return function () { goTo(n); start(); };
        })(i));
        dotsWrap.appendChild(dot);
      }
      goTo(index);
    }

    function goTo(i) {
      index = (i + pages) % pages;
      var step = cards.length ? cards[0].getBoundingClientRect().width : 0;
      var gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap) || 0;
      track.style.transform = 'translateX(' + (-index * (step + gap)) + 'px)';
      Array.prototype.forEach.call(dotsWrap.children, function (dot, n) {
        dot.classList.toggle('is-active', n === index);
      });
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (pages > 1) timer = setInterval(function () { goTo(index + 1); }, 6000);
    }

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    window.addEventListener('resize', build);
    build();
    start();
  }

  function bindReviewSliders() {
    document.querySelectorAll('[data-k-slider]').forEach(initReviewSlider);
  }

  function findArticle(section, slug) {
    var data = window.YamacContent;
    if (!data || !data[section] || !data[section].program) return null;
    var items = data[section].program.items || [];
    for (var i = 0; i < items.length; i++) {
      if ((items[i].slug || String(i)) === slug) return items[i];
    }
    return null;
  }

  function openArticle(section, slug) {
    var item = findArticle(section, slug);
    if (!item) return;

    articleBackScreen = section;
    var page = document.getElementById('article');
    if (!page) return;

    page.classList.toggle('kids', section === 'kids');
    page.classList.toggle('counsel', section === 'counsel');

    var label = page.querySelector('[data-article-section-label]');
    var kicker = page.querySelector('[data-article-kicker]');
    var title = page.querySelector('[data-article-title]');
    var lead = page.querySelector('[data-article-lead]');
    var cover = page.querySelector('[data-article-cover]');
    var body = page.querySelector('[data-article-body]');
    var program = window.YamacContent[section].program || {};

    if (label) label.textContent = section === 'kids' ? 'Anaokulu' : 'Danışmanlık';
    if (kicker) kicker.textContent = program.kicker || (section === 'kids' ? 'Program' : 'Hizmetler');
    if (title) title.textContent = item.title || '';
    if (lead) lead.textContent = item.text || '';

    if (cover) {
      if (item.cover) {
        cover.hidden = false;
        cover.innerHTML = '<img src="' + item.cover + '" alt="' + (item.title || '') + '">';
      } else {
        cover.hidden = true;
        cover.innerHTML = '';
      }
    }

    if (body) {
      var format = window.YamacRender && window.YamacRender.formatArticleBody;
      body.innerHTML = format ? format(item.body || item.text || '') : (item.body || item.text || '');
    }

    showScreen('article');
  }

  function bindArticles() {
    document.querySelectorAll('[data-article-section]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openArticle(link.getAttribute('data-article-section'), link.getAttribute('data-article-slug'));
      });
    });

    document.querySelectorAll('[data-article-back]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        showScreen(articleBackScreen || 'kids');
      });
    });
  }

  /** Mobil güneş SVG’sini inline et — Open Sans Bold sayfa fontundan yüklensin. */
  function inlineHomeSunSvg() {
    var sunImg = document.querySelector('img.home-sun-img');
    if (!sunImg || !sunImg.src) return;

    fetch(sunImg.getAttribute('src') || sunImg.src)
      .then(function (res) { return res.text(); })
      .then(function (markup) {
        var wrap = document.createElement('div');
        wrap.innerHTML = markup.trim();
        var svg = wrap.querySelector('svg');
        if (!svg) return;
        svg.classList.add('home-sun-img');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', sunImg.getAttribute('alt') || 'Yamaç — Büyümenin iki yolu');
        svg.removeAttribute('id');
        sunImg.replaceWith(svg);
      })
      .catch(function () { /* img fallback kalır */ });
  }

  function bindInteractions() {
    document.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        showScreen(el.getAttribute('data-go'));
      });
    });

    document.querySelectorAll('.contact-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var card = form.closest('[data-form-card]');
        if (card) card.classList.add('is-submitted');
      });
    });

    bindSunRayHover();
    bindHeroSliders();
    bindReviewSliders();
    bindArticles();
    bindHomeScrollHint();
    inlineHomeSunSvg();
  }

  if (window.YamacRender) {
    window.YamacRender.init().then(bindInteractions).catch(function () {
      bindInteractions();
    });
  } else {
    bindInteractions();
  }
})();
