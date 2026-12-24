
import './anush-universe-2-space.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const header = $('#site-header');
const nav = $('#main-nav');
const menuToggle = $('#menu-toggle');
const mobileBreakpoint = window.matchMedia('(max-width: 700px)');

function closeMobileMenu() {
  nav?.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation');
}

menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');

  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute(
    'aria-label',
    isOpen ? 'Close navigation' : 'Open navigation'
  );
});

$$('.nav-link').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

window.addEventListener('resize', () => {
  if (!mobileBreakpoint.matches) closeMobileMenu();
});

window.addEventListener(
  'scroll',
  () => header?.classList.toggle('scrolled', window.scrollY > 20),
  { passive: true }
);


// ==========================================
// ACTIVE NAVIGATION
// ==========================================

const pageSections = $$('[data-page]');

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    const sectionId = visible.target.id;

    $$('.nav-link').forEach(link => {
      link.classList.toggle(
        'is-active',
        link.dataset.section === sectionId
      );
    });
  }, {
    rootMargin: '-25% 0px -55% 0px',
    threshold: [0, .15, .35, .55]
  });

  pageSections.forEach(section => sectionObserver.observe(section));
}


// ==========================================
// UNIVERSE SCREEN
// ==========================================

const universeScreen = $('#universe-screen');

const openUniverseButtons = [
  $('#open-universe-top'),
  $('#open-universe-hero'),
  ...$$('[data-open-universe]')
].filter(Boolean);

const exitUniverseButton = $('#exit-universe');

let universeOpen = false;

function openUniverse() {
  if (!universeScreen || universeOpen) return;

  universeOpen = true;

  universeScreen.inert = false;
  universeScreen.setAttribute('aria-hidden', 'false');
  universeScreen.classList.add('is-open');

  document.body.classList.add('no-scroll');

  window.dispatchEvent(new CustomEvent('universe:enter'));

  exitUniverseButton?.focus({ preventScroll: true });
}

function closeUniverse() {
  if (!universeScreen || !universeOpen) return;

  universeOpen = false;

  universeScreen.classList.remove('is-open');
  universeScreen.setAttribute('aria-hidden', 'true');
  universeScreen.inert = true;

  document.body.classList.remove('no-scroll');

  window.dispatchEvent(new CustomEvent('universe:exit'));

  $('#open-universe-hero')?.focus({ preventScroll: true });
}

openUniverseButtons.forEach(button => {
  button.addEventListener('click', openUniverse);
});

exitUniverseButton?.addEventListener('click', closeUniverse);

window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && universeOpen) {
    closeUniverse();
  }
});


// ==========================================
// PLANET INFORMATION
// ==========================================

const infoPanel = $('#universe-info-panel');

$('#universe-info-close')?.addEventListener('click', () => {
  infoPanel?.classList.remove('is-visible');
});

window.addEventListener('universe:planet', event => {
  const { kicker, title, text, href } = event.detail || {};

  if (!infoPanel) return;

  $('#universe-info-kicker').textContent = kicker || 'DESTINATION';
  $('#universe-info-title').textContent = title || 'Explore';
  $('#universe-info-text').textContent = text || '';
  $('#universe-info-link').href = href || '#about';

  infoPanel.classList.add('is-visible');
});

window.addEventListener('universe:reset', () => {
  infoPanel?.classList.remove('is-visible');
});

$('#universe-info-link')?.addEventListener('click', closeUniverse);


// ==========================================
// PREDEFINED PORTFOLIO ASSISTANT
// ==========================================

const assistantPanel = $('#assistant-panel');
const assistantToggle = $('#assistant-toggle');
const assistantClose = $('#assistant-close');
const assistantMessages = $('#assistant-messages');
const assistantForm = $('#assistant-form');
const assistantInput = $('#assistant-input');

function setAssistant(open) {
  assistantPanel?.classList.toggle('is-open', open);
  assistantPanel?.setAttribute('aria-hidden', String(!open));

  if (open) assistantInput?.focus();
}

assistantToggle?.addEventListener('click', () => {
  setAssistant(!assistantPanel?.classList.contains('is-open'));
});

assistantClose?.addEventListener('click', () => {
  setAssistant(false);
});

$('#assistant-launch')?.addEventListener('click', () => {
  setAssistant(true);
});

function addMessage(text, type) {
  const node = document.createElement('div');

  node.className = `assistant-message ${
    type === 'user' ? 'user-message' : 'bot-message'
  }`;

  node.textContent = text;

  assistantMessages.append(node);
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
}

function assistantReply(question) {
  const q = question.toLowerCase();

  if (/hello|hi|hey/.test(q)) {
    return 'Hey! Welcome to Anush’s portfolio. You can ask about the projects, skills, education or the 3D Universe.';
  }

  if (/about|anush|who/.test(q)) {
    return 'Anush is a Computer Science student interested in programming, web development and creative technology. The guiding idea here is learning by building.';
  }

  if (/project|work|built/.test(q)) {
    return 'The featured work includes Anush Universe (a Three.js experiment), C programming practice and front-end web experiments. These are learning projects that will grow over time.';
  }

  if (/skill|technology|tech|code/.test(q)) {
    return 'Anush is learning C/C++, HTML, CSS and JavaScript, and exploring Three.js and GitHub. The labels on the Skills page describe the current learning stage rather than claiming expert-level ability.';
  }

  if (/education|college|study|degree/.test(q)) {
    return 'Anush is currently pursuing a B.Tech in Computer Science. The Education section also mentions the earlier senior-secondary PCM foundation.';
  }

  if (/contact|email|github|reach/.test(q)) {
    return 'You can reach Anush at anush.r.6154@gmail.com or find the project work on GitHub at github.com/HackerAnush.';
  }

  if (/universe|3d|space|planet/.test(q)) {
    return 'Open the Anush Universe from the gold-accented button. It is a separate interactive 3D scene; select one of the planets to explore a portfolio section.';
  }

  if (/help|navigate|page|section/.test(q)) {
    return 'Use the top navigation to move between Home, About, Projects, Skills, Education and Contact. The Explore Universe button opens the 3D experience.';
  }

  return 'I can help with the portfolio basics. Try asking about Anush, projects, skills, education, contact or the Universe.';
}

function submitAssistantMessage(message) {
  const clean = message.trim();

  if (!clean) return;

  addMessage(clean, 'user');

  assistantInput.value = '';

  window.setTimeout(() => {
    addMessage(assistantReply(clean), 'bot');
  }, 180);
}

assistantForm?.addEventListener('submit', event => {
  event.preventDefault();
  submitAssistantMessage(assistantInput.value);
});

$$('[data-question]').forEach(button => {
  button.addEventListener('click', () => {
    submitAssistantMessage(button.dataset.question);
  });
});


// ==========================================
// OPTIONAL INTERFACE SOUND
// ==========================================

const soundToggle = $('#sound-toggle');

let soundEnabled = false;
let audioContext = null;

function playUiTone() {
  if (!soundEnabled) return;

  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext ||= new AudioContextClass();

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sine';

    oscillator.frequency.setValueAtTime(
      620,
      audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      420,
      audioContext.currentTime + .07
    );

    gain.gain.setValueAtTime(
      .035,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      .001,
      audioContext.currentTime + .09
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + .1);

  } catch (error) {
    console.warn('Optional interface sound is unavailable:', error);
  }
}

soundToggle?.addEventListener('click', () => {
  soundEnabled = !soundEnabled;

  soundToggle.classList.toggle('is-on', soundEnabled);
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));

  $('.sound-label', soundToggle).textContent =
    soundEnabled ? 'SOUND ON' : 'SOUND OFF';

  playUiTone();
});

$$('a, button').forEach(control => {
  control.addEventListener('click', () => {
    if (control.id !== 'sound-toggle') playUiTone();
  });
});

