/**
 * responses.js
 * Renders the generated review cards and handles copy-to-clipboard,
 * selection, and redirect to the Google review page.
 */

(async() => {
  'use strict';

  const reviewList = document.getElementById('review-list');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  const toastCountdown = document.getElementById('toast-countdown');

  // const googleReviewUrl = window.APP_CONFIG.googleReviewUrl;
  let googleReviewUrl = "";
  let reviews = window.APP_CONFIG.reviews || [];

  // Fall back to reviews handed off from rating.js if the server didn't
  // render them directly into the template context.
  if (!reviews.length) {
    try {
      const stored = sessionStorage.getItem('autoreviewer_reviews');
      reviews = stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('AutoReviewer: could not read stored reviews', error);
      reviews = [];
    }
  }

  let redirectTimer = null;
  let countdownInterval = null;

  /* --------------------------------------------------------------------
   * Render
   * ------------------------------------------------------------------ */

  function renderReviews(list) {
    if (!list.length) {
      reviewList.innerHTML = `
        <p class="subheading">No reviews available. Please go back and try again.</p>
      `;
      return;
    }

    const fragment = document.createDocumentFragment();

    list.forEach((reviewText, index) => {
      const card = buildReviewCard(reviewText, index);
      fragment.appendChild(card);
    });

    reviewList.innerHTML = '';
    reviewList.appendChild(fragment);
  }

  function buildReviewCard(reviewText, index) {
    const card = document.createElement('article');
    card.className = 'review-card';
    card.style.animationDelay = `${index * 0.06}s`;

    const text = document.createElement('p');
    text.className = 'review-card__text';
    text.textContent = reviewText;

    const footer = document.createElement('div');
    footer.className = 'review-card__footer';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'icon-btn';
    copyBtn.setAttribute('aria-label', 'Copy this review');
    copyBtn.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="9" y="9" width="11" height="11" rx="2"></rect>
        <path d="M5 15V5a2 2 0 012-2h10"></path>
      </svg>
    `;
    copyBtn.addEventListener('click', () => copyToClipboard(reviewText, copyBtn));

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'select-btn';
    selectBtn.textContent = 'Select';
    selectBtn.addEventListener('click', () => handleSelect(reviewText, selectBtn));

    footer.appendChild(copyBtn);
    footer.appendChild(selectBtn);

    card.appendChild(text);
    card.appendChild(footer);

    return card;
  }

  /* --------------------------------------------------------------------
   * Clipboard
   * ------------------------------------------------------------------ */

  async function copyToClipboard(text, triggerEl) {
    const succeeded = await writeToClipboard(text);

    if (succeeded && triggerEl) {
      triggerEl.classList.add('is-copied');
      triggerEl.addEventListener(
        'animationend',
        () => triggerEl.classList.remove('is-copied'),
        { once: true }
      );
    }

    return succeeded;
  }

  async function writeToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      return fallbackCopy(text);
    } catch (error) {
      console.error('AutoReviewer: clipboard write failed, using fallback', error);
      return fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    let succeeded = false;
    try {
      succeeded = document.execCommand('copy');
    } catch (error) {
      console.error('AutoReviewer: fallback copy failed', error);
      succeeded = false;
    }

    document.body.removeChild(textarea);
    return succeeded;
  }

  /* --------------------------------------------------------------------
   * Select flow: copy, toast, countdown, redirect
   * ------------------------------------------------------------------ */

  async function handleSelect(reviewText, selectBtn) {
    const allSelectButtons = document.querySelectorAll('.select-btn');
    allSelectButtons.forEach((btn) => (btn.disabled = true));

    const copied = await writeToClipboard(reviewText);

    if (copied) {
      toastMessage.textContent = 'Review copied successfully!';
    } else {
      toastMessage.textContent = 'Redirecting you to Google Reviews...';
    }

    showToastWithCountdown(2);
  }

  function showToastWithCountdown(seconds) {
    toast.classList.add('is-visible');
    let remaining = seconds;
    toastCountdown.textContent = String(remaining);

    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(countdownInterval);
        toastCountdown.textContent = '';
        return;
      }
      toastCountdown.textContent = String(remaining);
    }, 1000);

    clearTimeout(redirectTimer);
    redirectTimer = setTimeout(() => {
      window.location.href = googleReviewUrl;
    }, seconds * 1500);
  }

  /* --------------------------------------------------------------------
  * Init
  * ------------------------------------------------------------------ */

  try {

      const response = await fetch("/get-reviews/");

      const data = await response.json();

      reviews = data.reviews || [];

      googleReviewUrl = data.google_review_url;

      renderReviews(reviews);

  }
  catch(error){

      console.error(error);

      renderReviews([]);

  }
})();
