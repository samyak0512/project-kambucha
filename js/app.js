/* KOMBUCHA — The Hidden Chapter
 * Replace the media paths in CHAPTERS with your own clips and audio.
 * The printed image target must be compiled to assets/targets/target.mind.
 */
const CHAPTERS = [
  {
    title: 'The little hellos',
    caption: 'A familiar face on the other side of the screen. Some of our sweetest moments begin with a call.',
    video: 'assets/videos/01-the-little-hellos.mp4',
    poster: 'assets/images/posters/01-the-little-hellos.jpg',
    audio: null
  },
  {
    title: 'Out together',
    caption: 'A night out, a little wandering, and another memory that belongs to us.',
    video: 'assets/videos/02-out-together.mp4',
    poster: 'assets/images/posters/02-out-together.jpg',
    audio: null
  },
  {
    title: 'Close to home',
    caption: 'The soft, silly, affectionate moments that make our little universe ours.',
    video: 'assets/videos/03-close-to-home.mp4',
    poster: 'assets/images/posters/03-close-to-home.jpg',
    audio: null
  },
  {
    title: 'The little details',
    caption: 'A tiny close-up, a familiar smile, and all the details I never want to forget.',
    video: 'assets/videos/04-the-little-details.mp4',
    poster: 'assets/images/posters/04-the-little-details.jpg',
    audio: null
  }
];

const $ = (id) => document.getElementById(id);
const intro = $('intro-screen');
const arScreen = $('ar-screen');
const scene = $('ar-scene');
const target = $('image-target');
const video = $('chapter-video');
const audio = $('chapter-audio');
let current = 0;
let tracking = false;
let journeyStarted = false;
let cameraStarted = false;
let isPlaying = false;
let audioEnabled = false;
let mindar = null;

function setVisible(el, visible) { el.classList.toggle('hidden', !visible); }
function updateChapter() {
  const item = CHAPTERS[current];
  $('chapter-count').textContent = `CHAPTER ${String(current + 1).padStart(2, '0')} / ${String(CHAPTERS.length).padStart(2, '0')}`;
  $('chapter-title').textContent = item.title;
  $('chapter-caption').textContent = item.caption;
  $('progress-fill').style.width = `${((current + 1) / CHAPTERS.length) * 100}%`;
  $('chapter-dots').querySelectorAll('button').forEach((dot, i) => dot.classList.toggle('active', i === current));
  $('sound-label').textContent = audioEnabled ? 'SOUND ON' : 'SOUND OFF';
  $('sound-toggle').textContent = audioEnabled ? '♫ Sound on · tap to mute' : '♫ Turn the sound on';
}

function buildDots() {
  const host = $('chapter-dots');
  CHAPTERS.forEach((chapter, i) => {
    const dot = document.createElement('button');
    dot.type = 'button'; dot.setAttribute('aria-label', `Go to chapter ${i + 1}`);
    dot.addEventListener('click', () => loadChapter(i, true));
    host.appendChild(dot);
  });
}

function setMediaSource(element, src) {
  element.pause();
  element.src = src;
  element.load();
}

async function loadChapter(index, autoplay = false) {
  current = (index + CHAPTERS.length) % CHAPTERS.length;
  const item = CHAPTERS[current];
  updateChapter();
  setMediaSource(video, item.video);
  if (item.poster) video.poster = item.poster;
  if (item.audio) setMediaSource(audio, item.audio); else { audio.pause(); audio.removeAttribute('src'); audio.load(); }
  video.muted = !audioEnabled; // Sound is enabled only after a clear user gesture.
  isPlaying = false;
  $('play-pause').textContent = 'Play memory';
  if (autoplay) await playCurrent();
}

async function playCurrent() {
  try {
    await video.play();
    isPlaying = true;
    $('play-pause').textContent = 'Pause memory';
    if (audioEnabled && CHAPTERS[current].audio) {
      video.muted = true;
      try { await audio.play(); } catch (err) { console.warn('Chapter music could not start:', err); }
    } else { video.muted = !audioEnabled; }
  } catch (err) {
    isPlaying = false;
    $('play-pause').textContent = 'Tap to play';
    console.warn('Video playback needs a tap or a valid media file:', err);
  }
}

function pauseCurrent() {
  video.pause(); audio.pause(); isPlaying = false; $('play-pause').textContent = 'Play memory';
}

async function startCamera() {
  intro.classList.add('hidden');
  arScreen.classList.remove('hidden');
  scene.classList.add('scene-active');
  $('camera-error').classList.add('hidden');
  $('camera-hint').classList.remove('hidden');
  try {
    // mindar-image starts the camera only after this explicit user action.
    if (!scene.hasLoaded) await new Promise((resolve) => scene.addEventListener('loaded', resolve, { once: true }));
    if (!mindar) mindar = scene.systems['mindar-image'];
    await mindar.start();
    cameraStarted = true;
  } catch (err) {
    console.error(err);
    $('error-message').textContent = 'Please allow camera access and make sure the page is opened over HTTPS. If the target file is missing, add target.mind as described in the project guide.';
    $('camera-error').classList.remove('hidden');
  }
}

async function stopCamera() {
  pauseCurrent();
  audioEnabled = false;
  if (cameraStarted && mindar) {
    try { await mindar.stop(); } catch (err) { console.warn(err); }
  }
  cameraStarted = false; tracking = false; journeyStarted = false;
  $('ar-controls').classList.remove('active');
  $('start-overlay').classList.add('hidden');
  $('detected-toast').classList.add('hidden');
  arScreen.classList.add('hidden'); scene.classList.remove('scene-active'); intro.classList.remove('hidden');
}

function onTargetFound() {
  tracking = true;
  $('camera-hint').classList.add('hidden');
  $('detected-toast').classList.remove('hidden');
  if (!journeyStarted) $('start-overlay').classList.remove('hidden');
}
function onTargetLost() {
  tracking = false;
  $('detected-toast').classList.add('hidden');
  if (!journeyStarted) $('start-overlay').classList.add('hidden');
  else pauseCurrent();
}

target.addEventListener('targetFound', onTargetFound);
target.addEventListener('targetLost', onTargetLost);
$('open-camera').addEventListener('click', startCamera);
$('close-camera').addEventListener('click', stopCamera);
$('retry-camera').addEventListener('click', startCamera);
$('start-journey').addEventListener('click', async () => {
  journeyStarted = true;
  audioEnabled = true;
  $('start-overlay').classList.add('hidden');
  $('ar-controls').classList.add('active');
  await loadChapter(0, true);
});
$('play-pause').addEventListener('click', () => isPlaying ? pauseCurrent() : playCurrent());
$('prev-chapter').addEventListener('click', () => loadChapter(current - 1, true));
$('next-chapter').addEventListener('click', () => loadChapter(current + 1, true));
$('sound-toggle').addEventListener('click', async () => {
  audioEnabled = !audioEnabled;
  updateChapter();
  if (audioEnabled && isPlaying) {
    if (CHAPTERS[current].audio) {
      video.muted = true;
      try { await audio.play(); } catch (err) { console.warn('Tap again to enable chapter music:', err); }
    } else { video.muted = false; }
  } else { audio.pause(); video.muted = true; }
});
video.addEventListener('ended', () => {
  // Move to the next chapter automatically; chapter audio follows the selected clip.
  if (current < CHAPTERS.length - 1) loadChapter(current + 1, true);
  else { pauseCurrent(); $('chapter-caption').textContent = 'Nine months down. So many chapters to go. ♥'; $('chapter-title').textContent = 'To be continued…'; }
});
video.addEventListener('timeupdate', () => {
  if (video.duration && Number.isFinite(video.duration)) {
    const base = ((current + video.currentTime / video.duration) / CHAPTERS.length) * 100;
    $('progress-fill').style.width = `${base}%`;
  }
});

buildDots();
updateChapter();
