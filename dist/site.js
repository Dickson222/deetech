const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.documentElement.classList.add('js');

const menuButton = $('header button');
const navigation = $('#nav');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    navigation.classList.toggle('open', !expanded);
  });

  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) {
      menuButton.setAttribute('aria-expanded', 'false');
      navigation.classList.remove('open');
    }
  });
}

const revealItems = $$('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      $$('.grid > *, .chips > *, .ticks > *, form > *', entry.target).forEach((item, index) => {
        item.style.setProperty('--reveal-index', index);
      });
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -64px', threshold: 0.08 });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('in'));
}

$$('.filter').forEach(button => {
  button.addEventListener('click', () => {
    $$('.filter').forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    $$('.project').forEach(project => {
      project.hidden = button.dataset.f !== 'All' && project.dataset.type !== button.dataset.f;
    });
  });
});

const interest = $('#interest');
const requestedInterest = new URLSearchParams(location.search).get('interest');
if (interest && requestedInterest) interest.value = requestedInterest;

const form = $('form');
if (form) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const status = $('#status');
    const submitButton = $('button[type="submit"], button:not([type])', form);
    if (!status || !submitButton) return;

    submitButton.disabled = true;
    status.className = '';
    status.textContent = 'Sending…';

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form))
      });
      if (!response.ok) throw new Error(`Enquiry submission failed (${response.status}).`);
      form.reset();
      status.className = 'ok';
      status.textContent = 'Thank you. Your enquiry has been sent.';
    } catch (error) {
      status.className = 'err';
      status.textContent = 'Your enquiry wasn’t sent. Please check your connection and try again.';
    } finally {
      submitButton.disabled = false;
    }
  });
}

const rotatingWord = $('[data-words]');
if (rotatingWord && !reduceMotion.matches) {
  const words = rotatingWord.dataset.words.split(',');
  let wordIndex = 0;
  let rotationTimer;

  const rotateWord = () => {
    if (document.hidden) return;
    rotatingWord.classList.add('is-changing');
    window.setTimeout(() => {
      wordIndex = (wordIndex + 1) % words.length;
      rotatingWord.textContent = words[wordIndex];
      rotatingWord.classList.remove('is-changing');
    }, 250);
  };

  const startRotation = () => {
    window.clearInterval(rotationTimer);
    rotationTimer = window.setInterval(rotateWord, 3400);
  };

  document.addEventListener('visibilitychange', startRotation);
  startRotation();
}

if (!reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
  $$('.btn').forEach(button => {
    button.addEventListener('pointermove', event => {
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * 0.08;
      const y = (event.clientY - bounds.top - bounds.height / 2) * 0.08;
      button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  });

  const parallax = $('[data-parallax]');
  if (parallax) {
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const updateParallax = () => {
      const scrollY = Math.min(window.scrollY, 500);
      parallax.style.setProperty('--parallax-x', `${pointerX}px`);
      parallax.style.setProperty('--parallax-y', `${pointerY + scrollY * 0.025}px`);
      frame = 0;
    };

    window.addEventListener('pointermove', event => {
      const bounds = parallax.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 10;
      if (!frame) frame = requestAnimationFrame(updateParallax);
    }, { passive: true });

    window.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(updateParallax);
    }, { passive: true });
  }
}
