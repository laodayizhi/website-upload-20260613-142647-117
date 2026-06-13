(() => {
    const Hls = window.Hls;
    const players = document.querySelectorAll('[data-player]');

    const attachSource = (video) => {
        const source = video.getAttribute('data-m3u8');

        if (!source || video.dataset.ready === '1') {
            return;
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = source;
            video.dataset.ready = '1';
            return;
        }

        if (Hls && Hls.isSupported()) {
            const hls = new Hls({
                enableWorker: true,
                lowLatencyMode: true,
                backBufferLength: 90
            });
            hls.loadSource(source);
            hls.attachMedia(video);
            video.hlsPlayer = hls;
            video.dataset.ready = '1';
            return;
        }

        video.src = source;
        video.dataset.ready = '1';
    };

    players.forEach((player) => {
        const video = player.querySelector('video');
        const button = player.querySelector('[data-play-button]');

        if (!video) {
            return;
        }

        const start = () => {
            attachSource(video);
            player.classList.add('is-playing');
            const result = video.play();
            if (result && typeof result.catch === 'function') {
                result.catch(() => {});
            }
        };

        if (button) {
            button.addEventListener('click', start);
        }

        video.addEventListener('click', () => {
            if (video.paused) {
                start();
            }
        });

        video.addEventListener('play', () => {
            player.classList.add('is-playing');
        });
    });
})();
