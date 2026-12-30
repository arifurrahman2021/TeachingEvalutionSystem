(function () {
  var STORAGE_KEY = "reviews";

  var form = document.getElementById("review-form");
  var courseInput = document.getElementById("course-code");
  var ratingInput = document.getElementById("rating-input");
  var commentInput = document.getElementById("comment-input");
  var errorEl = document.getElementById("form-error");
  var successEl = document.getElementById("form-success");
  var starButtons = Array.prototype.slice.call(
    document.querySelectorAll("#review-form .star-btn")
  );

  function readReviews() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeReviews(reviews) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  }

  function updateStars(value) {
    var num = Number(value);
    var validInt = Number.isFinite(num) && num >= 1 && num <= 5 ? Math.round(num) : 0;
    starButtons.forEach(function (btn) {
      var btnVal = Number(btn.getAttribute("data-value"));
      var active = validInt > 0 && btnVal <= validInt;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function showError(msg) {
    errorEl.textContent = msg;
    successEl.textContent = "";
  }

  function showSuccess(msg) {
    successEl.textContent = msg;
    errorEl.textContent = "";
  }

  starButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-value");
      ratingInput.value = val;
      updateStars(val);
      errorEl.textContent = "";
    });
  });

  ratingInput.addEventListener("input", function () {
    updateStars(ratingInput.value);
    if (errorEl.textContent) {
      errorEl.textContent = "";
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var courseCode = courseInput.value.trim().toUpperCase();
    var ratingRaw = ratingInput.value.trim();
    var comment = commentInput.value.trim();

    if (!courseCode || !ratingRaw || !comment) {
      showError("All fields are required. Please enter a course code, rating, and comment.");
      return;
    }

    var rating = Number(ratingRaw);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      showError("Invalid rating: please enter a number between 1 and 5.");
      return;
    }

    var reviews = readReviews();
    var newReview = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      courseCode: courseCode,
      rating: rating,
      comment: comment
    };

    reviews.unshift(newReview);
    writeReviews(reviews);

    form.reset();
    updateStars(0);
    showSuccess("Review posted for " + courseCode + ".");
    document.dispatchEvent(new CustomEvent("reviews-changed"));
  });
})();
