(() => {
    const toggle = document.querySelector('[data-menu-toggle]');
    const panel = document.querySelector('[data-mobile-panel]');

    if (toggle && panel) {
        toggle.addEventListener('click', () => {
            panel.classList.toggle('is-open');
        });
    }

    document.querySelectorAll('img.cover-image').forEach((image) => {
        image.addEventListener('error', () => {
            image.classList.add('is-missing');
            image.removeAttribute('src');
        }, { once: true });
    });

    const slides = Array.from(document.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(document.querySelectorAll('[data-hero-dot]'));
    const next = document.querySelector('[data-hero-next]');
    const prev = document.querySelector('[data-hero-prev]');
    let activeIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
    let timer = null;

    if (activeIndex < 0) {
        activeIndex = 0;
    }

    const showSlide = (index) => {
        if (!slides.length) {
            return;
        }
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, current) => {
            slide.classList.toggle('is-active', current === activeIndex);
        });
        dots.forEach((dot, current) => {
            dot.classList.toggle('is-active', current === activeIndex);
        });
    };

    const startHero = () => {
        if (slides.length < 2) {
            return;
        }
        window.clearInterval(timer);
        timer = window.setInterval(() => showSlide(activeIndex + 1), 5200);
    };

    if (next) {
        next.addEventListener('click', () => {
            showSlide(activeIndex + 1);
            startHero();
        });
    }

    if (prev) {
        prev.addEventListener('click', () => {
            showSlide(activeIndex - 1);
            startHero();
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            startHero();
        });
    });

    showSlide(activeIndex);
    startHero();

    document.querySelectorAll('[data-filter-root]').forEach((root) => {
        const input = root.querySelector('[data-filter-input]');
        const type = root.querySelector('[data-type-filter]');
        const year = root.querySelector('[data-year-filter]');
        const region = root.querySelector('[data-region-filter]');
        const cards = Array.from(root.querySelectorAll('[data-movie-card]'));
        const empty = root.querySelector('[data-empty-state]');

        if (input) {
            const params = new URLSearchParams(window.location.search);
            const query = params.get('q');
            if (query && !input.value) {
                input.value = query;
            }
        }

        const apply = () => {
            const query = input ? input.value.trim().toLowerCase() : '';
            const typeValue = type ? type.value : '';
            const yearValue = year ? year.value : '';
            const regionValue = region ? region.value : '';
            let visible = 0;

            cards.forEach((card) => {
                const text = card.getAttribute('data-search-text') || '';
                const cardType = card.getAttribute('data-card-type') || '';
                const cardYear = card.getAttribute('data-card-year') || '';
                const cardRegion = card.getAttribute('data-card-region') || '';
                const matchQuery = !query || text.includes(query);
                const matchType = !typeValue || cardType === typeValue;
                const matchYear = !yearValue || cardYear === yearValue;
                const matchRegion = !regionValue || cardRegion === regionValue;
                const matched = matchQuery && matchType && matchYear && matchRegion;
                card.hidden = !matched;
                if (matched) {
                    visible += 1;
                }
            });

            if (empty) {
                empty.classList.toggle('is-visible', visible === 0);
            }
        };

        [input, type, year, region].forEach((control) => {
            if (control) {
                control.addEventListener('input', apply);
                control.addEventListener('change', apply);
            }
        });

        apply();
    });
})();
