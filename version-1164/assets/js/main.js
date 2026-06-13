(function () {
    var navToggle = document.querySelector('[data-nav-toggle]');
    var mobileNav = document.querySelector('[data-mobile-nav]');

    if (navToggle && mobileNav) {
        navToggle.addEventListener('click', function () {
            mobileNav.classList.toggle('is-open');
        });
    }

    document.querySelectorAll('[data-hero-carousel]').forEach(function (carousel) {
        var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-dot]'));
        var current = 0;

        function showSlide(index) {
            if (!slides.length) {
                return;
            }

            current = (index + slides.length) % slides.length;

            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === current);
            });

            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === current);
            });
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                showSlide(index);
            });
        });

        if (slides.length > 1) {
            window.setInterval(function () {
                showSlide(current + 1);
            }, 5200);
        }
    });

    document.querySelectorAll('[data-site-search]').forEach(function (form) {
        form.addEventListener('submit', function (event) {
            var input = form.querySelector('input[name="q"], [data-filter-input]');
            var value = input ? input.value.trim() : '';

            if (value) {
                event.preventDefault();
                window.location.href = './search.html?q=' + encodeURIComponent(value);
            }
        });
    });

    var filterInputs = Array.prototype.slice.call(document.querySelectorAll('[data-filter-input]'));
    var filterSelects = Array.prototype.slice.call(document.querySelectorAll('[data-filter-select]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-movie-card]'));

    function normalize(value) {
        return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
    }

    function getInitialQuery() {
        var params = new URLSearchParams(window.location.search);
        return params.get('q') || '';
    }

    function applyFilters() {
        var terms = filterInputs.map(function (input) {
            return normalize(input.value);
        }).filter(Boolean);
        var selectTerms = filterSelects.map(function (select) {
            return normalize(select.value);
        }).filter(Boolean);
        var allTerms = terms.concat(selectTerms);

        cards.forEach(function (card) {
            var haystack = normalize([
                card.getAttribute('data-title'),
                card.getAttribute('data-region'),
                card.getAttribute('data-type'),
                card.getAttribute('data-year'),
                card.getAttribute('data-tags')
            ].join(' '));
            var matched = allTerms.every(function (term) {
                return haystack.indexOf(term) !== -1;
            });

            card.classList.toggle('is-hidden', !matched);
        });
    }

    var initialQuery = getInitialQuery();

    if (initialQuery && filterInputs.length) {
        filterInputs.forEach(function (input) {
            if (!input.value) {
                input.value = initialQuery;
            }
        });
    }

    filterInputs.forEach(function (input) {
        input.addEventListener('input', applyFilters);
    });

    filterSelects.forEach(function (select) {
        select.addEventListener('change', applyFilters);
    });

    if (filterInputs.length || filterSelects.length) {
        applyFilters();
    }
})();
