{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Phone menu
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // Header line, and the engraved seals turn with the scroll
  let queued = false;
  const onScroll = () => { queued = false; $('header').classList.toggle('on', scrollY > 8); if (!calm) document.documentElement.style.setProperty('--turn', scrollY / 14 + 'deg'); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Moving strip can be paused
  const strip = $('.strip');
  if (strip) $('button', strip).addEventListener('click', e => { e.target.textContent = strip.classList.toggle('still') ? 'Play' : 'Pause'; });

  // Testimonials: choose a school, or use the arrow keys
  const tabs = $$('[role=tab]');
  const pick = (i, focus) => tabs.forEach((t, n) => {
    const on = n === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus();
    document.getElementById(t.getAttribute('aria-controls')).inert = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } });
  });

  if (!calm) {
    // Portrait follows the pointer very slightly
    const photo = $('.photo');
    if (photo && matchMedia('(hover: hover)').matches) $('.hero').addEventListener('pointermove', e => {
      const b = $('.hero').getBoundingClientRect();
      photo.style.setProperty('--px', ((e.clientX - b.left) / b.width - .5) * -14 + 'px');
      photo.style.setProperty('--py', ((e.clientY - b.top) / b.height - .5) * -10 + 'px');
    });

    // Content below the fold rises in once
    const count = el => { const end = +el.dataset.count, start = performance.now();
      const step = t => { const p = Math.min((t - start) / 1400, 1); el.textContent = Math.round(end * (1 - (1 - p) ** 4)) + 'k+'; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const seen = new IntersectionObserver(list => list.forEach(({ isIntersecting, target: el }) => {
      if (!isIntersecting) return; seen.unobserve(el);
      el.classList.add('risen'); el.classList.remove('rise');
      setTimeout(() => el.classList.remove('risen'), 1500);
      const n = $('[data-count]', el); if (n) count(n);
    }), { rootMargin: '0px 0px -7% 0px' });
    $$('main .band .two > *, main .plate, .facts > div, .across > li, .voices > *, .voice > *').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight || (location.hash && location.hash === '#' + el.closest('section').id)) return;
      el.style.setProperty('--d', [...el.parentElement.children].indexOf(el) * .1 + 's'); el.classList.add('rise'); seen.observe(el);
    });

    // One conversation: the pieces of content appear one by one
    const made = $('.yield');
    if (made) { $$('li', made).forEach((li, i) => li.style.setProperty('--i', i)); made.classList.add('wait');
      const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { io.disconnect(); made.classList.remove('wait'); setTimeout(() => made.classList.add('done'), 1600); } }, { threshold: .25 }); io.observe(made); }
  }

  // The contact form writes an email in the visitor's own mail app: free, no form service.
  const form = $('#enquiry');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value;
    location.href = 'mailto:jay@jaythakkarshow.co.uk?subject=' + encodeURIComponent('Enquiry: ' + v('topic')) +
      '&body=' + encodeURIComponent(v('message') + '\n\n' + v('name') + '\n' + v('email'));
    $('#status').textContent = 'Your email app should now be open with the message ready to send. If not, write to jay@jaythakkarshow.co.uk.';
  });
}
