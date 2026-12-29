const PHONE = '+12533803226';

const questions = [
  { key: 'Job', ask: 'What do you want done?', answers: [
    ['Polished concrete'],
    ['Garage floor coating'],
    ['Terrazzo'],
    ['Something else', 'Stain, seal, walls, or not sure yet'],
  ]},
  { key: 'Size', ask: 'How big is it?', answers: [
    ['Under 500 sq ft', '2-car garage or smaller'],
    ['500 to 1,500 sq ft', 'Big garage or a few rooms'],
    ['1,500 to 4,000 sq ft', 'Whole house or a shop'],
    ['Over 4,000 sq ft', 'Store or warehouse'],
  ]},
  { key: 'Floor now', ask: "What's on the floor now?", answers: [
    ['New concrete'],
    ['Old bare concrete'],
    ['Paint or epoxy'],
    ['Tile, carpet or wood'],
  ]},
  { key: 'When', ask: 'When do you want it done?', answers: [
    ['As soon as possible'],
    ['In the next 3 months'],
    ['Later than that'],
    ['Just getting prices'],
  ]},
];

const box = document.getElementById('ask');
const picked = [];

function make(tag, props, ...kids) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids);
  return el;
}

function show(i, focus) {
  if (i === questions.length) return showEnd(focus);
  const q = questions[i];
  const title = make('h3', { tabIndex: -1, textContent: q.ask });
  const list = make('div', { className: 'answers' });
  for (const [name, hint] of q.answers) {
    const b = make('button', { type: 'button' }, name);
    if (hint) b.append(make('small', { textContent: hint }));
    b.setAttribute('aria-pressed', picked[i] === name);
    b.onclick = () => {
      picked[i] = name;
      const next = questions.findIndex((_, n) => !picked[n]);
      show(next < 0 ? questions.length : next, true);
    };
    list.append(b);
  }
  box.replaceChildren(make('p', { className: 'step', textContent: `Question ${i + 1} of ${questions.length}` }), title, list);
  if (i > 0) box.append(make('button', { type: 'button', className: 'plain', textContent: 'Go back', onclick: () => show(i - 1, true) }));
  if (focus) title.focus({ preventScroll: true });
}

function showEnd(focus) {
  const text = "Hi Russell, I'd like a quote.\n" + questions.map((q, i) => `${q.key}: ${picked[i]}`).join('\n');
  const title = make('h3', { tabIndex: -1, textContent: 'Send this to Russell' });
  const sum = make('ul', { className: 'sum' });
  questions.forEach((q, i) => {
    const change = make('button', { type: 'button', className: 'plain', textContent: 'Change', onclick: () => show(i, true) });
    change.setAttribute('aria-label', `Change ${q.key.toLowerCase()}`);
    sum.append(make('li', {}, make('span', { textContent: q.key }), picked[i], change));
  });

  const sms = make('a', { className: 'btn big', textContent: 'Text it to Russell', href: `sms:${PHONE}?&body=${encodeURIComponent(text)}` });
  const copy = make('button', { type: 'button', className: 'plain', textContent: 'Copy the message' });
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = "Couldn't copy, please call instead";
    }
  };
  const call = make('a', { href: `tel:${PHONE}`, textContent: 'Call 253-380-3226' });
  const note = make('p', { className: 'note', textContent: 'The button opens a text with your answers filled in. You press send. On a computer, copy the message and text it to 253-380-3226.' });
  box.replaceChildren(title, sum, make('div', { className: 'send' }, sms, copy, call), note);
  if (focus) title.focus({ preventScroll: true });
}

show(0);

// "Get a quote" under a service skips the first question
document.querySelectorAll('[data-pick]').forEach(a => {
  a.addEventListener('click', () => {
    picked[0] = a.dataset.pick;
    const next = questions.findIndex((_, n) => !picked[n]);
    show(next < 0 ? questions.length : next);
  });
});

// phone bar hides while the quote is on screen
const bar = document.querySelector('.bar');
new IntersectionObserver(([e]) => bar.classList.toggle('off', e.isIntersecting), { rootMargin: '0px 0px -35% 0px' })
  .observe(document.getElementById('quote'));

// hero photo drifts and grows a little as you scroll
const hero = document.querySelector('.hero-photo img');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let waiting = false;
function drift() {
  waiting = false;
  if (still.matches) { hero.style.transform = ''; return; }
  const h = hero.parentElement.offsetHeight;
  const p = Math.min(scrollY / h, 1);
  hero.style.transform = `translateY(${-p * h * 0.02}px) scale(${1 + p * 0.12})`;
}
addEventListener('scroll', () => {
  if (!waiting) { waiting = true; requestAnimationFrame(drift); }
}, { passive: true });

// photo viewer
const viewer = document.getElementById('viewer');
const big = viewer.querySelector('img');
const photos = [...document.querySelectorAll('.grid img')];
let at = 0;
function open(i) {
  at = (i + photos.length) % photos.length;
  big.src = photos[at].dataset.full;
  big.alt = photos[at].alt;
  if (!viewer.open) viewer.showModal();
}
photos.forEach((p, i) => { p.parentElement.onclick = () => open(i); });
viewer.querySelector('.prev').onclick = () => open(at - 1);
viewer.querySelector('.next').onclick = () => open(at + 1);
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') open(at - 1);
  if (e.key === 'ArrowRight') open(at + 1);
});
