(() => {
    const gallery = document.getElementById('gallery');
    const items = [...gallery.querySelectorAll('.gallery-item')];
    const filters = [...document.querySelectorAll('.filter')];
    const dialog = document.getElementById('lightbox');
    const preview = dialog.querySelector('.lb-image');
    const close = dialog.querySelector('.lb-close');
    const previous = dialog.querySelector('.lb-prev');
    const next = dialog.querySelector('.lb-next');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let observer;
    const noItems = document.createElement('p');
    noItems.className = 'no-items';
    noItems.textContent = 'No items in this category.';
    noItems.hidden = true;
    gallery.append(noItems);

    let visible = [];
    let current = 0;
    let opener;

    // CSS controls the duration and offset. Delay is measured within each row.
    async function reveal(item, activeObserver) {
        activeObserver.unobserve(item);
        try {
            await item.querySelector('img').decode();
        } catch {
            // Preserve the alt text if the image cannot be decoded.
        }
        if (observer !== activeObserver) return;
        const box = item.getBoundingClientRect();
        if (box.bottom <= 0 || box.top >= window.innerHeight) {
            activeObserver.observe(item);
            return;
        }
        const columns = getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
        item.style.setProperty('--reveal-column', visible.indexOf(item) % columns);
        requestAnimationFrame(() => {
            if (observer === activeObserver) item.classList.remove('reveal-start');
        });
    }
    function applyFilter(active) {
        filters.forEach(filter => {
            filter.classList.toggle('active', filter === active);
            filter.setAttribute('aria-pressed', String(filter === active));
        });
        observer?.disconnect();
        observer = !reducedMotion.matches && 'IntersectionObserver' in window
            ? new IntersectionObserver((entries, activeObserver) => {
                if (observer !== activeObserver) return;
                for (const entry of entries) {
                    if (entry.isIntersecting) void reveal(entry.target, activeObserver);
                }
            }, {threshold: 0.01})
            : null;
        visible = items.filter(item => {
            item.hidden = item.dataset.category !== active.dataset.filter;
            item.classList.toggle('reveal-start', Boolean(observer) && !item.hidden);
            if (observer && !item.hidden) observer.observe(item);
            return !item.hidden;
        });
        noItems.hidden = visible.length > 0;
    }

    filters.forEach(filter => filter.addEventListener('click', () => {
        if (!filter.classList.contains('active')) applyFilter(filter);
    }));
    reducedMotion.addEventListener('change', () => applyFilter(filters.find(filter => filter.classList.contains('active'))));
    applyFilter(filters.find(filter => filter.classList.contains('active')) ?? filters[0]);

    function display(index) {
        current = index;
        const link = visible[index].querySelector('a');
        preview.alt = link.querySelector('img').alt;
        preview.src = link.href;
        previous.disabled = index === 0;
        next.disabled = index === visible.length - 1;
    }

    gallery.addEventListener('click', event => {
        const link = event.target.closest('.thumb');
        if (!link || !dialog.showModal || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const index = visible.indexOf(link.closest('.gallery-item'));
        if (index === -1) return;
        event.preventDefault();
        opener = link;
        display(index);
        dialog.showModal();
        close.focus();
    });
    function move(delta) {
        const index = current + delta;
        if (index >= 0 && index < visible.length) {
            const focused = document.activeElement;
            display(index);
            if (focused.disabled) close.focus();
        }
    }
    function closePreview() {
        dialog.close();
        preview.removeAttribute('src');
        opener?.focus({preventScroll: true});
    }
    close.addEventListener('click', closePreview);
    dialog.addEventListener('cancel', event => {
        event.preventDefault();
        closePreview();
    });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    dialog.addEventListener('click', event => {
        if (event.target === dialog) closePreview();
    });
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
        }
    });
})();
