(() => {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('loader-managed');
        window.addEventListener('load', () => {
            setTimeout(() => loader.classList.add('hidden'), 500);
        }, {once: true});
    }
})();
