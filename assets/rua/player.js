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
  root.querySelector('.events').hidden = false;
})();
