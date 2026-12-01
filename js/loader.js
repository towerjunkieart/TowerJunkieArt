(() => {
    // Local files need an explicit index; web servers resolve directory URLs.
    if (location.protocol === 'file:') {
        for (const link of document.querySelectorAll('a[href]')) {
            const href = link.getAttribute('href');
            if (/^(portfolio|terms|contact)$/.test(href)) link.href += '/index.html';
            else if (href.startsWith('./')) link.href = href.replace('./', './index.html');
        }
    } else {
        const path = location.pathname.replace(/\/index\.html$/, '/')
            .replace(/\/terms\.html$/, '/terms')
            .replace(/\/(portfolio|terms|contact)\/$/, '/$1');
        if (path !== location.pathname) {
            const base = document.querySelector('base');
            if (base) base.href = document.baseURI;
            history.replaceState(history.state, '', path + location.search + location.hash);
        }
    }
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('loader-managed');
        window.addEventListener('load', () => {
            setTimeout(() => loader.classList.add('hidden'), 500);
        }, {once: true});
    }
})();
