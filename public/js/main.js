document.getElementById('year').textContent = new Date().getFullYear();

/* ---------------- Mobile nav ---------------- */
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

/* Highlight active nav link on scroll */
const sections = ['home', 'about', 'services', 'gallery', 'contact'].map(id => document.getElementById(id));
const navLinks = document.querySelectorAll('.menu a[href^="#"]');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => s && observer.observe(s));

/* ---------------- Hero carousel ---------------- */
const heroImages = [
  'images/hero-1.jpg',
  'images/hero-2.jpg',
  'images/hero-3.jpg',
  'images/hero-4.jpg',
  'images/hero-5.jpg',
  'images/hero-6.jpg',
  'images/hero-7.jpg'
];
const slidesWrap = document.getElementById('heroSlides');
heroImages.forEach((src, i) => {
  const div = document.createElement('div');
  div.className = 'hero-slide' + (i === 0 ? ' active' : '');
  div.style.backgroundImage = `url(${src})`;
  slidesWrap.appendChild(div);
});
const slideEls = slidesWrap.querySelectorAll('.hero-slide');
let current = 0;
const SLIDE_MS = 5500;
let timer = null;
const bar = document.getElementById('heroProgressBar');

function goTo(index) {
  slideEls[current].classList.remove('active');
  current = (index + slideEls.length) % slideEls.length;
  slideEls[current].classList.add('active');
  restartProgress();
}
function next() { goTo(current + 1); }
function prev() { goTo(current - 1); }

function restartProgress() {
  bar.style.transition = 'none';
  bar.style.width = '0%';
  // force reflow so the transition restarts cleanly
  void bar.offsetWidth;
  bar.style.transition = `width ${SLIDE_MS}ms linear`;
  bar.style.width = '100%';
  clearTimeout(timer);
  timer = setTimeout(next, SLIDE_MS);
}

document.getElementById('nextSlide').addEventListener('click', next);
document.getElementById('prevSlide').addEventListener('click', prev);
restartProgress();

/* ---------------- Services ---------------- */
const SERVICES = [
  {
    title: 'Kositja e Barit',
    img: 'images/service-mowing.jpg',
    short: 'Kositja e barit është e nevojshme si gjithnjë. Në një mirëmbajtje përfshihet edhe kositja e barit, pastaj vazhdojnë ato mujore, vjetore sipas kerkeses së klientit.',
    full: 'Kositja e barit është e nevojshme si gjithnjë. Në një mirëmbajtje përfshihet edhe kositja e barit, pastaj vazhdojnë ato mujore, vjetore sipas kërkesës së klientit. Me paisje moderne dhe ekip me përvojë, sigurojmë një lëndinë të pastër dhe të njëtrajtshme gjatë gjithë sezonit.'
  },
  {
    title: 'Prerja e Gardheve',
    img: 'images/service-hedges.jpg',
    short: 'Prerja e gardheve, selvijave dhe cfardo lloj bime. Me punën e mire dhe paisjet me kualitative rezultati eshte i mahnitshem.',
    full: 'Prerja e gardheve, selvijave dhe çfarëdo lloj bime. Me punën e mirë dhe pajisjet cilësore, rezultati është i mahnitshëm. Bëjmë forma sipas dëshirës dhe tyre, ushqmim dhe gjithashtu edhe mbjelljen e tyre, ushqimin dhe nevojshme dhe rregullimin sipas stinës.'
  },
  {
    title: 'Gur Dekorativ',
    img: 'images/service-stone.jpg',
    short: 'Bëjmë vendosjen e gurëve dekorativ si dhe heqjen e atyre të mëparshëm. Gurë dekorativ të cdo lloj madhësie.',
    full: 'Bëjmë vendosjen e gurëve dekorativë si dhe heqjen e atyre të mëparshëm. Gurë dekorativë të çdo lloj madhësie dhe ngjyre sipas dëshirës së klientit. Me çmime shumë të arsyeshme dhe kualitet të materialeve, kthejmë çdo oborr në një hapësirë të bukur dhe të mirëmbajtur.'
  }
];

function serviceCard(s, withReadMore) {
  return `
    <div class="service-card">
      <div class="thumb"><img src="${s.img}" alt="${s.title}" loading="lazy"></div>
      <div class="body">
        <h4>${s.title}</h4>
        <p>${withReadMore ? s.short : s.full}</p>
        ${withReadMore ? '<a href="#services" class="read-more">READ MORE ></a>' : ''}
      </div>
    </div>`;
}

document.getElementById('servicePreview').innerHTML = SERVICES.map(s => serviceCard(s, true)).join('');
document.getElementById('servicesFull').innerHTML = SERVICES.map(s => serviceCard(s, false)).join('');

/* ---------------- Gallery (loaded from the backend) ---------------- */
async function loadGallery() {
  const grid = document.getElementById('galleryGrid');
  try {
    const res = await fetch('/api/gallery');
    if (!res.ok) throw new Error('Network response was not ok');
    const items = await res.json();

    if (!items.length) {
      grid.innerHTML = '<div class="gallery-empty">Ende nuk ka foto në galeri.</div>';
      return;
    }

    grid.innerHTML = items.map(item => `
      <div class="gallery-item">
        <img src="/${item.path}" alt="${item.caption || 'Alushaj Garden'}" loading="lazy">
        ${item.caption ? `<div class="cap">${item.caption}</div>` : ''}
      </div>
    `).join('');
  } catch (err) {
    grid.innerHTML = '<div class="gallery-error">Galeria nuk mund të ngarkohet tani. Kontrolloni që backend-i (server.js) është duke u ekzekutuar.</div>';
  }
}
loadGallery();
