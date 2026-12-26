(() => {
  'use strict';

  const clock = seconds => {
    if (!Number.isFinite(seconds)) return '0:00';
    const s = Math.max(0, Math.floor(seconds));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  // Keep a second demo or the simulation from playing over the current one.
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    document.querySelectorAll('video').forEach(video => {
      if (video !== event.target && !video.paused) video.pause();
    });
  }, true);

  document.querySelectorAll('.real-run').forEach(run => {
    const video = run.querySelector('video');
    const screen = run.querySelector('.real-screen');
    const caption = run.querySelector('.real-captions');
    const controls = run.querySelector('.real-controls');
    if (!video || !screen || !caption || !controls) return;

    const title = run.querySelector('h3')?.textContent.trim() || 'Real-robot demo';
    video.controls = false;
    video.playsInline = true;
    video.setAttribute('webkit-playsinline', '');
    video.disablePictureInPicture = true;
    video.muted = true;
    caption.removeAttribute('aria-hidden');
    caption.setAttribute('aria-label', 'Speech captions');

    const picture = make('div', 'real-picture');
    video.before(picture);
    picture.append(video);
    const overlay = make('button', 'real-overlay', '▶');
    overlay.type = 'button';
    overlay.setAttribute('aria-label', 'Play ' + title);
    picture.append(overlay);

    const row = make('div', 'real-transport');
    const play = make('button', 'real-play', 'Play');
    const sound = make('button', 'real-sound', 'Unmute');
    play.type = sound.type = 'button';
    const seek = make('input', 'real-seek');
    seek.type = 'range';
    seek.min = '0';
    seek.max = '1';
    seek.step = '0.01';
    seek.value = '0';
    seek.disabled = true;
    seek.setAttribute('aria-label', title + ' playback position');
    const time = make('span', 'real-time', '0:00 / 0:00');
    row.append(play, seek, time, sound);
    const language = make('label', 'real-language', 'Captions ');
    const select = make('select');
    select.setAttribute('aria-label', title + ' captions');
    [['en', 'English'], ['zh', '中文'], ['off', 'Off']].forEach(([value, label]) => {
      const option = make('option', '', label);
      option.value = value;
      select.append(option);
    });
    select.value = 'en';
    language.append(select);
    const jump = make('button', 'real-jump', 'Hear correction');
    jump.type = 'button';
    jump.setAttribute('aria-label', 'Play correction with sound for ' + title);
    jump.addEventListener('click', () => {
      video.currentTime = Math.max(0, Number(run.dataset.interrupt) - 1);
      video.muted = false;
      if (video.paused) toggle();
    });
    controls.replaceChildren(row, language, jump);

    const tracks = Array.from(video.textTracks);
    let chosen = 'en';
    function showCaption() {
      const track = tracks.find(item => item.language === chosen);
      const cues = track && track.activeCues ? Array.from(track.activeCues) : [];
      const text = cues.map(cue => cue.getCueAsHTML().textContent).join('\n');
      if (caption.textContent !== text) caption.textContent = text;
      caption.classList.toggle('has-caption', Boolean(text));
      if (!text && video.currentTime === 0 && video.paused && chosen !== 'off') {
        const first = track?.cues?.[0];
        if (first) caption.textContent = first.getCueAsHTML().textContent;
      }
    }
    function chooseTrack() {
      chosen = select.value;
      tracks.forEach(track => { track.mode = track.language === chosen ? 'hidden' : 'disabled'; });
      showCaption();
    }
    tracks.forEach(track => track.addEventListener('cuechange', showCaption));
    video.querySelectorAll('track').forEach(track => track.addEventListener('load', showCaption));
    select.addEventListener('change', chooseTrack);
    chooseTrack();

    function sync() {
      const ready = Number.isFinite(video.duration) && video.duration > 0;
      seek.disabled = !ready;
      seek.max = ready ? String(video.duration) : '1';
      seek.value = String(video.currentTime || 0);
      const elapsed = clock(video.currentTime);
      const total = ready ? clock(video.duration) : '0:00';
      time.textContent = elapsed + ' / ' + total;
      seek.setAttribute('aria-valuetext', elapsed + ' of ' + total);
      play.textContent = video.paused ? (video.ended ? 'Replay' : 'Play') : 'Pause';
      sound.textContent = video.muted ? 'Unmute' : 'Mute';
      sound.setAttribute('aria-label', (video.muted ? 'Unmute ' : 'Mute ') + title);
      overlay.hidden = !video.paused;
      showCaption();
    }
    function toggle() {
      if (!video.paused) {
        video.pause();
        return;
      }
      if (video.ended) video.currentTime = 0;
      const started = video.play();
      if (started) started.catch(() => { caption.textContent = 'Unable to play this video.'; });
    }
    play.addEventListener('click', toggle);
    overlay.addEventListener('click', toggle);
    video.addEventListener('click', toggle);
    sound.addEventListener('click', () => { video.muted = !video.muted; });
    seek.addEventListener('input', () => { video.currentTime = Number(seek.value); });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended', 'volumechange', 'seeked'].forEach(name => {
      video.addEventListener(name, sync);
    });
    video.addEventListener('error', () => {
      caption.hidden = false;
      caption.textContent = 'Video unavailable. Please try again later.';
      overlay.hidden = true;
      play.disabled = true;
    });
    sync();
  });
})();
