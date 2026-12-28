// Each pair of images was rendered with the same Swapera camera code.
const cameras = [
  { film: 'Sunset Gold', code: 'RBJQZ-97MBC', body: 'Marigold disposable with a smiley sticker', date: true },
  { film: 'Pacific Blue', code: 'RBVX7-KLWZ3', body: 'Sky blue analog camera with a lightning bolt' },
  { film: 'Rose Haze', code: 'RCKCP-HNLYW', body: 'Blush disposable with a flower', effect: 'four frames', date: true },
  { film: 'Silver Noir', code: 'RCWRQ-TFFYD', body: 'Black pro camera with a ghost' },
  { film: 'Pine Chrome', code: 'RDB9G-6HRGM', body: 'Seafoam analog camera in a leather half case', date: true },
  { film: 'Cine Night', code: 'RDZMR-N3MHQ', body: 'Lavender disposable with a heart', effect: 'prism', date: true },
  { name: 'Pocket 110', film: 'Tiger 200', code: 'MC9JB-ZZ5XF', body: 'Graphite Pocket 110 camera with Tiger 200 film' },
  { film: 'Cherry Soda', code: 'RFP9P-KP4JC', body: 'Vermilion disposable with cherries', date: true }
];

const gallery = document.querySelector('#cameras');
const desk = document.querySelector('.desk');
const photo = document.querySelector('#photo');
const camera = document.querySelector('#camera');
const viewer = document.querySelector('dialog');
const caption = document.querySelector('figcaption');
const stamp = document.querySelector('#date');
const copy = document.querySelector('#copy');
const message = document.querySelector('#status');
const pad = n => String(n).padStart(2, '0');
const now = new Date();
stamp.textContent = '’' + [now.getFullYear() % 100, now.getMonth() + 1, now.getDate()].map(pad).join(' ');
let current = 0;
let timeout;

const buttons = cameras.map(({ film, name, code }, index) => {
  const button = document.createElement('button');
  const thumbnail = new Image();
  thumbnail.src = 'assets/camera-' + index + '.webp?v=' + code + '&film=' + encodeURIComponent(film);
  thumbnail.alt = '';
  button.append(thumbnail, name ?? film);
  button.setAttribute('aria-pressed', index === current);
  button.addEventListener('click', () => select(index));
  gallery.append(button);
  return button;
});

function select(index) {
  if (current === index) return;
  buttons[current].setAttribute('aria-pressed', false);
  current = index;
  buttons[index].setAttribute('aria-pressed', true);
  const { film, name, body, code, date, effect } = cameras[index];
  camera.src = buttons[index].firstChild.src;
  camera.alt = body;
  photo.src = 'assets/film-' + index + '.webp?v=' + code;
  photo.alt = 'A red coupe by the ocean, shot with ' + film + (effect ? ' (' + effect + ')' : '');
  stamp.hidden = !date;
  caption.textContent = name ?? film;
  document.querySelector('#count').textContent = pad(index + 1) + ' / ' + pad(cameras.length);
  copy.firstElementChild.textContent = code;
  copy.setAttribute('aria-label', 'Copy camera code ' + code);
  announce(film + ' · ' + body);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    camera.animate([{ transform: 'translate(-4%, 4%) rotate(-7deg)', opacity: 0.6 }, {}], { duration: 330, easing: 'ease-out' });
    desk.querySelector('figure').animate([{ transform: 'translateY(-5%) rotate(5deg)', opacity: 0.5 }, {}], { duration: 260, easing: 'ease-out' });
  }
}

function announce(text, visible = false) {
  clearTimeout(timeout);
  message.classList.toggle('visible', visible);
  message.textContent = text;
  if (visible) timeout = setTimeout(() => message.classList.remove('visible'), 3200);
}

document.querySelector('#shuffle').addEventListener('click', () => {
  const step = 1 + Math.floor(Math.random() * (cameras.length - 1));
  select((current + step) % cameras.length);
});

copy.addEventListener('click', async () => {
  const code = cameras[current].code;
  try {
    await navigator.clipboard.writeText(code);
    announce('Copied! Paste in Swapera under Enter code.', true);
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(copy.firstElementChild);
    announce('Select Copy, then paste in Swapera.', true);
  }
});

document.querySelector('#enlarge').addEventListener('click', () => {
  const { film, name, effect } = cameras[current];
  const full = photo.cloneNode();
  const date = stamp.cloneNode(true);
  full.removeAttribute('id');
  date.removeAttribute('id');
  viewer.querySelector('.detail').replaceChildren(full, date);
  viewer.querySelector('p').textContent = [name, film, effect].filter(Boolean).join(' · ');
  viewer.showModal();
});

viewer.addEventListener('click', event => {
  if (event.target === viewer || event.target.closest('.detail')) viewer.close();
});

function selectLinkedCamera() {
  const index = cameras.findIndex(camera => camera.code === location.hash.slice(1));
  if (index >= 0) select(index);
}
window.addEventListener('hashchange', selectLinkedCamera);
selectLinkedCamera();
