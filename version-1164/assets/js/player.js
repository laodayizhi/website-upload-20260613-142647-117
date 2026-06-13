(function () {
    document.querySelectorAll('[data-player]').forEach(function (shell) {
        var video = shell.querySelector('video');
        var playButtons = Array.prototype.slice.call(shell.querySelectorAll('[data-play-toggle]'));
        var muteButton = shell.querySelector('[data-mute-toggle]');
        var fullscreenButton = shell.querySelector('[data-fullscreen]');
        var status = shell.querySelector('[data-player-status]');
        var streamUrl = video ? video.getAttribute('data-stream') : '';
        var hls = null;

        if (!video || !streamUrl) {
            return;
        }

        function setStatus(message) {
            if (status) {
                status.textContent = message || '';
            }
        }

        function bindStream() {
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = streamUrl;
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });

                hls.loadSource(streamUrl);
                hls.attachMedia(video);
                hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                    setStatus('');
                });
                hls.on(window.Hls.Events.ERROR, function (event, data) {
                    if (!data || !data.fatal) {
                        return;
                    }

                    if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                        setStatus('网络连接异常，正在重新加载');
                        hls.startLoad();
                        return;
                    }

                    if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                        setStatus('播放中断，正在恢复');
                        hls.recoverMediaError();
                        return;
                    }

                    setStatus('播放暂时不可用');
                    hls.destroy();
                });
                return;
            }

            setStatus('当前浏览器无法播放此视频');
        }

        function updateState() {
            shell.classList.toggle('is-playing', !video.paused);
            playButtons.forEach(function (button) {
                button.textContent = video.paused ? '播放' : '暂停';
            });

            if (muteButton) {
                muteButton.textContent = video.muted ? '静音' : '音量';
            }
        }

        function togglePlay() {
            if (video.paused) {
                var playPromise = video.play();

                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(function () {
                        setStatus('请再次点击播放');
                    });
                }
                return;
            }

            video.pause();
        }

        bindStream();

        playButtons.forEach(function (button) {
            button.addEventListener('click', function (event) {
                event.preventDefault();
                togglePlay();
            });
        });

        video.addEventListener('click', togglePlay);
        video.addEventListener('play', updateState);
        video.addEventListener('pause', updateState);
        video.addEventListener('ended', updateState);

        if (muteButton) {
            muteButton.addEventListener('click', function () {
                video.muted = !video.muted;
                updateState();
            });
        }

        if (fullscreenButton) {
            fullscreenButton.addEventListener('click', function () {
                if (shell.requestFullscreen) {
                    shell.requestFullscreen();
                }
            });
        }

        window.addEventListener('beforeunload', function () {
            if (hls) {
                hls.destroy();
            }
        });

        updateState();
    });
})();
