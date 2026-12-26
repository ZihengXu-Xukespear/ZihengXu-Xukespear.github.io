(() => {
  'use strict';

  // Allow only one soundtrack, including the simulation player.
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    document.querySelectorAll('video').forEach(other => {
      if (other !== event.target && !other.paused) other.pause();
    });
  }, true);

  document.querySelectorAll('.real-run').forEach(run => {
    const video = run.querySelector('video');
    const button = run.querySelector('button');
    const caption = run.querySelector('.real-captions');
    const title = video.getAttribute('aria-label');
    const tracks = Array.from(video.textTracks);
    const lang = navigator.language.split('-')[0];
    const track = tracks.find(item => item.language === lang) || tracks[0];

    // Draw cues inside the picture so wrapping never moves the other video.
    tracks.forEach(item => { item.mode = item === track ? 'hidden' : 'disabled'; });
    function renderCaption() {
      if (video.error) return;
      const cues = Array.from(track?.activeCues || []);
      caption.textContent = cues.map(cue => cue.getCueAsHTML().textContent).join('\n');
    }
    track?.addEventListener('cuechange', renderCaption);
    video.addEventListener('seeked', renderCaption);
    video.addEventListener('ended', renderCaption);

    function sync() {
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
        renderCaption();
      } catch (error) {
        if (error.name !== 'AbortError') caption.textContent = 'Playback unavailable.';
      }
    }

    button.addEventListener('click', toggle);
    video.addEventListener('click', toggle);
    ['play', 'pause', 'ended'].forEach(type => video.addEventListener(type, sync));
    video.addEventListener('error', () => {
      caption.textContent = 'Video unavailable.';
      button.disabled = true;
    });
    sync();
  });
})();
