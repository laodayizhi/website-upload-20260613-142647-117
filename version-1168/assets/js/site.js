(function () {
    var toggle = document.querySelector('[data-menu-toggle]');
    var panel = document.querySelector('[data-mobile-panel]');

    if (toggle && panel) {
        toggle.addEventListener('click', function () {
            panel.classList.toggle('open');
        });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
    var activeSlide = 0;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }

        activeSlide = (index + slides.length) % slides.length;
        slides.forEach(function (slide, slideIndex) {
            slide.classList.toggle('active', slideIndex === activeSlide);
        });
        dots.forEach(function (dot, dotIndex) {
            dot.classList.toggle('active', dotIndex === activeSlide);
        });
    }

    dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
            showSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
        });
    });

    if (slides.length > 1) {
        setInterval(function () {
            showSlide(activeSlide + 1);
        }, 5200);
    }

    var filterList = document.querySelector('[data-filter-list]');
    var filterInput = document.querySelector('[data-filter-input]');
    var yearSelect = document.querySelector('[data-year-select]');
    var typeSelect = document.querySelector('[data-type-select]');

    function applyFilters() {
        if (!filterList) {
            return;
        }

        var keyword = filterInput ? filterInput.value.trim().toLowerCase() : '';
        var year = yearSelect ? yearSelect.value : '';
        var type = typeSelect ? typeSelect.value : '';
        var cards = Array.prototype.slice.call(filterList.querySelectorAll('[data-movie-card]'));

        cards.forEach(function (card) {
            var text = [
                card.getAttribute('data-title') || '',
                card.getAttribute('data-genre') || '',
                card.getAttribute('data-tags') || '',
                card.getAttribute('data-type') || ''
            ].join(' ').toLowerCase();
            var matchKeyword = !keyword || text.indexOf(keyword) !== -1;
            var matchYear = !year || card.getAttribute('data-year') === year;
            var matchType = !type || card.getAttribute('data-type') === type;
            card.style.display = matchKeyword && matchYear && matchType ? '' : 'none';
        });
    }

    [filterInput, yearSelect, typeSelect].forEach(function (control) {
        if (control) {
            control.addEventListener('input', applyFilters);
            control.addEventListener('change', applyFilters);
        }
    });

    var searchForm = document.querySelector('[data-search-form]');
    var searchInput = document.querySelector('[data-search-input]');
    var searchResults = document.querySelector('[data-search-results]');
    var searchTitle = document.querySelector('[data-search-title]');

    function createSearchCard(movie) {
        return [
            '<article class="movie-card">',
            '<a class="poster-link" href="' + movie.file + '">',
            '<img src="' + movie.image + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
            '<span class="play-mark">▶</span>',
            '<span class="duration">' + escapeHtml(movie.duration) + '</span>',
            '</a>',
            '<div class="movie-card-body">',
            '<a class="movie-title" href="' + movie.file + '">' + escapeHtml(movie.title) + '</a>',
            '<p>' + escapeHtml(movie.oneLine) + '</p>',
            '<div class="chip-line"><span>' + escapeHtml(movie.category) + '</span><span>' + escapeHtml(String(movie.year)) + '</span></div>',
            '<div class="score-line"><span>⭐ ' + escapeHtml(String(movie.rating)) + '</span><span>' + escapeHtml(movie.region) + '</span></div>',
            '</div>',
            '</article>'
        ].join('');
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[char];
        });
    }

    function runSearch(query) {
        if (!searchResults || !window.SEARCH_MOVIES) {
            return;
        }

        var keyword = (query || '').trim().toLowerCase();
        var source = window.SEARCH_MOVIES;
        var result = keyword ? source.filter(function (movie) {
            return movie.searchText.indexOf(keyword) !== -1;
        }) : source.slice(0, 120);

        if (searchTitle) {
            searchTitle.textContent = keyword ? '搜索结果：' + query : '影片搜索';
        }

        searchResults.innerHTML = result.slice(0, 240).map(createSearchCard).join('');
    }

    if (searchForm && searchInput) {
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q') || '';
        searchInput.value = query;
        runSearch(query);

        searchForm.addEventListener('submit', function (event) {
            event.preventDefault();
            runSearch(searchInput.value);
        });

        searchInput.addEventListener('input', function () {
            runSearch(searchInput.value);
        });
    }
}());
