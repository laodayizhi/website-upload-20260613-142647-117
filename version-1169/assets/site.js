(function () {
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function initMobileMenu() {
    var button = $('[data-menu-button]');
    var nav = $('[data-mobile-nav]');
    if (!button || !nav) {
      return;
    }
    button.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  function initHero() {
    var hero = $('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = $all('[data-hero-slide]', hero);
    var dots = $all('[data-hero-dot]', hero);
    if (!slides.length) {
      return;
    }
    var index = 0;

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        show(i);
      });
    });

    show(0);
    window.setInterval(function () {
      show(index + 1);
    }, 5200);
  }

  function initImageFallback() {
    $all('img').forEach(function (img) {
      img.addEventListener('error', function () {
        var holder = img.closest('.card-poster, .hero-art');
        if (holder) {
          holder.classList.add('copy-fallback');
        }
      }, { once: true });
    });
  }

  function initPageFilter() {
    var input = $('[data-page-filter]');
    if (!input) {
      return;
    }
    var cards = $all('[data-card]');
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      cards.forEach(function (card) {
        var title = (card.getAttribute('data-title') || '').toLowerCase();
        card.style.display = !q || title.indexOf(q) !== -1 ? '' : 'none';
      });
    });
  }

  function initSortSelect() {
    var select = $('[data-sort-select]');
    var grid = $('[data-sort-grid]');
    if (!select || !grid) {
      return;
    }
    select.addEventListener('change', function () {
      var cards = $all('[data-card]', grid);
      var value = select.value;
      cards.sort(function (a, b) {
        if (value === 'rating') {
          return Number(b.getAttribute('data-rating')) - Number(a.getAttribute('data-rating'));
        }
        if (value === 'year') {
          return Number(b.getAttribute('data-year')) - Number(a.getAttribute('data-year'));
        }
        return Number(b.getAttribute('data-views')) - Number(a.getAttribute('data-views'));
      });
      cards.forEach(function (card) {
        grid.appendChild(card);
      });
    });
  }

  function renderSearchCard(movie) {
    return [
      '<a class="movie-card" href="' + escapeHtml(movie.url) + '" data-card data-title="' + escapeHtml(movie.title) + '" data-year="' + escapeHtml(movie.year) + '" data-rating="' + escapeHtml(movie.rating) + '" data-views="' + escapeHtml(movie.views) + '">',
      '  <div class="card-poster">',
      '    <img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy" />',
      '    <span class="duration">' + escapeHtml(movie.duration) + '</span>',
      '    <span class="play-mark">▶</span>',
      '  </div>',
      '  <div class="card-body">',
      '    <h3>' + escapeHtml(movie.title) + '</h3>',
      '    <div class="card-meta compact">',
      '      <span class="pill">' + escapeHtml(movie.categoryName) + '</span>',
      '      <span>★ ' + escapeHtml(movie.rating) + '</span>',
      '    </div>',
      '  </div>',
      '</a>'
    ].join('
');
  }

  function initSearchPage() {
    var root = $('[data-search-page]');
    if (!root || !window.MOVIE_SEARCH_DATA) {
      return;
    }
    var input = $('[data-search-input]', root);
    var region = $('[data-search-region]', root);
    var year = $('[data-search-year]', root);
    var type = $('[data-search-type]', root);
    var results = $('[data-search-results]', root);
    var status = $('[data-search-status]', root);
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';
    input.value = initialQuery;

    function fillSelect(select, values, label) {
      var options = ['<option value="">' + label + '</option>'].concat(values.map(function (value) {
        return '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>';
      }));
      select.innerHTML = options.join('');
    }

    var data = window.MOVIE_SEARCH_DATA;
    fillSelect(region, Array.from(new Set(data.map(function (movie) { return movie.region; }))).filter(Boolean).sort(), '全部地区');
    fillSelect(year, Array.from(new Set(data.map(function (movie) { return movie.year; }))).filter(Boolean).sort().reverse(), '全部年份');
    fillSelect(type, Array.from(new Set(data.map(function (movie) { return movie.type; }))).filter(Boolean).sort(), '全部类型');

    function apply() {
      var q = input.value.trim().toLowerCase();
      var selectedRegion = region.value;
      var selectedYear = year.value;
      var selectedType = type.value;
      var filtered = data.filter(function (movie) {
        var haystack = [movie.title, movie.region, movie.type, movie.year, movie.genreRaw, movie.tags, movie.oneLine].join(' ').toLowerCase();
        return (!q || haystack.indexOf(q) !== -1)
          && (!selectedRegion || movie.region === selectedRegion)
          && (!selectedYear || movie.year === selectedYear)
          && (!selectedType || movie.type === selectedType);
      }).slice(0, 120);
      results.innerHTML = filtered.length
        ? filtered.map(renderSearchCard).join('
')
        : '<div class="empty-result">没有找到匹配影片，请更换关键词或筛选条件。</div>';
      status.textContent = '当前显示 ' + filtered.length + ' 条结果，最多展示前 120 条。';
      initImageFallback();
    }

    [input, region, year, type].forEach(function (control) {
      control.addEventListener('input', apply);
      control.addEventListener('change', apply);
    });
    apply();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initHero();
    initImageFallback();
    initPageFilter();
    initSortSelect();
    initSearchPage();
  });
})();
