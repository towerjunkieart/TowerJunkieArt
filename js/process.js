(() => {
    const videos = document.querySelectorAll('.process-videos video');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');

    function syncPlayback() {
        for (const video of videos) {
            video.autoplay = !motion.matches;
            if (motion.matches || document.hidden) video.pause();
            else video.play().catch(() => { /* Browser autoplay preferences take priority. */ });
        }
    }
    motion.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('pageshow', syncPlayback);
    syncPlayback();
})();
