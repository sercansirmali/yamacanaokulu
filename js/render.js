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

  /* ---- Anaokulu için inline SVG ikonlar (JSON'daki "icon" alanı ile eşleşir) ---- */
  function svg(inner) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }

  var ICONS = {
    brain: svg('<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 5 1V5a2 2 0 0 0-2-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-5 1V5a2 2 0 0 1 2-1z"/><path d="M9 9h1M14 9h1M9 14h1M14 14h1"/>'),
    heart: svg('<path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 7.500 4c1.800 0 3.500 1 4.500 2.700C13 5 14.700 4 16.500 4A4.500 4.500 0 0 1 21 8.500C21 11.500 19 15 12 20z"/>'),
    people: svg('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6"/><circle cx="17" cy="9" r="2.300"/><path d="M16 14.200c2.800-.5 5 1.600 5 4.800"/>'),
    sprout: svg('<path d="M12 21v-9"/><path d="M12 12C12 8 9 5.500 4.500 5.500 4.500 9.500 7.500 12 12 12z"/><path d="M12 14c0-3 2.300-5 6-5 0 3.300-2.400 5-6 5z"/>'),
    smile: svg('<circle cx="12" cy="12" r="9"/><path d="M8.500 14c1 1.500 2.200 2.200 3.500 2.200s2.500-.7 3.500-2.200"/><path d="M9 9.500h.01M15 9.500h.01"/>'),
    star: svg('<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800 6.800 19.600l1-5.800L3.500 9.700l5.900-.8z"/>'),
    home: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    check: svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    pin: svg('<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
    phone: svg('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>'),
    baby: svg('<circle cx="12" cy="11" r="7"/><path d="M9.500 10.500h.01M14.500 10.500h.01"/><path d="M9.500 13.500c.7.8 1.500 1.200 2.500 1.200s1.800-.4 2.500-1.200"/><path d="M12 4c1.500 0 2.500.8 2.500 2"/><path d="M7 19.500c1.500 1 3.200 1.500 5 1.500s3.500-.5 5-1.500"/>'),
    child: svg('<circle cx="12" cy="7" r="3.500"/><path d="M6 21v-5a6 6 0 0 1 12 0v5"/><path d="M9 21v-3M15 21v-3"/><path d="M5 12l2.500 1.500M19 12l-2.500 1.500"/>'),
    family: svg('<circle cx="7" cy="7" r="2.500"/><circle cx="17" cy="7" r="2.500"/><circle cx="12" cy="13" r="2"/><path d="M3 20v-3.500A3.500 3.500 0 0 1 6.500 13h1"/><path d="M21 20v-3.500a3.500 3.500 0 0 0-3.500-3.500h-1"/><path d="M8.500 21v-3a3.500 3.500 0 0 1 7 0v3"/>'),
    shield: svg('<path d="M12 3l7 3v5.500c0 4.500-3 8-7 9.500-4-1.500-7-5-7-9.500V6z"/><path d="M9 12l2.200 2.200L15.500 10"/>'),
    calendar: svg('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>'),
    starfill: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.800l2.800 5.800 6.300.9-4.600 4.400 1.100 6.300L12 17.200 6.400 20.200l1.100-6.300L2.900 9.500l6.300-.9z"/></svg>',
    quote: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4 18v-5.500C4 8.500 6 6 9.500 5l.7 1.700C8.400 7.400 7.600 8.800 7.500 10.500H10V18H4zm9 0v-5.500c0-4 2-6.500 5.500-7.500l.7 1.700c-1.800.7-2.600 2.100-2.700 3.800H19V18h-6z"/></svg>'
  };

  function icon(name) {
    return ICONS[name] || '';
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

    // Alt metni, bağlantı, placeholder ve select seçenekleri JSON'dan
    document.querySelectorAll('[data-alt-field]').forEach(function (el) {
      var v = getByPath(data, el.getAttribute('data-alt-field'));
      if (v) el.setAttribute('alt', v);
    });
    document.querySelectorAll('[data-href-field]').forEach(function (el) {
      var v = getByPath(data, el.getAttribute('data-href-field'));
      if (v) el.setAttribute('href', v);
    });
    document.querySelectorAll('[data-popup-field]').forEach(function (el) {
      var v = getByPath(data, el.getAttribute('data-popup-field'));
      if (v) el.setAttribute('data-popup', v);
    });
    document.querySelectorAll('[data-placeholder-field]').forEach(function (el) {
      var v = getByPath(data, el.getAttribute('data-placeholder-field'));
      if (v) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-options-field]').forEach(function (el) {
      var list = getByPath(data, el.getAttribute('data-options-field'));
      if (!list || !list.length) return;
      var ph = getByPath(data, el.getAttribute('data-options-placeholder-field') || '');
      el.innerHTML = (ph ? '<option value="" disabled selected>' + escapeHtml(ph) + '</option>' : '') +
        list.map(function (opt) {
          return '<option>' + escapeHtml(opt) + '</option>';
        }).join('');
    });
  }

  /** Menü / footer bağlantıları: { label, href } veya { label, go } */
  function renderLinks(data) {
    document.querySelectorAll('[data-render-links]').forEach(function (container) {
      var links = getByPath(data, container.getAttribute('data-render-links')) || [];
      container.innerHTML = links.map(function (link) {
        var target = link.go
          ? 'href="#" data-go="' + escapeHtml(link.go) + '"'
          : 'href="' + escapeHtml(link.href || '#') + '"';
        return '<a ' + target + '>' + link.label + '</a>';
      }).join('');
    });
  }

  /** Listesi boş olan bölümü ve menüdeki bağlantısını gizle. */
  function renderHideEmpty(data) {
    document.querySelectorAll('[data-hide-empty]').forEach(function (el) {
      var list = getByPath(data, el.getAttribute('data-hide-empty'));
      if (list && list.length) return;
      el.hidden = true;
      if (!el.id) return;
      document.querySelectorAll('[data-render-links] a[href="#' + el.id + '"]').forEach(function (a) {
        a.remove();
      });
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
        if (stat.icon) {
          return '<div class="k-stat"><span class="k-stat-ic">' + icon(stat.icon) + '</span>' +
            '<span class="k-stat-txt"><strong>' + stat.value + '</strong><span>' + stat.label + '</span></span></div>';
        }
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
      if (section === 'kids') {
        return (
          '<article class="k-card k-card--' + escapeHtml(item.color || 'orange') + '">' +
            '<span class="k-card-ic">' + icon(item.icon || 'star') + '</span>' +
            '<h3><a class="program-card-link" href="#article" data-article-section="' + section +
              '" data-article-slug="' + escapeHtml(slug) + '">' + item.title + '</a></h3>' +
            '<p>' + item.text + '</p>' +
          '</article>'
        );
      }
      if (section === 'counsel') {
        return (
          '<article class="c-service c-service--' + escapeHtml(item.color || 'blue') + '">' +
            '<span class="c-service-ic">' + icon(item.icon || 'heart') + '</span>' +
            '<div class="c-service-txt">' +
              '<h3><a class="program-card-link" href="#article" data-article-section="' + section +
                '" data-article-slug="' + escapeHtml(slug) + '">' + item.title + '</a></h3>' +
              '<p>' + item.text + '</p>' +
            '</div>' +
          '</article>'
        );
      }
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

  function renderTeamCards(container, items, section) {
    container.innerHTML = (items || []).map(function (item) {
      if (section === 'kids') {
        var kAvatar = item.avatar
          ? '<img src="' + item.avatar + '" alt="' + item.name + '">'
          : initials(item.name);
        var clickable = item.popup
          ? ' is-clickable" role="button" tabindex="0" data-popup="' + escapeHtml(item.popup) + '" aria-haspopup="dialog'
          : '';
        return (
          '<article class="k-member' + clickable + '">' +
            '<span class="k-avatar' + (item.avatar ? ' has-img' : '') + '">' + kAvatar + '</span>' +
            '<div class="k-member-txt">' +
              '<h3>' + item.name + '</h3>' +
              '<div class="k-role">' + item.role + '</div>' +
              '<div class="k-tag">' + item.tag + '</div>' +
              (item.popup ? '<span class="k-member-more">Yazısını oku \u2192</span>' : '') +
            '</div>' +
          '</article>'
        );
      }
      if (section === 'counsel') {
        var cAvatar = item.avatar
          ? '<img src="' + item.avatar + '" alt="' + item.name + '">'
          : initials(item.name);
        return (
          '<article class="c-member">' +
            '<span class="c-avatar' + (item.avatar ? ' has-img' : '') + '">' + cAvatar + '</span>' +
            '<div class="c-member-txt">' +
              '<h3>' + item.name + '</h3>' +
              '<div class="c-role">' + item.role + '</div>' +
              '<div class="c-tag">' + item.tag + '</div>' +
            '</div>' +
          '</article>'
        );
      }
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

  function renderReviewCards(container, items, section) {
    container.innerHTML = (items || []).map(function (item) {
      if (section === 'counsel') {
        var cWho = item.avatar
          ? '<img src="' + item.avatar + '" alt="' + (item.name || '') + '">'
          : initials(item.name || '');
        var stars = '';
        var rating = Math.max(0, Math.min(5, Math.round(item.rating || 0)));
        for (var s = 0; s < rating; s++) stars += '<span>' + icon('starfill') + '</span>';
        return (
          '<blockquote class="k-review c-review">' +
            '<span class="k-review-q c-review-q">' + icon('quote') + '</span>' +
            '<p>\u201c' + item.quote + '\u201d</p>' +
            '<footer>' +
              '<span class="c-avatar c-avatar-sm' + (item.avatar ? ' has-img' : '') + '">' + cWho + '</span>' +
              '<span class="k-review-who"><strong>' + (item.name || '') + '</strong><span>' + (item.role || '') + '</span></span>' +
              (stars ? '<span class="c-stars" aria-label="' + rating + ' yıldız">' + stars + '</span>' : '') +
            '</footer>' +
          '</blockquote>'
        );
      }
      if (!item.cite) {
        var who = item.avatar
          ? '<img src="' + item.avatar + '" alt="' + (item.name || '') + '">'
          : initials(item.name || '');
        return (
          '<blockquote class="k-review">' +
            '<span class="k-review-q">' + icon('quote') + '</span>' +
            '<p>\u201c' + item.quote + '\u201d</p>' +
            '<footer>' +
              '<span class="k-avatar k-avatar-sm' + (item.avatar ? ' has-img' : '') + '">' + who + '</span>' +
              '<span class="k-review-who"><strong>' + (item.name || '') + '</strong><span>' + (item.role || '') + '</span></span>' +
            '</footer>' +
          '</blockquote>'
        );
      }
      return (
        '<blockquote class="review-card">' +
          '<p>\u201c' + item.quote + '\u201d</p>' +
          '<cite>' + item.cite + '</cite>' +
        '</blockquote>'
      );
    }).join('');
  }

  function renderPoints(container, items, section) {
    var cls = section === 'counsel' ? 'c-check' : 'k-check';
    container.innerHTML = (items || []).map(function (item) {
      var obj = typeof item === 'string' ? { label: item } : item;
      return '<li><span class="' + cls + '">' + icon(obj.icon || 'check') + '</span><span>' + obj.label + '</span></li>';
    }).join('');
  }

  function renderFeatures(container, items) {
    container.innerHTML = (items || []).map(function (item) {
      return '<div class="c-feature"><span class="c-feature-ic">' + icon(item.icon || 'heart') + '</span><span>' + item.label + '</span></div>';
    }).join('');
  }

  function renderTiles(container, items) {
    container.innerHTML = (items || []).map(function (item, i) {
      return '<div class="c-tile c-tile--' + (i % 4) + '"><span class="c-tile-ic">' + icon(item.icon || 'heart') + '</span><span>' + item.label + '</span></div>';
    }).join('');
  }

  function renderBlogCards(container, items, section) {
    container.innerHTML = (items || []).map(function (item, i) {
      var slug = item.slug || String(i);
      var cover = item.cover
        ? '<img src="' + item.cover + '" alt="' + escapeHtml(item.title || '') + '">'
        : '<span class="c-post-ph">' + icon('heart') + '</span>';
      var attrs = 'href="#article" data-article-section="' + section + '" data-article-collection="blog" data-article-slug="' + escapeHtml(slug) + '"';
      return (
        '<article class="c-post">' +
          '<a class="c-post-cover" ' + attrs + ' tabindex="-1" aria-hidden="true">' + cover + '</a>' +
          '<div class="c-post-body">' +
            '<h3><a ' + attrs + '>' + item.title + '</a></h3>' +
            '<p>' + (item.text || '') + '</p>' +
            '<a class="c-post-more" ' + attrs + '>Devamını oku \u2192</a>' +
          '</div>' +
        '</article>'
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
      else if (type === 'team') renderTeamCards(container, items, section);
      else if (type === 'reviews') renderReviewCards(container, items, section);
      else if (type === 'points') renderPoints(container, items, section);
      else if (type === 'features') renderFeatures(container, items);
      else if (type === 'tiles') renderTiles(container, items);
      else if (type === 'blog') renderBlogCards(container, items, section);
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
      if (section === 'kids' || section === 'counsel') {
        var ciClass = section === 'kids' ? 'k-ci' : 'c-ci';
        list.innerHTML =
          '<li><span class="' + ciClass + '">' + icon('pin') + '</span><span>' + address + '</span></li>' +
          '<li><span class="' + ciClass + '">' + icon('phone') + '</span><span>' + phone + '</span></li>' +
          '<li><span class="' + ciClass + '">' + icon('mail') + '</span><span>' + email + '</span></li>';
        return;
      }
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
          renderLinks(data);
          renderHideEmpty(data);
          renderHeroImages(data);
          renderStats(data);
          renderLists(data);
          renderContact(data);
          return data;
        });
    }
  };
})();
