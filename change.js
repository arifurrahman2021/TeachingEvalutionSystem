// Task 3.3: Edit and delete reviews (Suchana Jaman Esha)
(function () {
  var STORAGE_KEY = "reviews";
  var listEl = document.getElementById("reviews-list");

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

  function findReviewById(id) {
    var reviews = readReviews();
    for (var i = 0; i < reviews.length; i++) {
      if (reviews[i].id === id) {
        return reviews[i];
      }
    }
    return null;
  }

  function openEditMode(card, review) {
    var form = document.createElement("form");
    form.className = "edit-form";
    form.setAttribute("novalidate", "");
    form.setAttribute("data-edit-id", review.id);

    var header = document.createElement("div");
    header.className = "review-top";
    var badge = document.createElement("span");
    badge.className = "course-pill";
    badge.textContent = review.courseCode;
    header.appendChild(badge);

    var ratingField = document.createElement("div");
    ratingField.className = "field";
    var ratingLabel = document.createElement("label");
    var ratingId = "edit-rating-" + review.id;
    ratingLabel.setAttribute("for", ratingId);
    ratingLabel.textContent = "Rating (1 to 5)";
    var ratingInput = document.createElement("input");
    ratingInput.type = "number";
    ratingInput.id = ratingId;
    ratingInput.step = "any";
    ratingInput.value = String(review.rating);
    ratingField.appendChild(ratingLabel);
    ratingField.appendChild(ratingInput);

    var commentField = document.createElement("div");
    commentField.className = "field";
    var commentLabel = document.createElement("label");
    var commentId = "edit-comment-" + review.id;
    commentLabel.setAttribute("for", commentId);
    commentLabel.textContent = "Comment";
    var commentInput = document.createElement("textarea");
    commentInput.id = commentId;
    commentInput.value = review.comment;
    commentField.appendChild(commentLabel);
    commentField.appendChild(commentInput);

    var errorEl = document.createElement("p");
    errorEl.className = "message message-error";
    errorEl.setAttribute("role", "alert");

    var actions = document.createElement("div");
    actions.className = "review-actions";

    var saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "btn btn-primary btn-sm";
    saveBtn.textContent = "Save";

    var cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-secondary btn-sm";
    cancelBtn.setAttribute("data-action", "cancel");
    cancelBtn.textContent = "Cancel";

    actions.appendChild(saveBtn);
    actions.appendChild(cancelBtn);

    form.appendChild(header);
    form.appendChild(ratingField);
    form.appendChild(commentField);
    form.appendChild(errorEl);
    form.appendChild(actions);

    form.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        document.dispatchEvent(new CustomEvent("reviews-changed"));
      }
    });

    function clearEditError() {
      if (errorEl.textContent) {
        errorEl.textContent = "";
      }
    }

    ratingInput.addEventListener("input", clearEditError);
    commentInput.addEventListener("input", clearEditError);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var ratingRaw = ratingInput.value.trim();
      var comment = commentInput.value.trim();

      if (!ratingRaw || !comment) {
        errorEl.textContent = "Rating and comment cannot be empty.";
        return;
      }

      var rating = Number(ratingRaw);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        errorEl.textContent = "Invalid rating: please enter a number between 1 and 5.";
        return;
      }

      var reviews = readReviews();
      for (var i = 0; i < reviews.length; i++) {
        if (reviews[i].id === review.id) {
          reviews[i].rating = rating;
          reviews[i].comment = comment;
          break;
        }
      }
      writeReviews(reviews);
      document.dispatchEvent(new CustomEvent("reviews-changed"));
    });

    card.replaceChildren(form);
    ratingInput.focus();
  }

  listEl.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;

    var card = button.closest(".review-card");
    if (!card) return;

    var action = button.getAttribute("data-action");
    var id = card.getAttribute("data-id");

    if (action === "delete") {
      if (!window.confirm("Are you sure?")) {
        return;
      }
      var reviews = readReviews().filter(function (r) {
        return r.id !== id;
      });
      writeReviews(reviews);
      document.dispatchEvent(new CustomEvent("reviews-changed"));
      return;
    }

    if (action === "edit") {
      var review = findReviewById(id);
      if (review) {
        openEditMode(card, review);
      }
      return;
    }

    if (action === "cancel") {
      document.dispatchEvent(new CustomEvent("reviews-changed"));
    }
  });
})();
