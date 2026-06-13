(function () {
    window.setupMoviePlayer = function (sourceUrl) {
        var video = document.querySelector('[data-player-video]');
        var button = document.querySelector('[data-player-button]');
        var errorBox = document.querySelector('[data-player-error]');
        var hlsInstance = null;
        var loaded = false;

        if (!video || !button) {
            return;
        }

        function showError() {
            if (errorBox) {
                errorBox.textContent = '播放加载失败，请稍后重试';
            }
        }

        function loadSource() {
            if (loaded) {
                return;
            }

            loaded = true;

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = sourceUrl;
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(sourceUrl);
                hlsInstance.attachMedia(video);
                hlsInstance.on(window.Hls.Events.ERROR, function (eventName, data) {
                    if (data && data.fatal) {
                        showError();
                    }
                });
                return;
            }

            showError();
        }

        function playMovie() {
            loadSource();
            button.classList.add('is-hidden');
            var playTask = video.play();
            if (playTask && typeof playTask.catch === 'function') {
                playTask.catch(function () {
                    button.classList.remove('is-hidden');
                });
            }
        }

        button.addEventListener('click', playMovie);

        video.addEventListener('click', function () {
            if (video.paused) {
                playMovie();
            } else {
                video.pause();
            }
        });

        video.addEventListener('play', function () {
            button.classList.add('is-hidden');
        });

        video.addEventListener('pause', function () {
            if (!video.ended) {
                button.classList.remove('is-hidden');
            }
        });

        video.addEventListener('ended', function () {
            button.classList.remove('is-hidden');
        });

        window.addEventListener('beforeunload', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    };
}());
