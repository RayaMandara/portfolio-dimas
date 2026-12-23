const portfolio = {
  history: [
    ['2017', 'Mulai menggunakan Discord'],
    ['2022', 'Memulai karier sebagai staf server Discord'],
    ['2022–2023', 'Mantan staf server Discord Blox Fruit'],
    ['2024', 'Mantan staf server Discord milik YouTuber Uzoth'],
    ['2025', 'Mantan moderator server jual beli akun'],
    ['2026', 'Moderator server Savoir'],
    ['2026', 'Moderator server Ravenville'],
    ['2026', 'Pemilik dan pendiri Euphoria']
  ]
};

document.title = profile.name + ' • Portfolio';
const soundtrack = document.querySelector('#soundtrack');
const musicToggle = document.querySelector('#music-toggle');
soundtrack.volume = .35;
soundtrack.src = profile.song;

function updateMusic() {
  const playing = !soundtrack.paused && !soundtrack.error;
  musicToggle.textContent = playing ? '❚❚' : '▶';
  musicToggle.title = (playing ? 'Jeda' : 'Putar') + ' • ' + profile.title;
  musicToggle.setAttribute('aria-label', musicToggle.title);
}
async function playMusic() {
  try {
    await soundtrack.play();
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      document.addEventListener('click', resumeMusic, true);
      document.addEventListener('keydown', resumeMusic, true);
    }
    updateMusic();
  }
}
function resumeMusic(event) {
  if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
  document.removeEventListener('click', resumeMusic, true);
  document.removeEventListener('keydown', resumeMusic, true);
  if (!musicToggle.contains(event.target)) playMusic();
}
soundtrack.addEventListener('playing', updateMusic);
soundtrack.addEventListener('pause', updateMusic);
soundtrack.addEventListener('error', () => {
  musicToggle.disabled = true;
  musicToggle.title = 'Audio tidak tersedia';
  musicToggle.setAttribute('aria-label', musicToggle.title);
});
musicToggle.onclick = () => soundtrack.paused ? playMusic() : soundtrack.pause();
updateMusic();
playMusic();
document.querySelectorAll('[data-name]').forEach(el => el.textContent = profile.name);
const greeting = document.querySelector('#about h1');
const message = greeting.textContent;
greeting.setAttribute('aria-label', message);
const typed = document.createElement('span');
typed.setAttribute('aria-hidden', 'true');
greeting.replaceChildren(typed);
const characters = Array.from(message);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let typingTimer;
function typeGreeting(length = 0, deleting = false) {
  clearTimeout(typingTimer);
  if (motion.matches) {
    typed.textContent = message;
    return;
  }
  typed.textContent = characters.slice(0, length).join('');
  if (length === characters.length) deleting = true;
  if (length === 0) deleting = false;
  const delay = length === characters.length ? 2000 : length === 0 ? 350 : deleting ? 55 : 105;
  typingTimer = setTimeout(typeGreeting, delay, length + (deleting ? -1 : 1), deleting);
}
async function showIntro() {
  const splash = document.querySelector('#splash');
  const logo = splash.querySelector('img');
  try {
    if (motion.matches) return;
    await logo.decode();
    if (motion.matches) return;
    splash.classList.add('ready');
    await Promise.allSettled(logo.getAnimations().map(animation => animation.finished));
  } catch {
    // A missing logo must not block the portfolio.
  } finally {
    splash.remove();
    typeGreeting();
    motion.addEventListener('change', () => typeGreeting());
  }
}
showIntro();
document.querySelector('#photo').src = profile.photo;
const icon = document.createElement('link');
icon.rel = 'icon';
icon.href = profile.photo;
document.head.append(icon);
document.querySelector('#bio').textContent = profile.bio;
for (const [when, description] of portfolio.history) {
  const item = document.createElement('li');
  const label = document.createElement('b');
  label.textContent = when;
  item.append(label, description);
  document.querySelector('#timeline').append(item);
}
for (const link of document.querySelectorAll('[data-key]')) {
  link.href = profile[link.dataset.key];
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const front = document.createElement('span');
  front.className = 'front';
  front.append(...link.childNodes);
  const back = document.createElement('span');
  back.className = 'reverse';
  back.setAttribute('aria-hidden', 'true');
  const mascot = document.querySelector('.project .cool').cloneNode(true);
  back.append(mascot, front.querySelector('svg').cloneNode(true), front.lastChild.cloneNode());
  link.append(front, back);
}
const links = [...document.querySelectorAll('nav a')];
function markSection() {
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = bottom ? links.at(-1) : links.filter(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .45
  ).pop() || links[0];
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', markSection, {passive:true});
addEventListener('resize', markSection);
markSection();
