/**
 * rating.js
 * Handles star selection, loading state, and the review-generation request
 * on the rating page. No page reloads, no forms.
 */

(async () => {
  'use strict';

  const starRating = document.getElementById('star-rating');
  const stars = Array.from(document.querySelectorAll('.star'));
  const loadingOverlay = document.getElementById('loading-overlay');

  let selectedRating = 0;
  let isSubmitting = false;

  /* --------------------------------------------------------------------
   * Visual helpers
   * ------------------------------------------------------------------ */

  function paintStars(value) {
    stars.forEach((star) => {
      const starValue = Number(star.dataset.value);
      const isActive = starValue <= value;
      star.classList.toggle('is-active', isActive);
      star.setAttribute('aria-checked', String(starValue === value));
    });
  }

  function showLoadingOverlay() {
    loadingOverlay.classList.add('is-visible');
  }

  function hideLoadingOverlay() {
    loadingOverlay.classList.remove('is-visible');
  }

  /* --------------------------------------------------------------------
   * Star interaction (hover preview + click/keyboard selection)
   * ------------------------------------------------------------------ */

  stars.forEach((star) => {
    const value = Number(star.dataset.value);

    star.addEventListener('mouseenter', () => paintStars(value));
    star.addEventListener('focus', () => paintStars(value));

    star.addEventListener('click', () => {
      selectStar(value, star);
    });

    star.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectStar(value, star);
      }
    });
  });

  starRating.addEventListener('mouseleave', () => {
    paintStars(selectedRating);
  });

  function selectStar(value, starEl) {
    if (isSubmitting) return;

    selectedRating = value;
    paintStars(value);

    starEl.classList.add('is-selected');
    starEl.addEventListener(
      'animationend',
      () => starEl.classList.remove('is-selected'),
      { once: true }
    );

    generateReviews(value);
  }

  /* --------------------------------------------------------------------
   * Network request
   * ------------------------------------------------------------------ */

  async function generateReviews(rating) {
    if (isSubmitting) return;
    isSubmitting = true;

    showLoadingOverlay();
    setStarsDisabled(true);

    try {
      const response = await fetch(window.APP_CONFIG.generateReviewsUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': window.APP_CONFIG.csrfToken
        },
        body: JSON.stringify({ rating })
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (!data || !Array.isArray(data.reviews)) {
        throw new Error('Malformed response: missing reviews array');
      }

      // Hand off to the responses page via sessionStorage so responses.html
      // can render immediately without a second round trip.
      sessionStorage.setItem('autoreviewer_reviews', JSON.stringify(data.reviews));
      window.location.href = '/responses/';
    } catch (error) {
      console.error('AutoReviewer: failed to generate reviews', error);
      handleError();
    }
  }

  function handleError() {
    hideLoadingOverlay();
    setStarsDisabled(false);
    isSubmitting = false;
    paintStars(0);
    selectedRating = 0;
    window.alert('Something went wrong while generating your reviews. Please try again.');
  }

  function setStarsDisabled(disabled) {
    stars.forEach((star) => {
      star.disabled = disabled;
      star.tabIndex = disabled ? -1 : 0;
    });
  }
})();
