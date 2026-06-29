/**
 * Premier Schools Exhibition - Landing Page
 * Vanilla JavaScript for interactive components
 * WCAG 2.2 AA Compliant
 */

(function () {
  'use strict';

  // Utility: Check if user prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============================================
  // Mobile Navigation Toggle
  // ============================================
  function initMobileNav() {
    const toggle = document.querySelector('.header__menu-toggle');
    const menu = document.querySelector('.header__menu');

    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', !isExpanded);
      menu.classList.toggle('is-active');
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-active')) {
        toggle.setAttribute('aria-expanded', 'false');
        menu.classList.remove('is-active');
        toggle.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !menu.contains(e.target)) {
        toggle.setAttribute('aria-expanded', 'false');
        menu.classList.remove('is-active');
      }
    });
  }

  // ============================================
  // Hero Slider (Dual-Axis with Auto-play)
  // ============================================
  function initHeroSlider() {
    const slider = document.querySelector('.hero__slider');
    if (!slider) return;

    const wrapper = slider.querySelector('.hero__slides-wrapper');
    const slides = slider.querySelectorAll('.hero__slide');
    const dots = slider.querySelectorAll('.hero__dot');
    const prevBtn = slider.querySelector('.hero__arrow--prev');
    const nextBtn = slider.querySelector('.hero__arrow--next');
    const playPauseBtn = slider.querySelector('.hero__play-pause');
    const pauseIcon = playPauseBtn?.querySelector('.hero__icon-pause');
    const playIcon = playPauseBtn?.querySelector('.hero__icon-play');

    let currentSlide = 0;
    let autoplayInterval = null;
    let isPlaying = true;
    const autoplayDelay = 5000;

    function goToSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;

      currentSlide = index;
      
      if (!prefersReducedMotion) {
        wrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
      } else {
        // Instant transition for reduced motion
        wrapper.style.transition = 'none';
        wrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
        // Reset transition after a frame
        requestAnimationFrame(() => {
          wrapper.style.transition = '';
        });
      }

      // Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle('hero__dot--active', i === currentSlide);
        dot.setAttribute('aria-selected', i === currentSlide);
      });

      // Update slide aria-labels
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', i !== currentSlide);
      });
    }

    function nextSlide() {
      goToSlide(currentSlide + 1);
    }

    function prevSlide() {
      goToSlide(currentSlide - 1);
    }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      stopAutoplay();
      autoplayInterval = setInterval(nextSlide, autoplayDelay);
    }

    function stopAutoplay() {
      if (autoplayInterval) {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
      }
    }

    function togglePlayPause() {
      isPlaying = !isPlaying;
      
      if (isPlaying) {
        startAutoplay();
        playPauseBtn.setAttribute('aria-label', 'Pause slideshow');
        if (pauseIcon) pauseIcon.style.display = '';
        if (playIcon) playIcon.style.display = 'none';
      } else {
        stopAutoplay();
        playPauseBtn.setAttribute('aria-label', 'Play slideshow');
        if (pauseIcon) pauseIcon.style.display = 'none';
        if (playIcon) playIcon.style.display = '';
      }
    }

    // Event listeners
    prevBtn?.addEventListener('click', () => {
      prevSlide();
      if (isPlaying) startAutoplay(); // Reset timer
    });

    nextBtn?.addEventListener('click', () => {
      nextSlide();
      if (isPlaying) startAutoplay(); // Reset timer
    });

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        goToSlide(index);
        if (isPlaying) startAutoplay(); // Reset timer
      });
    });

    playPauseBtn?.addEventListener('click', togglePlayPause);

    // Pause on hover
    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', () => {
      if (isPlaying) startAutoplay();
    });

    // Pause on focus within
    slider.addEventListener('focusin', stopAutoplay);
    slider.addEventListener('focusout', (e) => {
      if (!slider.contains(e.relatedTarget) && isPlaying) {
        startAutoplay();
      }
    });

    // Keyboard navigation
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        prevSlide();
        if (isPlaying) startAutoplay();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
        if (isPlaying) startAutoplay();
      }
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
        if (isPlaying) startAutoplay();
      }
    }

    // Initialize
    goToSlide(0);
    if (!prefersReducedMotion) {
      startAutoplay();
    }
  }

  // ============================================
  // Schools Section Mobile Slider
  // ============================================
  function initSchoolsSlider() {
    const container = document.querySelector('.schools__grid');
    const dots = document.querySelectorAll('.schools__dot');

    if (!container || dots.length === 0) return;

    // Only activate on mobile
    const isMobile = () => window.innerWidth <= 768;

    function updateDots() {
      if (!isMobile()) return;

      const cards = container.querySelectorAll('.school-card');
      const scrollLeft = container.scrollLeft;
      const cardWidth = cards[0]?.offsetWidth || 0;
      const gap = 16; // var(--spacing-4)
      
      const currentIndex = Math.round(scrollLeft / (cardWidth + gap));

      dots.forEach((dot, i) => {
        dot.classList.toggle('schools__dot--active', i === currentIndex);
        dot.setAttribute('aria-selected', i === currentIndex);
      });
    }

    container.addEventListener('scroll', debounce(updateDots, 50), { passive: true });

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        if (!isMobile()) return;

        const cards = container.querySelectorAll('.school-card');
        const cardWidth = cards[0]?.offsetWidth || 0;
        const gap = 16;

        container.scrollTo({
          left: index * (cardWidth + gap),
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    });

    // Initial state
    updateDots();
    window.addEventListener('resize', debounce(updateDots, 100));
  }

  // ============================================
  // Exhibition Section Slider
  // ============================================
  function initExhibitionSlider() {
    const slider = document.querySelector('.exhibition__slider');
    if (!slider) return;

    const track = slider.querySelector('.exhibition__track');
    const cards = slider.querySelectorAll('.exhibition__card');
    const prevBtn = slider.querySelector('.exhibition__arrow--prev');
    const nextBtn = slider.querySelector('.exhibition__arrow--next');
    const paginationContainer = slider.querySelector('.exhibition__pagination');

    if (!track || cards.length === 0) return;

    let currentPosition = 0;
    let cardsPerView = 3;

    function getCardsPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function getTotalPages() {
      return Math.ceil(cards.length / cardsPerView);
    }

    function createPaginationDots() {
      paginationContainer.innerHTML = '';
      const totalPages = getTotalPages();

      for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('button');
        dot.className = `exhibition__dot${i === 0 ? ' exhibition__dot--active' : ''}`;
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', i === 0);
        dot.setAttribute('aria-label', `Go to slide group ${i + 1}`);
        dot.dataset.slide = i;

        dot.addEventListener('click', () => goToPosition(i));
        paginationContainer.appendChild(dot);
      }
    }

    function updatePaginationDots() {
      const dots = paginationContainer.querySelectorAll('.exhibition__dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('exhibition__dot--active', i === currentPosition);
        dot.setAttribute('aria-selected', i === currentPosition);
      });
    }

    function goToPosition(position) {
      const totalPages = getTotalPages();
      if (position < 0) position = 0;
      if (position >= totalPages) position = totalPages - 1;

      currentPosition = position;

      const cardWidth = cards[0].offsetWidth;
      const gap = 24; // var(--spacing-6)
      const offset = position * cardsPerView * (cardWidth + gap);

      track.style.transform = `translateX(-${offset}px)`;
      updatePaginationDots();
    }

    function nextPosition() {
      const totalPages = getTotalPages();
      goToPosition((currentPosition + 1) % totalPages);
    }

    function prevPosition() {
      const totalPages = getTotalPages();
      goToPosition((currentPosition - 1 + totalPages) % totalPages);
    }

    // Event listeners
    prevBtn?.addEventListener('click', prevPosition);
    nextBtn?.addEventListener('click', nextPosition);

    // Handle resize
    function handleResize() {
      const newCardsPerView = getCardsPerView();
      if (newCardsPerView !== cardsPerView) {
        cardsPerView = newCardsPerView;
        currentPosition = 0;
        createPaginationDots();
        goToPosition(0);
      }
    }

    window.addEventListener('resize', debounce(handleResize, 100));

    // Touch support for mobile
    let touchStartX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      const threshold = 50;

      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          nextPosition();
        } else {
          prevPosition();
        }
      }
    }, { passive: true });

    // Initialize
    cardsPerView = getCardsPerView();
    createPaginationDots();
  }

  // ============================================
  // Smooth Scroll for Anchor Links
  // ============================================
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });

        // Set focus to target for accessibility
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  // ============================================
  // Form Validation
  // ============================================
  function initFormValidation() {
    const form = document.querySelector('.cta__form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = form.querySelector('input[type="email"]');
      const email = emailInput?.value.trim();

      if (!email || !isValidEmail(email)) {
        showFormError(emailInput, 'Please enter a valid email address');
        return;
      }

      // Simulate form submission
      const button = form.querySelector('button[type="submit"]');
      const originalText = button.textContent;
      button.textContent = 'Registering...';
      button.disabled = true;

      setTimeout(() => {
        button.textContent = 'Registered!';
        emailInput.value = '';

        setTimeout(() => {
          button.textContent = originalText;
          button.disabled = false;
        }, 2000);
      }, 1000);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showFormError(input, message) {
    // Remove existing error
    const existingError = input.parentNode.querySelector('.form-error');
    if (existingError) existingError.remove();

    // Add error message
    const error = document.createElement('span');
    error.className = 'form-error';
    error.textContent = message;
    error.style.cssText = 'color: #e53e3e; font-size: 0.875rem; margin-top: 0.5rem; display: block;';
    input.parentNode.appendChild(error);

    // Focus input
    input.focus();
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'form-error');

    // Remove error on input
    input.addEventListener('input', function removeError() {
      error.remove();
      input.removeAttribute('aria-invalid');
      input.removeEventListener('input', removeError);
    });
  }

  // ============================================
  // Utility: Debounce
  // ============================================
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // ============================================
  // Initialize All Components
  // ============================================
  function init() {
    initMobileNav();
    initHeroSlider();
    initSchoolsSlider();
    initExhibitionSlider();
    initSmoothScroll();
    initFormValidation();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
