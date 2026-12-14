/* ============================================================
   Yamaç — İçerik render
   data/content.json dosyasından site içeriğini doldurur
   ============================================================ */

(function () {
  'use strict';

  function getByPath(obj, path) {
    return path.split('.').reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  function padNum(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function initials(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (part) {
        return part.charAt(0).toUpperCase();
      })
      .join('');
  }

  function setText(el, value, html) {
    if (value === undefined || value === null) return;
    if (html) {
      el.innerHTML = value;
    } else {
      el.textContent = value;
    }
  }

  function renderFields(data) {
    document.querySelectorAll('[data-field]').forEach(function (el) {
      var path = el.getAttribute('data-field');
      var value = getByPath(data, path);
      var useHtml = el.getAttribute('data-html') === 'true';

      if (el.tagName === 'IMG') {
        if (value) {
          el.src = value;
          el.style.display = '';
          var placeholder = el.parentElement && el.parentElement.querySelector('.hero-img-placeholder');
          if (placeholder) placeholder.style.display = 'none';
        }
        return;
      }

      setText(el, value, useHtml);
    });
  }

  function renderHeroImages(data) {
    ['kids', 'counsel'].forEach(function (section) {
      var images = getByPath(data, section + '.hero.images');
      var legacy = getByPath(data, section + '.hero.image');
      var alt = getByPath(data, section + '.hero.imageAlt') || '';
      var container = document.querySelector('[data-hero-img="' + section + '"]');
      if (!container) return;

      if ((!images || !images.length) && legacy) {
        images = [legacy];
      }
      images = images || [];

      if (!images.length) {
        container.innerHTML =
          '<div class="placeholder hero-img hero-img-placeholder"><span>görsel · ' +
          (alt || section).toLowerCase() +
          '</span></div>';
        return;
      }

      var slides = images.map(function (src, i) {
        return (
          '<div class="hero-slide' + (i === 0 ? ' is-active' : '') + '">' +
            '<img class="hero-img" src="' + src + '" alt="' + alt + (images.length > 1 ? ' ' + (i + 1) : '') + '">' +
          '</div>'
        );
      }).join('');

      var dots = images.length > 1
        ? '<div class="hero-slider-dots" role="tablist">' +
          images.map(function (_, i) {
            return '<button type="button" class="hero-dot' + (i === 0 ? ' is-active' : '') +
              '" data-slide="' + i + '" aria-label="Slayt ' + (i + 1) + '"></button>';
          }).join('') +
          '</div>'
        : '';

      var nav = images.length > 1
        ? '<button type="button" class="hero-slider-btn hero-slider-prev" aria-label="Önceki">‹</button>' +
          '<button type="button" class="hero-slider-btn hero-slider-next" aria-label="Sonraki">›</button>'
        : '';

      container.innerHTML =
        '<div class="hero-slider" data-hero-slider="' + section + '">' +
          '<div class="hero-slider-viewport">' + slides + '</div>' +
          nav +
          dots +
        '</div>';
    });
  }

  function renderStats(data) {
    document.querySelectorAll('[data-render-stats]').forEach(function (container) {
      var path = container.getAttribute('data-render-stats');
      var stats = getByPath(data, path) || [];
      container.innerHTML = stats.map(function (stat) {
        return '<div><strong>' + stat.value + '</strong><span>' + stat.label + '</span></div>';
      }).join('');
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatArticleBody(text) {
    if (!text || !String(text).trim()) {
      return '<p>Bu yazının ayrıntısı yakında eklenecek.</p>';
    }
    return String(text)
      .split(/\n\s*\n/)
      .map(function (block) {
        return '<p>' + escapeHtml(block.trim()).replace(/\n/g, '<br>') + '</p>';
      })
      .join('');
  }

  function renderProgramCards(container, items, section) {
    container.innerHTML = (items || []).map(function (item, i) {
      var slug = item.slug || String(i);
      return (
        '<article class="program-card">' +
          '<span class="num">' + padNum(i + 1) + '</span>' +
          '<h3><a class="program-card-link" href="#article" data-article-section="' + section +
            '" data-article-slug="' + escapeHtml(slug) + '">' + item.title + '</a></h3>' +
          '<p>' + item.text + '</p>' +
        '</article>'
      );
    }).join('');
  }

  function renderTeamCards(container, items) {
    container.innerHTML = (items || []).map(function (item) {
      var avatarContent = item.avatar
        ? '<img src="' + item.avatar + '" alt="' + item.name + '">'
        : initials(item.name);
      var avatarClass = item.avatar ? 'avatar avatar-img' : 'avatar';
      return (
        '<article class="team-card">' +
          '<span class="' + avatarClass + '">' + avatarContent + '</span>' +
          '<h3>' + item.name + '</h3>' +
          '<div class="role">' + item.role + '</div>' +
          '<div class="tag">' + item.tag + '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderReviewCards(container, items) {
    container.innerHTML = (items || []).map(function (item) {
      return (
        '<blockquote class="review-card">' +
          '<p>\u201c' + item.quote + '\u201d</p>' +
          '<cite>' + item.cite + '</cite>' +
        '</blockquote>'
      );
    }).join('');
  }

  function renderLists(data) {
    document.querySelectorAll('[data-render]').forEach(function (container) {
      var path = container.getAttribute('data-render');
      var items = getByPath(data, path);
      var type = container.getAttribute('data-render-type');
      var section = path.split('.')[0];

      if (type === 'program') renderProgramCards(container, items, section);
      else if (type === 'team') renderTeamCards(container, items);
      else if (type === 'reviews') renderReviewCards(container, items);
    });
  }

  function renderContact(data) {
    ['kids', 'counsel'].forEach(function (section) {
      var base = section + '.contact';
      var address = getByPath(data, base + '.address');
      var phone = getByPath(data, base + '.phone');
      var email = getByPath(data, base + '.email');
      var list = document.querySelector('[data-contact-list="' + section + '"]');
      if (!list) return;
      list.innerHTML =
        '<li>\ud83d\udccd ' + address + '</li>' +
        '<li>\ud83d\udcde ' + phone + '</li>' +
        '<li>\u2709\ufe0f ' + email + '</li>';
    });
  }

  function renderHome(data) {
    var home = data.home || {};
    if (home.badge) {
      var brand = document.querySelector('[data-field="home.badge.brand"]');
      var sub = document.querySelector('[data-field="home.badge.sub"]');
      if (brand) brand.textContent = home.badge.brand;
      if (sub) {
        var text = home.badge.sub || '';
        sub.textContent = String(text).toLocaleUpperCase('tr-TR');
      }
    }
  }

  window.YamacRender = {
    formatArticleBody: formatArticleBody,
    init: function () {
      return fetch('data/content.json')
        .then(function (res) {
          if (!res.ok) throw new Error('İçerik yüklenemedi');
          return res.json();
        })
        .then(function (data) {
          window.YamacContent = data;
          renderHome(data);
          renderFields(data);
          renderHeroImages(data);
          renderStats(data);
          renderLists(data);
          renderContact(data);
          return data;
        });
    }
  };
})();
