/**
 * Wedding Ceremony — Nasla & Shahabaz Khan
 * Smooth Dissolve Opening Screen, Falling Burgundy Petals & Leaves, Background Audio & Calendar Integration
 */

let triggerPetalShower = () => {};

document.addEventListener('DOMContentLoaded', () => {
  // Enforce manual scroll restoration so page always starts at top
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  // Initialize music player immediately so audio loads and plays from the opening screen
  initMusicPlayer();
  initOpeningCover();
  initOpeningTilt();
  initTypewriterDua();
  initPetalAnimation();
  initScrollTransitions();
  initNavigation();
  initCountdownTimer();
  initScratchCard();
  initCalendarAction();
  initShareAndReplay();
});

/* ==========================================================================
   3D PERSPECTIVE TILT ON OPENING CARD
   ========================================================================== */
function initOpeningTilt() {
  const card = document.querySelector('.opening-card');
  const cover = document.getElementById('opening-cover');
  if (!card || !cover) return;

  let isTouch = false;
  window.addEventListener('touchstart', () => { isTouch = true; }, { passive: true });

  cover.addEventListener('mousemove', (e) => {
    if (isTouch) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const tiltX = (y / (rect.height / 2)) * -3.5;
    const tiltY = (x / (rect.width / 2)) * 3.5;
    card.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
  });

  cover.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    card.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
  });

  cover.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease-out';
  });
}

/* ==========================================================================
   TYPEWRITER DUA ANIMATION
   ========================================================================== */
function initTypewriterDua() {
  const el = document.getElementById('typewriter-dua');
  const cursor = document.querySelector('.typewriter-cursor');
  if (!el) return;

  el.textContent = '';
  if (cursor) {
    cursor.classList.remove('finished');
  }

  const secondHalf = "وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ";
  
  let segments = [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('ar', { granularity: 'grapheme' });
    segments = Array.from(segmenter.segment(secondHalf), s => s.segment);
  } else {
    segments = [...secondHalf];
  }

  let index = 0;
  setTimeout(() => {
    function typeNext() {
      if (index < segments.length) {
        el.textContent += segments[index];
        index++;
        // Natural typing rhythm: 55ms - 85ms
        const delay = Math.random() * 30 + 55;
        setTimeout(typeNext, delay);
      } else {
        if (cursor) {
          cursor.classList.add('finished');
        }
      }
    }
    typeNext();
  }, 500);
}

/* ==========================================================================
   1. EXCLUSIVE OPENING COVER — SMOOTH DISSOLVE TO INVITATION
   ========================================================================== */
let reopenOpeningCover = null;

function initOpeningCover() {
  const openingCover = document.getElementById('opening-cover');
  const bgAudio = document.getElementById('bg-audio');
  const musicBtn = document.getElementById('music-btn');
  if (!openingCover) return;

  let isCoverActive = true;
  let isDissolving = false;

  reopenOpeningCover = () => {
    isCoverActive = true;
    isDissolving = false;
    if (typeof resetScrollReveals === 'function') {
      resetScrollReveals();
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.classList.add('cover-locked');
    document.body.classList.add('cover-locked');
    openingCover.style.display = 'flex';
    openingCover.classList.remove('dissolving');
    initTypewriterDua();
  };

  function dissolveCover() {
    if (isDissolving || !isCoverActive) return;
    isDissolving = true;

    // Pin viewport strictly to the top
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Trigger smooth CSS dissolve crossfade & celebratory petal shower
    openingCover.classList.add('dissolving');
    triggerPetalShower(22);

    // Start observing viewport text animations as the opening cover dissolves
    setTimeout(() => {
      if (typeof startScrollRevealObserver === 'function') {
        startScrollRevealObserver();
      }
    }, 260);

    // Softly start background music if not already playing and not manually paused
    if (typeof globalPlayAudio === 'function' && bgAudio && bgAudio.paused) {
      globalPlayAudio(true);
    }

    // Cleanly remove cover and unlock normal scrolling ONLY after the dissolve transition has completely finished
    setTimeout(() => {
      openingCover.style.display = 'none';
      document.documentElement.classList.remove('cover-locked');
      document.body.classList.remove('cover-locked');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      isCoverActive = false;
      isDissolving = false;
    }, 1200);
  }

  // Handle URL param for instant testing
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('dissolve') === '1') {
    openingCover.style.display = 'none';
    document.documentElement.classList.remove('cover-locked');
    document.body.classList.remove('cover-locked');
    
    if (urlParams.get('test_view') === 'couple') {
      const invSec = document.getElementById('invitation-section');
      if (invSec) invSec.style.display = 'none';
    } else if (urlParams.get('test_view') === 'details') {
      const invSec = document.getElementById('invitation-section');
      const cplSec = document.getElementById('couple-section');
      if (invSec) invSec.style.display = 'none';
      if (cplSec) cplSec.style.display = 'none';
    }

    window.scrollTo(0, 0);
    isCoverActive = false;
    if (typeof startScrollRevealObserver === 'function') {
      startScrollRevealObserver();
    }
  }

  // Trigger dissolve on click / tap anywhere on cover
  openingCover.addEventListener('click', (e) => {
    e.preventDefault();
    dissolveCover();
  });

  // Prevent any background scroll while cover or dissolve is active, and trigger dissolve
  window.addEventListener('wheel', (e) => {
    if (isCoverActive) {
      if (e.cancelable) e.preventDefault();
      dissolveCover();
    }
  }, { passive: false });

  // Prevent background scroll and trigger dissolve on touch swipe on mobile
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    if (isCoverActive && e.touches && e.touches.length > 0) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (isCoverActive) {
      if (e.cancelable) e.preventDefault();
      if (e.touches && e.touches.length > 0) {
        const currentY = e.touches[0].clientY;
        if (Math.abs(touchStartY - currentY) > 8) {
          dissolveCover();
        }
      }
    }
  }, { passive: false });

  // Trigger dissolve on keyboard navigation keys
  window.addEventListener('keydown', (e) => {
    if (isCoverActive && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Enter'].includes(e.key)) {
      if (e.cancelable) e.preventDefault();
      dissolveCover();
    }
  });
}

/* ==========================================================================
   2. CONTINUOUS REALISTIC FALLING BURGUNDY PETAL & LEAF ANIMATION
      Features Dynamic Scroll Gusts & Flurries Between Pages
   ========================================================================== */
function initPetalAnimation() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const particleSrcs = [
    'images/petal_1.png',
    'images/petal_2.png',
    'images/petal_3.png',
    'images/petal_4.png',
    'images/petal_5.png',
    'images/leaf_silver_2.png'
  ];

  const particleImages = [];
  let imagesLoaded = 0;

  particleSrcs.forEach((src) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      imagesLoaded++;
      if (imagesLoaded === particleSrcs.length) {
        startParticles();
      }
    };
    img.onerror = () => {
      imagesLoaded++;
      if (imagesLoaded === particleSrcs.length) {
        startParticles();
      }
    };
    particleImages.push(img);
  });

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();

  const isMobile = window.innerWidth < 768;
  const baseCount = isMobile ? 36 : 52;
  const maxCount = isMobile ? 85 : 125;
  const particles = [];
  let scrollBoost = 0;

  class Particle {
    constructor(initialSpawn = false, isShower = false) {
      this.reset(initialSpawn, isShower);
    }

    reset(initialSpawn = false, isShower = false) {
      this.img = particleImages[Math.floor(Math.random() * particleImages.length)];
      // Dainty, delicate size: 12px to 20px (matching original elegant proportions)
      this.size = Math.random() * 8 + 12;
      this.x = Math.random() * (width + 80) - 40;
      
      if (initialSpawn) {
        this.y = Math.random() * height;
      } else if (isShower) {
        this.y = -20 - Math.random() * 120;
      } else {
        this.y = -40 - Math.random() * 80;
      }

      this.speedY = Math.random() * 1.05 + 0.85; // 0.85 - 1.9 px/frame
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = Math.random() * 0.018 + 0.009;
      this.swayWidth = Math.random() * 1.5 + 0.6;

      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.032;

      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = Math.random() * 0.032 + 0.016;

      this.opacity = Math.random() * 0.35 + 0.65; // 0.65 - 1.0
      this.speedFactor = Math.random() * 0.8 + 0.6;
    }

    update() {
      // Base falling speed plus dynamic scroll velocity boost
      const effectiveSpeed = this.speedY + (scrollBoost * this.speedFactor);
      this.y += effectiveSpeed;
      
      this.swayAngle += this.swaySpeed + (scrollBoost * 0.004);
      this.x += Math.sin(this.swayAngle) * (this.swayWidth + scrollBoost * 0.3);
      
      this.rotation += this.rotationSpeed + (scrollBoost * 0.007);
      this.flip += this.flipSpeed + (scrollBoost * 0.009);

      if (this.y > height + 60) {
        // Naturally prune burst particles until base count is reached
        if (particles.length > baseCount) {
          return false;
        }
        this.reset(false);
      }
      if (this.x < -80) this.x = width + 60;
      if (this.x > width + 80) this.x = -60;
      return true;
    }

    draw(context) {
      if (!this.img || !this.img.complete || !this.img.naturalWidth) return;

      context.save();
      context.translate(this.x, this.y);
      context.rotate(this.rotation);
      
      const scaleX = Math.cos(this.flip);
      context.scale(scaleX, 1);
      context.globalAlpha = this.opacity;

      const drawSize = this.size;
      context.drawImage(
        this.img,
        -drawSize / 2,
        -drawSize / 2,
        drawSize,
        drawSize
      );

      context.restore();
    }
  }

  // Connect global shower trigger for transitions
  triggerPetalShower = function(count = 24) {
    scrollBoost = Math.min(scrollBoost + 3.8, 6.2);
    const targetCount = Math.min(count, maxCount - particles.length);
    for (let i = 0; i < targetCount; i++) {
      particles.push(new Particle(false, true));
    }
  };

  // Scroll listener: generates dynamic flurries of falling leaves & petals when scrolling between pages
  let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
  let lastScrollTime = Date.now();
  let scrollThrottle = 0;

  window.addEventListener('scroll', () => {
    const now = Date.now();
    const currentY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const deltaY = Math.abs(currentY - lastScrollY);
    const dt = Math.max(now - lastScrollTime, 16);
    
    // Speed in px per animation frame
    const speed = (deltaY / dt) * 16;
    scrollBoost = Math.min(scrollBoost + speed * 0.14, 6.5);

    // Burst extra leaves and petals as user scrolls between pages
    if (deltaY > 12 && now - scrollThrottle > 50 && particles.length < maxCount) {
      scrollThrottle = now;
      const countToSpawn = Math.min(Math.floor(deltaY / 18) + 2, 6);
      for (let i = 0; i < countToSpawn; i++) {
        particles.push(new Particle(false, true));
      }
    }

    lastScrollY = currentY;
    lastScrollTime = now;
  }, { passive: true });

  function startParticles() {
    for (let i = 0; i < baseCount; i++) {
      particles.push(new Particle(true));
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Smooth decay of scroll boost back to ambient drift
      if (scrollBoost > 0.01) {
        scrollBoost *= 0.94;
      } else {
        scrollBoost = 0;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const alive = particles[i].update();
        if (!alive) {
          particles.splice(i, 1);
        } else {
          particles[i].draw(ctx);
        }
      }

      requestAnimationFrame(render);
    }

    render();
  }
}

/* ==========================================================================
   3. SCROLL TEXT ANIMATIONS (TRIGGERED WHEN ELEMENTS REACH VIEWPORT)
   ========================================================================== */
let startScrollRevealObserver = null;
let resetScrollReveals = null;

function initScrollTransitions() {
  const revealSelector = [
    '.bismillah-container',
    '.bismillah-translation',
    '.floral-ornament-divider',
    '.details-top-ornament',
    '.invitation-heading',
    '.host-invitation-card',
    '.invitation-text',
    '.welcome-note-callout',
    '.couple-blessing-wrapper',
    '.section-eyebrow-pill',
    '.couple-person',
    '.couple-ampersand-divider',
    '.couple-date-badge',
    '.section-heading-serif',
    '.section-subheading-tracked',
    '.countdown-tile',
    '.timeline-event-card',
    '.scratch-card-wrapper',
    '.auto-reveal-link',
    '.event-title',
    '.event-schedule',
    '.venue-block',
    '.location-card',
    '.closing-dua-box',
    '.details-actions-group',
    '.nikah-footer-signature',
    '.scroll-indicator'
  ].join(', ');

  const headingSelectors = new Set([
    'invitation-heading',
    'section-heading-serif',
    'event-title'
  ]);
  const scaleSelectors = new Set([
    'host-invitation-card',
    'countdown-tile',
    'timeline-event-card',
    'scratch-card-wrapper',
    'location-card',
    'floral-ornament-divider',
    'details-top-ornament'
  ]);

  const revealTargets = Array.from(document.querySelectorAll(revealSelector));
  if (!revealTargets.length) return;

  // Assign staggered delays per section/group so consecutive lines cascade smoothly
  document.querySelectorAll('.invitation-section').forEach((section) => {
    const items = section.querySelectorAll(revealSelector);
    items.forEach((el, idx) => {
      el.classList.add('scroll-reveal');

      for (const cls of headingSelectors) {
        if (el.classList.contains(cls)) el.classList.add('reveal-heading');
      }
      for (const cls of scaleSelectors) {
        if (el.classList.contains(cls)) el.classList.add('reveal-scale');
      }

      // Small stagger for sibling countdown tiles; otherwise modest cascading delay
      const delay = el.classList.contains('countdown-tile')
        ? (idx % 4) * 90
        : Math.min(idx * 55, 220);
      el.style.setProperty('--reveal-delay', `${delay}ms`);
    });
  });

  document.documentElement.classList.add('js-scroll-ready');

  let observer = null;

  function createAndObserve() {
    if (observer) {
      observer.disconnect();
    }

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -36px 0px',
      threshold: 0.12
    });

    revealTargets.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });
  }

  startScrollRevealObserver = () => {
    createAndObserve();
  };

  resetScrollReveals = () => {
    if (observer) {
      observer.disconnect();
    }
    revealTargets.forEach((el) => {
      el.classList.remove('is-visible');
    });
  };
}

/* ==========================================================================
   4. FLOATING MUSIC PLAYER CONTROL & AUTOPLAY MANAGER
   ========================================================================== */
let globalPlayAudio = null;

function initMusicPlayer() {
  const musicBtn = document.getElementById('music-btn');
  const bgAudio = document.getElementById('bg-audio');
  if (!musicBtn || !bgAudio) return;

  let hasStartedOnce = false;
  let userManuallyPaused = false;

  bgAudio.autoplay = true;
  bgAudio.loop = true;
  bgAudio.muted = false;
  bgAudio.playsInline = true;
  bgAudio.volume = 0.55;

  function updatePlayState(playing) {
    if (playing) {
      musicBtn.classList.add('playing');
      musicBtn.setAttribute('aria-label', 'Pause background music');
    } else {
      musicBtn.classList.remove('playing');
      musicBtn.setAttribute('aria-label', 'Play background music');
    }
  }

  function playAudio(respectUserPause = false) {
    if (respectUserPause && userManuallyPaused) {
      return Promise.resolve(false);
    }
    bgAudio.muted = false;
    bgAudio.volume = 0.55;
    if (!hasStartedOnce) {
      try {
        bgAudio.currentTime = 0;
      } catch (e) {}
    }

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      return playPromise
        .then(() => {
          hasStartedOnce = true;
          updatePlayState(true);
          cleanupAutoplayListeners();
          return true;
        })
        .catch(() => {
          updatePlayState(false);
          return false;
        });
    }
    return Promise.resolve(false);
  }

  globalPlayAudio = playAudio;

  function pauseAudio() {
    userManuallyPaused = true;
    bgAudio.pause();
    updatePlayState(false);
  }

  function toggleAudio() {
    if (!bgAudio.paused) {
      pauseAudio();
    } else {
      userManuallyPaused = false;
      playAudio(false);
    }
  }

  // Synchronize button visual state with audio element events
  bgAudio.addEventListener('play', () => updatePlayState(true));
  bgAudio.addEventListener('pause', () => updatePlayState(false));

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAudio();
  });

  // 1. Immediately attempt autoplay on load, buffer readiness, and page show
  try {
    if (bgAudio.readyState === 0) {
      bgAudio.load();
    }
  } catch (e) {}

  playAudio(true);

  bgAudio.addEventListener('canplay', () => {
    if (bgAudio.paused) playAudio(true);
  }, { once: true });

  window.addEventListener('load', () => {
    if (bgAudio.paused) playAudio(true);
  });

  window.addEventListener('pageshow', () => {
    if (bgAudio.paused) playAudio(true);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && bgAudio.paused && !userManuallyPaused && hasStartedOnce) {
      playAudio(true);
    }
  });

  // 2. Seamless user interaction fallback:
  // Modern mobile/desktop browsers may block unmuted sound until the first user gesture.
  // Start music synchronously on the first touch, click, scroll, or keypress anywhere on the page.
  const interactionEvents = ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'click', 'wheel', 'keydown', 'scroll'];

  function onFirstUserInteraction(e) {
    if (userManuallyPaused) return;
    if (e && e.target && e.target.closest && e.target.closest('#music-btn')) return;
    if (bgAudio.paused) {
      playAudio(true);
    }
  }

  function cleanupAutoplayListeners() {
    interactionEvents.forEach((evt) => {
      window.removeEventListener(evt, onFirstUserInteraction, { capture: true });
    });
  }

  interactionEvents.forEach((evt) => {
    window.addEventListener(evt, onFirstUserInteraction, { capture: true, passive: true });
  });
}

/* ==========================================================================
   5. NAVIGATION & SCROLL GUIDES
   ========================================================================== */
function bindScrollTrigger(buttonId, targetId) {
  const btn = document.getElementById(buttonId);
  const target = document.getElementById(targetId);
  if (!btn || !target) return;

  const scrollToTarget = () => {
    triggerPetalShower(24);
    target.scrollIntoView({ behavior: 'smooth' });
  };

  btn.addEventListener('click', scrollToTarget);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollToTarget();
    }
  });
}

function initNavigation() {
  bindScrollTrigger('scroll-indicator-invitation', 'couple-section');
  bindScrollTrigger('scroll-indicator-couple', 'countdown-section');
  bindScrollTrigger('scroll-indicator-countdown', 'programme-section');
  bindScrollTrigger('scroll-indicator-programme', 'scratch-section');
  bindScrollTrigger('scroll-indicator-scratch', 'details-section');
}

/* ==========================================================================
   6. LIVE COUNTDOWN TIMER (DECEMBER 28, 2026 AT 10:00 AM IST)
   ========================================================================== */
function initCountdownTimer() {
  const targetDate = new Date('2026-12-28T10:00:00+05:30').getTime();
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function updateCountdown() {
    const difference = targetDate - Date.now();
    if (difference <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

/* ==========================================================================
   7. INTERACTIVE SCRATCH-TO-REVEAL CARD (BURGUNDY & GOLD FOIL)
   ========================================================================== */
function initScratchCard() {
  const scratchCanvas = document.getElementById('scratch-canvas');
  const autoRevealBtn = document.getElementById('auto-reveal-btn');
  if (!scratchCanvas) return;

  const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  const wrapper = scratchCanvas.parentElement;
  let isDrawing = false;
  let isRevealed = false;
  let lastWidth = 0;

  function drawScratchCover() {
    const w = scratchCanvas.width;
    const h = scratchCanvas.height;
    if (!w || !h) return;

    ctx.globalCompositeOperation = 'source-over';

    // Brushed Champagne Gold & Warm Bronze Gradient matching the stationery palette
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#C9A875');
    grad.addColorStop(0.32, '#EAD8B4');
    grad.addColorStop(0.66, '#A37E49');
    grad.addColorStop(1, '#CFAF7D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle inset burgundy hairline frame
    ctx.strokeStyle = 'rgba(62, 14, 25, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Delicate shimmer flecks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.8 + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Prompt typography
    ctx.fillStyle = '#3E0E19';
    ctx.font = '600 12px "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ SCRATCH TO REVEAL DATE ✦', w / 2, h / 2 - 6);

    ctx.fillStyle = '#5C1525';
    ctx.font = '500 10.5px "Montserrat", sans-serif';
    ctx.fillText('Touch & drag across the gold foil seal', w / 2, h / 2 + 16);
  }

  function resizeCanvas() {
    if (isRevealed) return;
    const nextW = wrapper.offsetWidth;
    const nextH = wrapper.offsetHeight;
    if (!nextW || !nextH || nextW === lastWidth) return;
    lastWidth = nextW;
    scratchCanvas.width = nextW;
    scratchCanvas.height = nextH;
    drawScratchCover();
  }

  function revealCompletely() {
    if (isRevealed) return;
    isRevealed = true;
    triggerPetalShower(22);
    scratchCanvas.style.opacity = '0';
    if (autoRevealBtn) {
      autoRevealBtn.style.opacity = '0.45';
      autoRevealBtn.style.pointerEvents = 'none';
      autoRevealBtn.textContent = 'Date Revealed ✦';
    }
    setTimeout(() => {
      scratchCanvas.style.display = 'none';
    }, 600);
  }

  function checkScratchPercent() {
    if (isRevealed) return;
    const pixels = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let clearCount = 0;
    const total = pixels.length / 4;
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) clearCount += 4;
    }
    if (clearCount / total > 0.38) {
      revealCompletely();
    }
  }

  function scratch(x, y) {
    if (isRevealed) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    checkScratchPercent();
  }

  function getPos(e) {
    const rect = scratchCanvas.getBoundingClientRect();
    const point = (e.touches && e.touches[0]) ? e.touches[0] : e;
    return {
      x: point.clientX - rect.left,
      y: point.clientY - rect.top
    };
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  scratchCanvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const p = getPos(e);
    scratch(p.x, p.y);
  });
  scratchCanvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const p = getPos(e);
    scratch(p.x, p.y);
  });
  window.addEventListener('mouseup', () => { isDrawing = false; });

  scratchCanvas.addEventListener('touchstart', (e) => {
    isDrawing = true;
    const p = getPos(e);
    scratch(p.x, p.y);
  }, { passive: true });
  scratchCanvas.addEventListener('touchmove', (e) => {
    if (!isDrawing) return;
    const p = getPos(e);
    scratch(p.x, p.y);
  }, { passive: true });
  window.addEventListener('touchend', () => { isDrawing = false; });

  if (autoRevealBtn) {
    autoRevealBtn.addEventListener('click', revealCompletely);
  }
}

/* ==========================================================================
   8. SHARE INVITATION & REPLAY OPENING COVER
   ========================================================================== */
function initShareAndReplay() {
  const shareBtn = document.getElementById('share-invite-btn');
  const replayBtn = document.getElementById('replay-cover-btn');

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'Save the Date | Nasla & Shahabaz Khan',
        text: 'With hearts full of joy and gratitude, you are cordially invited to celebrate the wedding ceremony of Nasla & Shahabaz Khan on Monday, 28 December 2026 (10:00 AM – 3:00 PM) at Diamond Auditorium, Puthuparambu.',
        url: window.location.href
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      const span = shareBtn.querySelector('span');
      if (span) {
        const originalText = span.textContent;
        span.textContent = 'Link Copied!';
        setTimeout(() => {
          span.textContent = originalText;
        }, 2500);
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      if (typeof reopenOpeningCover === 'function') {
        reopenOpeningCover();
      }
    });
  }
}

/* ==========================================================================
   6. CALENDAR INTEGRATION (.ICS GENERATOR & GOOGLE CALENDAR)
   ========================================================================== */
function initCalendarAction() {
  const calendarBtn = document.getElementById('add-to-calendar-btn');
  if (!calendarBtn) return;

  calendarBtn.addEventListener('click', () => {
    const title = "Wedding Ceremony: Nasla & Shahabaz Khan";
    const description = "With hearts full of joy and gratitude, we cordially invite you to celebrate the Wedding Ceremony of Nasla & Shahabaz Khan.\\n\\nDate: Monday, 28 December 2026\\nTime: 10:00 AM - 3:00 PM\\nVenue: Diamond Auditorium, Puthuparambu\\nLocation: https://maps.app.goo.gl/NQZWzYXjLWhF5fy9A?g_st=ac";
    const location = "Diamond Auditorium, Puthuparambu";
    
    // Date: 28 December 2026 from 10:00 AM to 3:00 PM IST (UTC+05:30) -> 04:30 to 09:30 UTC
    const startDate = "20261228T043000Z";
    const endDate = "20261228T093000Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Nasla and Shahabaz Khan Wedding Ceremony//Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:wedding-nasla-shahabaz-20261228@weddingceremony.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${startDate}`,
      `DTEND:${endDate}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${description}`,
      `LOCATION:${location}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", "Wedding-Ceremony-Nasla-and-Shahabaz-Khan.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const span = calendarBtn.querySelector('span');
    if (span) {
      const originalText = span.textContent;
      span.textContent = "Saved to Calendar!";
      setTimeout(() => {
        span.textContent = originalText;
      }, 2500);
    }
  });
}