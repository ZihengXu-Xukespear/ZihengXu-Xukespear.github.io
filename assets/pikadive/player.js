(() => {
  const root = '../../assets/pikadive/';
  const v = document.getElementById('player');
  const dub = document.getElementById('english');
  const buttons = document.querySelectorAll('.pika-playlist button');
  const cn = document.getElementById('cn');
  const en = document.getElementById('en');
  let useEnglish = false;
  function sync() {
    if (!useEnglish) return;
    if (dub.readyState && Math.abs(v.currentTime - dub.currentTime) > .10) dub.currentTime = v.currentTime;
    dub.playbackRate = v.playbackRate;
  }
  function startDub() {
    if (!useEnglish || v.paused || v.ended) return;
    sync();
    dub.play().catch(error => {
      if (error.name !== 'AbortError' && useEnglish && !v.paused) selectTrack(false);
    });
  }
  function selectTrack(english) {
    useEnglish = english;
    v.muted = english;
    dub.pause();
    dub.volume = v.volume;
    cn.setAttribute('aria-pressed', String(!english));
    en.setAttribute('aria-pressed', String(english));
    if (english) startDub();
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.id;
    v.pause();
    dub.pause();
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    v.poster = root + id + '.jpg';
    v.src = root + id + '.mp4';
    v.setAttribute('aria-label', button.querySelector('strong').textContent + ' with English and Chinese subtitles');
    dub.src = root + id + '.m4a';
    document.getElementById('film').href = v.src;
    if (matchMedia('(max-width: 850px)').matches) v.scrollIntoView({block:'nearest'});
    v.play().catch(() => {});
    startDub();
  }));
  v.addEventListener('playing', startDub);
  for (const name of ['pause', 'waiting', 'seeking', 'ended']) v.addEventListener(name, () => dub.pause());
  v.addEventListener('seeked', () => { sync(); startDub(); });
  v.addEventListener('timeupdate', sync);
  v.addEventListener('ratechange', sync);
  v.addEventListener('volumechange', () => {
    dub.volume = v.volume;
    if (useEnglish && !v.muted) selectTrack(false);
  });
  dub.addEventListener('loadedmetadata', sync);
  cn.addEventListener('click', () => selectTrack(false));
  en.addEventListener('click', () => selectTrack(true));
  const bar = document.getElementById('transport');
  const play = document.getElementById('toggle');
  const seek = document.getElementById('seek');
  const volume = document.getElementById('volume');
  const clock = document.getElementById('clock');
  const stage = document.querySelector('.pika-stage');
  const expand = document.getElementById('expand');
  function timeText(s) {
    const n = Math.max(0, Math.floor(s || 0));
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  }
  function update() {
    const length = Number.isFinite(v.duration) ? v.duration : 0;
    seek.max = length || 1;
    seek.value = v.currentTime;
    clock.textContent = timeText(v.currentTime) + ' / ' + timeText(length);
    play.textContent = v.paused || v.ended ? 'Play' : 'Pause';
  }
  function toggle() {
    if (v.paused) { v.play().catch(() => {}); startDub(); }
    else v.pause();
  }
  play.addEventListener('click',toggle);
  v.addEventListener('click',toggle);
  seek.addEventListener('input', () => { if (Number.isFinite(v.duration)) v.currentTime = Number(seek.value); });
  volume.addEventListener('input', () => { v.volume = Number(volume.value); dub.volume = Number(volume.value); });
  ['loadedmetadata','durationchange','timeupdate','play','pause','ended','emptied'].forEach(event => v.addEventListener(event,update));
  expand.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  });
  document.addEventListener('fullscreenchange', () => {
    expand.textContent = document.fullscreenElement ? 'Exit' : 'Full screen';
  });
  v.controls = false;
  bar.hidden = false;
  update();
})();