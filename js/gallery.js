(() => {
    const gallery = document.getElementById('gallery');
    const items = [...gallery.querySelectorAll('.gallery-item')];
    const filters = [...document.querySelectorAll('.filter')];
    const dialog = document.getElementById('lightbox');
    const stage = dialog.querySelector('.lb-stage');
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

    // Keep ordinary image links as the fallback when the modal is unavailable.
    if (typeof dialog.showModal === 'function') {
        for (const link of gallery.querySelectorAll('a.thumb')) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'thumb';
            button.dataset.src = link.href;
            button.setAttribute('aria-haspopup', 'dialog');
            button.setAttribute('aria-controls', dialog.id);
            button.append(...link.childNodes);
            link.replaceWith(button);
        }
    }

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

    let session = 0;
    let requested = 0;
    let rendering = false;
    let closing = false;
    let scrollPosition;
    let touch;

    function updateControls() {
        const focused = document.activeElement;
        previous.disabled = requested === 0;
        next.disabled = requested === visible.length - 1;
        if (focused === previous && previous.disabled || focused === next && next.disabled) {
            close.focus({preventScroll: true});
        }
    }

    function finished(element) {
        // Flush the end style so newly created CSS transitions appear in getAnimations().
        getComputedStyle(element).opacity;
        return Promise.allSettled(element.getAnimations().map(animation => animation.finished));
    }

    async function render() {
        if (rendering) return;
        rendering = true;
        const owner = session;
        while (owner === session && current !== requested) {
            const index = requested;
            const trigger = visible[index].querySelector('.thumb');
            const thumb = trigger.querySelector('img');
            const image = new Image();
            image.className = 'lb-image';
            image.alt = thumb.alt;
            image.draggable = false;
            image.src = trigger.dataset.src;
            try {
                await image.decode();
            } catch {
                if (owner !== session || index !== requested) continue;
                image.src = thumb.currentSrc || thumb.src;
                try { await image.decode(); } catch {
                    if (owner !== session || index !== requested) continue;
                    if (current < 0) closePreview();
                    else {
                        requested = current;
                        updateControls();
                    }
                    break;
                }
            }
            if (owner !== session || index !== requested) continue;

            const outgoing = stage.lastElementChild;
            if (outgoing) image.classList.add('is-faded');
            stage.append(image);
            current = index;
            if (outgoing) {
                outgoing.setAttribute('aria-hidden', 'true');
                getComputedStyle(image).opacity;
                image.classList.remove('is-faded');
                outgoing.classList.add('is-faded');
                await finished(image);
                outgoing.remove();
            } else {
                dialog.classList.add('has-image');
            }
        }
        if (owner === session) rendering = false;
    }

    gallery.addEventListener('click', event => {
        const trigger = event.target.closest('button.thumb');
        if (!trigger) return;
        const index = visible.indexOf(trigger.closest('.gallery-item'));
        if (index === -1) return;
        event.preventDefault();
        if (dialog.open) return;
        opener = trigger;
        scrollPosition = {left: window.scrollX, top: window.scrollY, behavior: 'instant'};
        requested = index;
        current = -1;
        updateControls();
        dialog.showModal();
        getComputedStyle(stage).opacity;
        dialog.classList.add('is-open');
        close.focus({preventScroll: true});
        void render();
    });

    function move(delta) {
        if (closing) return;
        requested = Math.max(0, Math.min(visible.length - 1, requested + delta));
        updateControls();
        void render();
    }

    async function closePreview() {
        if (!dialog.open || closing) return;
        closing = true;
        session++;
        touch = null;
        dialog.classList.add('is-closing');
        dialog.classList.remove('is-open', 'has-image');
        // Include the backdrop when closing before the first image has decoded.
        getComputedStyle(dialog, '::before').opacity;
        await Promise.all([finished(stage), finished(dialog)]);
        dialog.close();
        stage.replaceChildren();
        dialog.classList.remove('is-closing');
        opener.focus({preventScroll: true});
        window.scrollTo(scrollPosition);
        rendering = false;
        closing = false;
    }

    close.addEventListener('click', closePreview);
    dialog.addEventListener('cancel', event => {
        event.preventDefault();
        void closePreview();
    });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    dialog.addEventListener('click', event => {
        if (event.target === dialog) void closePreview();
    });
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
        }
    });

    dialog.addEventListener('touchstart', event => {
        touch = event.touches.length === 1 && !event.target.closest('button') ? event.touches[0] : null;
    }, {passive: true});
    dialog.addEventListener('touchcancel', () => { touch = null; });
    dialog.addEventListener('touchend', event => {
        if (!touch) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - touch.clientX;
        const dy = end.clientY - touch.clientY;
        touch = null;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            if (event.cancelable) event.preventDefault();
            move(dx < 0 ? 1 : -1);
        }
    }, {passive: false});
})();
