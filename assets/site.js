
const menu = document.querySelector('.mobile-toggle');
const nav = document.querySelector('.greedy-nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    menu.click();
    menu.focus();
  }
});

// Retry muted playback when a background tab becomes visible again.
function playDemos() {
  if (document.hidden) return;
  for (const video of document.querySelectorAll('video[autoplay]')) {
    video.muted = true;
    video.play().catch(() => {
      // The browser may defer playback until the next user interaction.
    });
  }
}
document.addEventListener('visibilitychange', playDemos);
document.addEventListener('pointerdown', playDemos, { once: true });
playDemos();
