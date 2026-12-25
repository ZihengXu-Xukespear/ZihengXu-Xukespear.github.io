(() => {
  'use strict';
  const root = document.querySelector('#demo');
  const movie = root.querySelector('video');
  const links = Array.from(root.querySelectorAll('.runs a'));
  const fields = ['name', 'speech', 'outcome'];
  const cues = Array.from(root.querySelectorAll('.events button'));
  const direct = root.querySelector('.direct');
  const captions = root.querySelector('.captions');
  const track = movie.querySelector('track');
  let times = [];
  function update() {
    let current = -1;
    times.forEach((time, index) => { if (movie.currentTime >= time) current = index; });
    cues.forEach((button, index) => {
      if (index === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }
  function show(entry) {
    const data = entry.dataset;
    for (const key of fields) root.querySelector('[data-field="' + key + '"]').textContent = data[key];
    times = data.times.split(',').map(Number);
    cues.forEach((button, index) => {
      button.querySelector('time').textContent = times[index].toFixed(2) + ' s';
      button.querySelector('time').dateTime = 'PT' + times[index] + 'S';
    });
    links.forEach(link => {
      if (link === entry) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    direct.href = entry.href;
    captions.href = entry.href.replace(/\.mp4$/, '.vtt');
    movie.setAttribute('aria-label', data.name + '. ' + data.outcome);
    update();
  }
  function play() {
    movie.play().catch(() => { /* The native play button remains available. */ });
  }
  links.forEach(entry => entry.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (!entry.hasAttribute('aria-current')) {
      movie.pause();
      show(entry);
      movie.poster = entry.href.replace(/\.mp4$/, '.jpg');
      track.src = captions.href;
      movie.src = entry.href;
      movie.load();
    } else movie.currentTime = 0;
    play();
  }));
  cues.forEach((button, i) => button.addEventListener('click', () => {
    movie.currentTime = Math.max(0, times[i] - (i === 0 ? 0.85 : 0.18));
    play();
  }));
  movie.addEventListener('timeupdate', update);
  movie.addEventListener('loadedmetadata', update);
  show(links.find(link => link.hasAttribute('aria-current')));
  // Keep playback controls below the burned-in speech captions, even when paused.
  const theater = root.querySelector('.theater');
  const bar = theater.querySelector('.transport');
  const toggle = bar.querySelector('.toggle');
  const sound = bar.querySelector('.sound');
  const seek = bar.querySelector('input');
  const expand = bar.querySelector('.expand');
  function clock(n) {
    return Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
  }
  function sync() {
    const ready = Number.isFinite(movie.duration) && movie.duration > 0;
    seek.disabled = !ready;
    seek.max = ready ? movie.duration : 1;
    seek.value = movie.currentTime;
    const current = clock(movie.currentTime);
    const total = ready ? clock(movie.duration) : '–:––';
    seek.setAttribute('aria-valuetext', current + ' of ' + total);
    bar.querySelector('.elapsed').textContent = current;
    bar.querySelector('.duration').textContent = total;
    toggle.textContent = movie.paused ? (movie.ended ? 'Replay' : 'Play') : 'Pause';
    sound.textContent = movie.muted ? 'Unmute' : 'Mute';
  }
  function togglePlayback() {
    if (movie.paused) play();
    else movie.pause();
  }
  movie.addEventListener('click', togglePlayback);
  toggle.addEventListener('click', togglePlayback);
  sound.addEventListener('click', () => { movie.muted = !movie.muted; });
  seek.addEventListener('input', () => { movie.currentTime = Number(seek.value); });
  for (const event of ['timeupdate', 'play', 'pause', 'ended', 'durationchange', 'volumechange', 'emptied']) {
    movie.addEventListener(event, sync);
  }
  function nativeFullscreen() {
    if (movie.webkitEnterFullscreen) movie.webkitEnterFullscreen();
    else if (movie.requestFullscreen) movie.requestFullscreen().catch(() => { expand.hidden = true; });
    else expand.hidden = true;
  }
  expand.hidden = !(theater.requestFullscreen || movie.webkitEnterFullscreen);
  expand.addEventListener('click', () => {
    if (document.fullscreenElement === theater) document.exitFullscreen().catch(() => {});
    else if (theater.requestFullscreen) theater.requestFullscreen().catch(nativeFullscreen);
    else nativeFullscreen();
  });
  document.addEventListener('fullscreenchange', () => {
    expand.textContent = document.fullscreenElement === theater ? 'Exit' : 'Full screen';
  });
  movie.addEventListener('error', () => {
    movie.controls = true;
    bar.hidden = true;
  });
  sync();
  movie.controls = false;
  bar.hidden = false;
  root.querySelector('.events').hidden = false;
})();
