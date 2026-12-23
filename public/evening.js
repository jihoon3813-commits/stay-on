// The film belongs only to the first scene of Signature.
(() => {
  const hero = document.getElementById('home');
  const film = document.getElementById('lounge-film');
  const toggle = hero.querySelector('.film-toggle');
  const portrait = matchMedia('(max-width:720px)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const connection = navigator.connection;
  let wantsPlay = !reduce.matches && !connection?.saveData;
  let visible = false;
  let failed = false;
  let request = 0;
  film.muted = true;
  function display() {
    const playing = !film.paused && !film.ended;
    const label = playing ? '배경 영상 일시정지' : '배경 영상 재생';
    toggle.hidden = failed || hero.dataset.scene !== '0';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.classList.toggle('running', playing);
  }
  function update() {
    const attempt = ++request;
    const url = portrait.matches ? 'media/evening-portrait.mp4' : 'media/evening.mp4';
    const changed = url !== film.getAttribute('src');
    if (changed) {
      film.classList.remove('has-frame');
      failed = false;
    }
    if (!visible || !wantsPlay || document.hidden || hero.dataset.scene !== '0' || failed) {
      film.pause();
      display();
      return;
    }
    if (changed) film.src = url;
    film.play().catch(error => {
      if (attempt !== request || error.name === 'AbortError') return;
      // A browser may require a tap in battery-saving mode.
      if (error.name === 'NotAllowedError') wantsPlay = false;
      else failed = true;
      display();
    });
    display();
  }
  film.addEventListener('playing', () => {
    film.classList.add('has-frame');
    display();
  });
  film.addEventListener('pause', display);
  film.addEventListener('error', () => {
    failed = true;
    film.classList.remove('has-frame');
    display();
  });
  toggle.addEventListener('click', () => {
    wantsPlay = film.paused;
    update();
  });
  new MutationObserver(update).observe(hero, {attributes: true, attributeFilter: ['data-scene']});
  document.addEventListener('visibilitychange', update);
  portrait.addEventListener('change', update);
  function preference() {
    wantsPlay = !reduce.matches && !connection?.saveData;
    update();
  }
  reduce.addEventListener('change', preference);
  connection?.addEventListener('change', () => {if (connection.saveData) preference()});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(hero);
  } else {
    visible = true;
    update();
  }
})();
