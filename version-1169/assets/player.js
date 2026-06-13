import { H as Hls } from './hls.js';

function initVideoPlayer(player) {
  const video = player.querySelector('video');
  const playButtons = Array.from(player.querySelectorAll('[data-player-play]'));
  const muteButton = player.querySelector('[data-player-mute]');
  const fullscreenButton = player.querySelector('[data-player-fullscreen]');
  const message = player.querySelector('[data-player-message]');
  const source = player.dataset.video;
  let hls = null;
  let attached = false;

  function setMessage(text) {
    if (message) {
      message.textContent = text || '';
    }
  }

  function attachSource() {
    if (attached || !source || !video) {
      return;
    }
    attached = true;
    setMessage('正在加载高清播放源...');

    if (Hls && Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(source);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, function () {
        setMessage('播放源已就绪，点击画面可暂停或继续。');
      });
      hls.on(Hls.Events.ERROR, function (event, data) {
        if (data && data.fatal) {
          setMessage('视频加载失败，请稍后重试或更换浏览器。');
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      video.addEventListener('loadedmetadata', function () {
        setMessage('播放源已就绪，点击画面可暂停或继续。');
      }, { once: true });
    } else {
      setMessage('当前浏览器不支持 HLS 播放。');
    }
  }

  async function togglePlay() {
    attachSource();
    if (!video) {
      return;
    }
    try {
      if (video.paused) {
        await video.play();
        player.classList.add('playing');
        playButtons.forEach(function (button, index) {
          button.textContent = index === 0 ? '暂停' : '播放 / 暂停';
        });
      } else {
        video.pause();
        player.classList.remove('playing');
        playButtons.forEach(function (button, index) {
          button.textContent = index === 0 ? '继续播放' : '播放 / 暂停';
        });
      }
    } catch (error) {
      setMessage('浏览器阻止了自动播放，请再次点击播放按钮。');
    }
  }

  playButtons.forEach(function (button) {
    button.addEventListener('click', togglePlay);
  });
  if (video) {
    video.addEventListener('click', togglePlay);
    video.addEventListener('pause', function () {
      player.classList.remove('playing');
    });
    video.addEventListener('play', function () {
      player.classList.add('playing');
    });
  }
  if (muteButton && video) {
    muteButton.addEventListener('click', function () {
      video.muted = !video.muted;
      muteButton.textContent = video.muted ? '取消静音' : '静音';
    });
  }
  if (fullscreenButton && video) {
    fullscreenButton.addEventListener('click', function () {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        video.requestFullscreen();
      }
    });
  }

  window.addEventListener('beforeunload', function () {
    if (hls) {
      hls.destroy();
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-video-player]').forEach(initVideoPlayer);
});
