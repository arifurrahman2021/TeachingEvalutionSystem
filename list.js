(function () {
  var STORAGE_KEY = "reviews";

  var listEl = document.getElementById("reviews-list");
  var searchInput = document.getElementById("search-input");
  var avgEl = document.getElementById("average-rating");
  var avgStarsEl = document.getElementById("average-stars");
  var countEl = document.getElementById("review-count");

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

  function createStarsElement(ratingValue) {
    var wrapper = document.createElement("span");
    wrapper.className = "stars-display";
    wrapper.setAttribute("aria-hidden", "true");
    var filledCount = Math.round(ratingValue);
    for (var i = 1; i <= 5; i++) {
      var star = document.createElement("span");
      star.className = i <= filledCount ? "star-icon filled" : "star-icon";
      star.textContent = "\u2605";
      wrapper.appendChild(star);
    }
    return wrapper;
  }

  function renderAverage(shownReviews) {
    if (shownReviews.length === 0) {
      avgEl.textContent = "0.0";
      countEl.textContent = "0 reviews shown";
      avgStarsEl.replaceChildren(createStarsElement(0));
      return;
    }

    var total = 0;
    for (var i = 0; i < shownReviews.length; i++) {
      total += Number(shownReviews[i].rating) || 0;
    }
    var avg = total / shownReviews.length;
    avgEl.textContent = avg.toFixed(1);
    countEl.textContent =
      shownReviews.length === 1
        ? "1 review shown"
        : shownReviews.length + " reviews shown";
    avgStarsEl.replaceChildren(createStarsElement(avg));
  }

  function renderEmptyState(hasAnyReviews, query) {
    var box = document.createElement("div");
    box.className = "empty-state";

    var title = document.createElement("p");
    title.className = "empty-state-title";
    title.textContent = hasAnyReviews
      ? "No matching courses found"
      : "No course reviews yet";

    var desc = document.createElement("p");
    desc.className = "empty-state-desc";
    desc.textContent = hasAnyReviews
      ? 'No reviews match "' + query + '". Try another course code.'
      : "Be the first CSE student to rate a course above.";

    box.appendChild(title);
    box.appendChild(desc);
    listEl.replaceChildren(box);
  }

  function createReviewCard(review) {
    var card = document.createElement("article");
    card.className = "card review-card";
    card.setAttribute("data-id", review.id);

    var top = document.createElement("div");
    top.className = "review-top";

    var courseBadge = document.createElement("span");
    courseBadge.className = "course-pill";
    courseBadge.textContent = review.courseCode;

    var ratingBadge = document.createElement("div");
    ratingBadge.className = "review-rating-badge";
    ratingBadge.appendChild(createStarsElement(review.rating));

    var ratingText = document.createElement("span");
    ratingText.textContent = review.rating + " / 5";
    ratingBadge.appendChild(ratingText);

    top.appendChild(courseBadge);
    top.appendChild(ratingBadge);

    var commentEl = document.createElement("p");
    commentEl.className = "review-comment";
    commentEl.textContent = review.comment;

    var actions = document.createElement("div");
    actions.className = "review-actions";

    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-secondary btn-sm";
    editBtn.setAttribute("data-action", "edit");
    editBtn.textContent = "Edit";

    var deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger btn-sm";
    deleteBtn.setAttribute("data-action", "delete");
    deleteBtn.textContent = "Delete";

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(top);
    card.appendChild(commentEl);
    card.appendChild(actions);

    return card;
  }

  function render() {
    var allReviews = readReviews();
    var query = searchInput.value.trim().toUpperCase();

    var shownReviews = query
      ? allReviews.filter(function (r) {
          return String(r.courseCode || "").toUpperCase().indexOf(query) !== -1;
        })
      : allReviews;

    renderAverage(shownReviews);

    if (shownReviews.length === 0) {
      renderEmptyState(allReviews.length > 0, query);
      return;
    }

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < shownReviews.length; i++) {
      fragment.appendChild(createReviewCard(shownReviews[i]));
    }
    listEl.replaceChildren(fragment);
  }

  document.addEventListener("reviews-changed", render);
  searchInput.addEventListener("input", render);

  render();
})();
