const $ = selector => document.querySelector(selector);
const music = $('audio');
const video = $('video');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.title = profile.name;
$('#scene').style.backgroundImage = 'url("' + profile.poster + '")';
for (const key of ['bio', 'status', 'title']) $('#'+key).textContent = profile[key];
$('#username').textContent = profile.name;
$('#avatar').textContent = profile.name.charAt(0);
function artwork(selector, path) {
  if (!path) return;
  const image = new Image();
  image.onload = () => {
    $(selector).style.backgroundImage = 'url("' + image.src + '")';
    $(selector).textContent = '';
  };
  image.src = path;
}
artwork('#avatar', profile.photo);
if (profile.photo) {
  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.href = profile.photo;
  document.head.append(icon);
}
artwork('#cover', profile.cover);
for (const link of document.querySelectorAll('nav a')) {
  link.href = profile[link.ariaLabel.toLowerCase()];
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

const dateFormat = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'long', day:'numeric'});
function clock() {
  const now = new Date();
  $('time').textContent = now.toTimeString().slice(0,5);
  $('#date').textContent = dateFormat.format(now);
}
clock();
setInterval(clock, 1000);

function type(index = 0, length = 0, deleting = false) {
  const phrase = profile.quotes[index];
  if (!phrase) return;
  $('#quote').textContent = reduced ? phrase : phrase.slice(0,length);
  if (reduced) return;
  if (deleting && !length) {
    setTimeout(type, 250, (index+1)%profile.quotes.length);
  } else if (!deleting && length === phrase.length) {
    setTimeout(type, 3800, index, length, true);
  } else {
    setTimeout(type, deleting ? 25 : 64, index, length + (deleting ? -1 : 1), deleting);
  }
}

music.volume = .35;
music.src = profile.song;
function syncMusic() {
  const playing = !music.paused && !music.error;
  $('.player').classList.toggle('playing',playing);
  $('#toggle').textContent = playing ? '❚❚' : '▶';
  $('#toggle').ariaLabel = playing ? 'Pause music' : 'Play music';
}
music.onplaying = music.onpause = syncMusic;
music.onerror = () => {
  $('#title').textContent = 'Audio unavailable';
  syncMusic();
};
$('#toggle').onclick = () => music.paused ? music.play().catch(syncMusic) : music.pause();

function enter(lite) {
  $('#gate').hidden = true;
  document.body.classList.add('enter');
  document.body.classList.toggle('lite',lite);
  if (!lite && profile.video) {
    video.src = profile.video;
    video.play().catch(() => { video.hidden = true; });
  }
  music.play().catch(syncMusic);
  $('#intro').hidden = lite || reduced;
  setTimeout(() => {
    $('#intro').hidden = true;
    $('main').hidden = false;
    type();
  }, lite || reduced ? 0 : 1750);
}
$('#full').onclick = () => enter(false);
$('#welcome').decode().then(() => {
  for (const animation of $('#welcome').getAnimations()) animation.currentTime = 0;
}).catch(() => {});
$('#reset').onclick = () => location.reload();
