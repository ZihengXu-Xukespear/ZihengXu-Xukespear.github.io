(() => {
  'use strict';

  // Allow only one soundtrack, including the simulation player.
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    document.querySelectorAll('video').forEach(other => {
      if (other !== event.target && !other.paused) other.pause();
    });
  }, true);

  function clock(seconds) {
    const whole = Math.floor(seconds);
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }

  document.querySelectorAll('.real-screen, .sim-screen').forEach(screen => {
    const video = screen.querySelector('video');
    const caption = screen.querySelector('.real-captions, .sim-captions');
    const lines = Array.from(video.querySelectorAll('track'), element => ({
      element,
      track: element.track,
      line: caption.querySelector('[lang|="' + element.srclang + '"]')
    }));

    // Evaluate both languages at the same media time, even during paused seeks.
    function renderCaptions() {
      if (video.error) return;
      const now = video.readyState ? video.currentTime : -1;
      let visible = false;
      for (const {track, line} of lines) {
        const cue = Array.from(track.cues || []).find(c => c.startTime <= now && now < c.endTime);
        const text = cue?.text || '';
        if (line.textContent !== text) line.textContent = text;
        if (text) visible = true;
      }
      caption.hidden = !visible;
    }

    for (const {element, track} of lines) {
      element.addEventListener('load', renderCaptions);
      track.addEventListener('cuechange', renderCaptions);
      track.mode = 'hidden';
    }

    ['timeupdate', 'seeking', 'seeked', 'emptied'].forEach(type =>
      video.addEventListener(type, renderCaptions));
    renderCaptions();
  });

  document.querySelectorAll('.real-run').forEach(run => {
    const video = run.querySelector('video');
    const button = run.querySelector('button');
    const seek = run.querySelector('.real-seek');
    const time = run.querySelector('.real-time');
    const caption = run.querySelector('.real-captions');
    const title = video.getAttribute('aria-label');
    function showError(zh, en) {
      caption.querySelector('[lang|="zh"]').textContent = zh;
      caption.querySelector('[lang="en"]').textContent = en;
      caption.hidden = false;
    }

    function syncPosition() {
      const ready = Number.isFinite(video.duration) && video.duration > 0;
      seek.disabled = !ready || Boolean(video.error);
      seek.max = ready ? String(video.duration) : '1';
      seek.value = String(video.currentTime);
      const elapsed = clock(video.currentTime);
      const total = ready ? clock(video.duration) : '–:––';
      const label = elapsed + ' / ' + total;
      if (time.textContent !== label) time.textContent = label;
      seek.setAttribute('aria-valuetext', elapsed + ' of ' + total);
    }

    function syncButton() {
      const playing = !video.paused && !video.ended;
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + title);
    }

    async function toggle() {
      if (!video.paused) {
        video.pause();
        return;
      }
      if (video.ended) video.currentTime = 0;
      video.muted = false;
      try {
        await video.play();
        syncPosition();
      } catch (error) {
        if (error.name !== 'AbortError') {
          showError('暂时无法播放。', 'Playback unavailable.');
        }
      }
    }

    button.addEventListener('click', toggle);
    video.addEventListener('click', toggle);
    seek.addEventListener('input', () => {
      video.currentTime = seek.valueAsNumber;
      syncPosition();
    });
    seek.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta));
      syncPosition();
    });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'seeking', 'seeked', 'ended']
      .forEach(type => video.addEventListener(type, syncPosition));
    ['play', 'pause', 'ended'].forEach(type => video.addEventListener(type, syncButton));
    video.addEventListener('error', () => {
      showError('视频暂时无法加载。', 'Video unavailable.');
      button.disabled = seek.disabled = true;
    });
    syncButton();
    syncPosition();
  });
})();
