/**
 * 3.1 add.js - Write a review
 * Shared localStorage key: "reviews"
 * Fields per review: { id, courseCode, rating, comment }
 */
(function () {
  const STORAGE_KEY = "reviews";

  function getReviews() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveReviews(reviews) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  }

  function notifyUpdate() {
    if (typeof window.renderReviews === "function") {
      window.renderReviews();
    }
    window.dispatchEvent(new CustomEvent("reviewsUpdated"));
  }

  // Expose shared store helpers for list.js and change.js
  window.CourseReviewStore = {
    STORAGE_KEY: STORAGE_KEY,
    getReviews: getReviews,
    saveReviews: saveReviews,
    notifyUpdate: notifyUpdate
  };

  function ensureFormElements() {
    let form = document.getElementById("review-form");
    if (form) {
      form.setAttribute("novalidate", "novalidate");
      return {
        form: form,
        courseInput: document.getElementById("course-code"),
        ratingInput: document.getElementById("rating"),
        commentInput: document.getElementById("comment"),
        messageEl: document.getElementById("form-message")
      };
    }

    const container =
      document.getElementById("add-section") || document.body;

    const section = document.createElement("section");
    section.id = "add-review-wrapper";
    section.innerHTML =
      '<h2>Write a Review</h2>' +
      '<form id="review-form" novalidate>' +
      '  <div>' +
      '    <label for="course-code">Course Code</label>' +
      '    <input type="text" id="course-code" name="courseCode" placeholder="e.g. CSE474" required />' +
      '  </div>' +
      '  <div>' +
      '    <label for="rating">Rating (1 to 5)</label>' +
      '    <input type="number" id="rating" name="rating" min="1" max="5" step="1" placeholder="1-5" required />' +
      '  </div>' +
      '  <div>' +
      '    <label for="comment">Comment</label>' +
      '    <textarea id="comment" name="comment" rows="3" placeholder="Write a short comment..." required></textarea>' +
      '  </div>' +
      '  <button type="submit">Submit Review</button>' +
      '  <p id="form-message" role="alert" aria-live="polite"></p>' +
      '</form>';

    container.appendChild(section);

    return {
      form: document.getElementById("review-form"),
      courseInput: document.getElementById("course-code"),
      ratingInput: document.getElementById("rating"),
      commentInput: document.getElementById("comment"),
      messageEl: document.getElementById("form-message")
    };
  }

  function showMessage(el, text, isError) {
    if (!el) return;
    el.textContent = text;
    el.style.color = isError ? "#b91c1c" : "#15803d";
  }

  function initAddForm() {
    const els = ensureFormElements();
    if (!els.form || els.form.dataset.bound === "true") return;
    els.form.dataset.bound = "true";

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();

      const courseCode = els.courseInput ? els.courseInput.value.trim() : "";
      const ratingRaw = els.ratingInput ? els.ratingInput.value.trim() : "";
      const comment = els.commentInput ? els.commentInput.value.trim() : "";

      if (!courseCode || !ratingRaw || !comment) {
        showMessage(
          els.messageEl,
          "All fields (course code, rating, and comment) are required.",
          true
        );
        return;
      }

      const rating = Number(ratingRaw);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        showMessage(
          els.messageEl,
          "Invalid rating: rating must be between 1 and 5.",
          true
        );
        return;
      }

      const reviews = getReviews();
      reviews.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        courseCode: courseCode,
        rating: rating,
        comment: comment
      });

      saveReviews(reviews);
      els.form.reset();
      showMessage(els.messageEl, "Review added successfully.", false);
      notifyUpdate();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAddForm);
  } else {
    initAddForm();
  }
})();
