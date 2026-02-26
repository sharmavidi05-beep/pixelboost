/* ============================================================
   PixelBoost Digital — script.js
   Interactive features: Anti-gravity, draggable, scroll reveal,
   testimonial slider, form validation, ripple, particles
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================
     1. PARTICLE BACKGROUND CANVAS
     ========================================================== */
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = 60;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      // Wrap around edges
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
      if (this.y < 0) this.y = canvas.height;
      if (this.y > canvas.height) this.y = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(108, 99, 255, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Initialize particles
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  // Draw connecting lines between nearby particles
  function connectParticles() {
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        const dx = particles[a].x - particles[b].x;
        const dy = particles[a].y - particles[b].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(108, 99, 255, ${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    connectParticles();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();


  /* ==========================================================
     2. ANTI-GRAVITY FLOATING ELEMENTS
     ========================================================== */
  const floatingShapes = document.querySelectorAll('[data-float]');
  const floatState = [];

  floatingShapes.forEach((shape, i) => {
    floatState.push({
      el: shape,
      baseX: shape.offsetLeft,
      baseY: shape.offsetTop,
      phase: Math.random() * Math.PI * 2,
      ampX: 15 + Math.random() * 25,
      ampY: 10 + Math.random() * 20,
      speedX: 0.3 + Math.random() * 0.5,
      speedY: 0.4 + Math.random() * 0.6,
      isDragging: false,
      dragOffsetX: 0,
      dragOffsetY: 0,
      velX: 0,
      velY: 0,
    });
  });

  let animTime = 0;

  function animateFloat() {
    animTime += 0.016; // ~60fps
    floatState.forEach(s => {
      if (s.isDragging) return;
      const x = Math.sin(animTime * s.speedX + s.phase) * s.ampX;
      const y = Math.cos(animTime * s.speedY + s.phase * 0.5) * s.ampY;
      s.el.style.transform = `translate(${x}px, ${y}px)`;
    });
    requestAnimationFrame(animateFloat);
  }
  animateFloat();


  /* ==========================================================
     3. DRAGGABLE ELEMENTS (mouse + touch)
     ========================================================== */
  floatingShapes.forEach((shape, i) => {
    const state = floatState[i];

    // Mouse events
    shape.addEventListener('mousedown', e => startDrag(e, state, e.clientX, e.clientY));
    document.addEventListener('mousemove', e => moveDrag(e, state, e.clientX, e.clientY));
    document.addEventListener('mouseup', () => endDrag(state));

    // Touch events
    shape.addEventListener('touchstart', e => {
      const t = e.touches[0];
      startDrag(e, state, t.clientX, t.clientY);
    }, { passive: false });
    document.addEventListener('touchmove', e => {
      if (!state.isDragging) return;
      const t = e.touches[0];
      moveDrag(e, state, t.clientX, t.clientY);
    }, { passive: false });
    document.addEventListener('touchend', () => endDrag(state));
  });

  function startDrag(e, state, cx, cy) {
    e.preventDefault();
    state.isDragging = true;
    const rect = state.el.getBoundingClientRect();
    state.dragOffsetX = cx - rect.left;
    state.dragOffsetY = cy - rect.top;
    state.el.style.transition = 'none';
    state.el.style.zIndex = 10;
    state.el.style.boxShadow = '0 0 50px rgba(108,99,255,0.6)';
  }

  function moveDrag(e, state, cx, cy) {
    if (!state.isDragging) return;
    e.preventDefault();
    const parentRect = state.el.parentElement.getBoundingClientRect();
    const x = cx - parentRect.left - state.dragOffsetX;
    const y = cy - parentRect.top - state.dragOffsetY;
    state.el.style.left = x + 'px';
    state.el.style.top = y + 'px';
    state.el.style.transform = 'translate(0, 0)';
  }

  function endDrag(state) {
    if (!state.isDragging) return;
    state.isDragging = false;
    state.el.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s';
    state.el.style.zIndex = 1;
    state.el.style.boxShadow = '';
    // Let the floating animation resume from new position
    state.baseX = state.el.offsetLeft;
    state.baseY = state.el.offsetTop;
    state.phase = animTime; // resync phase
  }


  /* ==========================================================
     4. STICKY NAVBAR
     ========================================================== */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });


  /* ==========================================================
     5. MOBILE HAMBURGER MENU
     ========================================================== */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });


  /* ==========================================================
     6. SMOOTH SCROLL FOR ANCHOR LINKS
     ========================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80; // navbar height
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ==========================================================
     7. SCROLL REVEAL (Intersection Observer)
     ========================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ==========================================================
     8. BUTTON RIPPLE EFFECT
     ========================================================== */
  document.querySelectorAll('[data-ripple]').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });


  /* ==========================================================
     9. TESTIMONIAL AUTO-SLIDER
     ========================================================== */
  const track = document.getElementById('testimonialTrack');
  const dots = document.querySelectorAll('.testimonials__dot');
  let currentSlide = 0;
  const totalSlides = dots.length;
  let autoSlideTimer;

  function goToSlide(index) {
    currentSlide = index;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % totalSlides);
  }

  // Dot click
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToSlide(parseInt(dot.dataset.slide));
      resetAutoSlide();
    });
  });

  function resetAutoSlide() {
    clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(nextSlide, 4000);
  }
  resetAutoSlide();


  /* ==========================================================
     10. CONTACT FORM VALIDATION
     ========================================================== */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  const validators = {
    name: val => val.trim().length >= 2,
    email: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    message: val => val.trim().length >= 10,
  };

  // Real-time validation on blur
  ['name', 'email', 'message'].forEach(field => {
    const input = document.getElementById(field);
    input.addEventListener('blur', () => validateField(field));
    input.addEventListener('input', () => {
      const group = input.closest('.form-group');
      if (group.classList.contains('has-error')) {
        validateField(field);
      }
    });
  });

  function validateField(field) {
    const input = document.getElementById(field);
    const group = input.closest('.form-group');
    const isValid = validators[field](input.value);
    group.classList.toggle('has-error', !isValid);
    group.classList.toggle('has-success', isValid);
    return isValid;
  }

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let allValid = true;
    ['name', 'email', 'message'].forEach(field => {
      if (!validateField(field)) allValid = false;
    });

    if (allValid) {
      // Show success state
      contactForm.style.display = 'none';
      formSuccess.classList.add('show');

      // Reset after 4 seconds
      setTimeout(() => {
        contactForm.reset();
        contactForm.querySelectorAll('.form-group').forEach(g => {
          g.classList.remove('has-error', 'has-success');
        });
        contactForm.style.display = '';
        formSuccess.classList.remove('show');
      }, 4000);
    }
  });


  /* ==========================================================
     11. STAGGERED REVEAL FOR CARDS
     ========================================================== */
  // Add stagger delay to cards within grid parents
  document.querySelectorAll('.services__grid, .why__grid, .portfolio__grid').forEach(grid => {
    const cards = grid.querySelectorAll('.reveal');
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${i * 0.1}s`;
    });
  });

});
