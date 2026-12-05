(() => {
  const root = document.documentElement;
  const $ = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];
  const saved = JSON.parse(localStorage.getItem('ahmedPortfolioPrefs') || '{}');
  if (saved.theme === 'light') root.classList.remove('dark');
  if (saved.theme === 'dark' || !saved.theme) root.classList.add('dark');
  if (saved.color) root.style.setProperty('--accent', saved.color);
  if (saved.font) root.style.setProperty('--font', `'${saved.font}', sans-serif`);

  const savePrefs = (patch) => {
    const current = JSON.parse(localStorage.getItem('ahmedPortfolioPrefs') || '{}');
    localStorage.setItem('ahmedPortfolioPrefs', JSON.stringify({...current, ...patch}));
  };

  $('#themeToggle').addEventListener('click', () => {
    root.classList.toggle('dark');
    const theme = root.classList.contains('dark') ? 'dark' : 'light';
    savePrefs({theme});
    $('.toggle-dot').textContent = theme === 'dark' ? '☾' : '☀';
  });
  $('.toggle-dot').textContent = root.classList.contains('dark') ? '☾' : '☀';

  $('#menuToggle').addEventListener('click', () => $('#mainNav').classList.toggle('open'));
  $$('.nav-link').forEach(a => a.addEventListener('click', () => $('#mainNav').classList.remove('open')));

  const sections = $$('main section[id]');
  const navLinks = $$('.nav-link');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, {rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(section => observer.observe(section));

  $$('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    $$('.project-card').forEach(card => {
      card.hidden = !(filter === 'all' || card.dataset.category === filter);
    });
  }));

  const panel = $('#settingsPanel'), overlay = $('#settingsOverlay');
  const openPanel = () => {panel.classList.add('open'); overlay.classList.add('open');};
  const closePanel = () => {panel.classList.remove('open'); overlay.classList.remove('open');};
  $('#settingsToggle').addEventListener('click', openPanel);
  $('#settingsClose').addEventListener('click', closePanel);
  overlay.addEventListener('click', closePanel);
  $$('.font-options button').forEach(btn => btn.addEventListener('click', () => {
    root.style.setProperty('--font', `'${btn.dataset.font}', sans-serif`);
    savePrefs({font:btn.dataset.font});
  }));
  $$('.color-options button').forEach(btn => btn.addEventListener('click', () => {
    root.style.setProperty('--accent', btn.dataset.color);
    savePrefs({color:btn.dataset.color});
  }));
  $('#resetSettings').addEventListener('click', () => {
    root.classList.add('dark'); root.style.removeProperty('--accent'); root.style.removeProperty('--font');
    localStorage.removeItem('ahmedPortfolioPrefs'); $('.toggle-dot').textContent='☾';
  });

  const backTop = $('#backTop');
  window.addEventListener('scroll', () => backTop.classList.toggle('visible', window.scrollY > 300), {passive:true});
  backTop.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

  const track = $('#testimonialTrack');
const cards = $$('.testimonial-card', track);
const dots = $('#carouselDots');

let index = 0;
let timer;

const visibleCount = () =>
  window.innerWidth <= 700 ? 1 :
  window.innerWidth <= 900 ? 2 : 3;

const maxIndex = () =>
  Math.max(0, cards.length - visibleCount());

const renderCarousel = () => {
  if (!cards.length) return;

  index = Math.min(index, maxIndex());

  const firstCard = cards[0].getBoundingClientRect();
  const currentCard = cards[index].getBoundingClientRect();

  const distance = currentCard.left - firstCard.left;

  track.style.transform = `translateX(${-distance}px)`;

  $$('#carouselDots button').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
};

const makeDots = () => {
  dots.innerHTML = '';

  for (let i = 0; i <= maxIndex(); i++) {
    const button = document.createElement('button');

    button.setAttribute('aria-label', `الشريحة ${i + 1}`);

    button.addEventListener('click', () => {
      index = i;
      renderCarousel();
      restartTimer();
    });

    dots.append(button);
  }

  renderCarousel();
};

const next = () => {
  index = index >= maxIndex() ? 0 : index + 1;
  renderCarousel();
};

const prev = () => {
  index = index <= 0 ? maxIndex() : index - 1;
  renderCarousel();
};

$('#nextTestimonial').addEventListener('click', () => {
  next();
  restartTimer();
});

$('#prevTestimonial').addEventListener('click', () => {
  prev();
  restartTimer();
});

function restartTimer() {
  clearInterval(timer);
  timer = setInterval(next, 6000);
}

makeDots();
restartTimer();

window.addEventListener('resize', makeDots);

  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    $('#formNote').textContent = 'تم التحقق من البيانات بنجاح. هذا نموذج واجهة فقط ولم يتم إرسال بريد إلكتروني.';
    $('#formNote').classList.add('success-note');
    e.currentTarget.reset();
  });
})();