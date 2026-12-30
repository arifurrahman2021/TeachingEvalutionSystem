/**
 * 3.2 list.js - List and average
 * Shared localStorage key: "reviews"
 * Fields per review: { id, courseCode, rating, comment }
 */
(function () {
  const STORAGE_KEY = "reviews";

  function getReviews() {
    if (
      window.CourseReviewStore &&
      typeof window.CourseReviewStore.getReviews === "function"
    ) {
      return window.CourseReviewStore.getReviews();
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function ensureListElements() {
    let listEl = document.getElementById("review-list");
    let searchEl = document.getElementById("search-course");
    let avgEl = document.getElementById("average-rating");

    if (listEl && searchEl && avgEl) {
      return { listEl: listEl, searchEl: searchEl, avgEl: avgEl };
    }

    const container =
      document.getElementById("list-section") || document.body;

    const section = document.createElement("section");
    section.id = "list-review-wrapper";
    section.innerHTML =
      '<h2>Course Reviews</h2>' +
      '<div>' +
      '  <label for="search-course">Search by Course Code</label>' +
      '  <input type="text" id="search-course" placeholder="Filter by course code..." />' +
      '</div>' +
      '<p>Average Rating: <strong id="average-rating">N/A</strong></p>' +
      '<ul id="review-list"></ul>';

    container.appendChild(section);

    return {
      listEl: document.getElementById("review-list"),
      searchEl: document.getElementById("search-course"),
      avgEl: document.getElementById("average-rating")
    };
  }

  function formatAverage(reviews) {
    if (!reviews.length) return "N/A";
    const total = reviews.reduce(function (sum, item) {
      return sum + Number(item.rating || 0);
    }, 0);
    const avg = total / reviews.length;
    return Number.isInteger(avg) ? String(avg) : avg.toFixed(2).replace(/\.?0+$/, "");
  }

  function renderReviews() {
    const els = ensureListElements();
    const query = els.searchEl ? els.searchEl.value.trim().toLowerCase() : "";
    const allReviews = getReviews();

    const filtered = query
      ? allReviews.filter(function (review) {
          return String(review.courseCode || "")
            .toLowerCase()
            .includes(query);
        })
      : allReviews;

    if (els.avgEl) {
      els.avgEl.textContent = formatAverage(filtered);
    }

    if (!els.listEl) return;
    els.listEl.innerHTML = "";

    if (!filtered.length) {
      const emptyItem = document.createElement("li");
      emptyItem.textContent = "No reviews found.";
      els.listEl.appendChild(emptyItem);
      return;
    }

    filtered.forEach(function (review) {
      const li = document.createElement("li");
      li.dataset.reviewId = review.id || "";

      const title = document.createElement("strong");
      title.textContent = review.courseCode + " — Rating: " + review.rating + "/5";

      const commentP = document.createElement("p");
      commentP.textContent = review.comment;

      const actions = document.createElement("div");

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.className = "edit-review-btn";
      editBtn.dataset.reviewId = review.id || "";
      editBtn.addEventListener("click", function () {
        if (typeof window.editReview === "function") {
          window.editReview(review.id);
        }
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "delete-review-btn";
      deleteBtn.dataset.reviewId = review.id || "";
      deleteBtn.addEventListener("click", function () {
        if (typeof window.deleteReview === "function") {
          window.deleteReview(review.id);
        }
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(title);
      li.appendChild(commentP);
      li.appendChild(actions);
      els.listEl.appendChild(li);
    });
  }

  window.renderReviews = renderReviews;

  function initList() {
    const els = ensureListElements();
    if (els.searchEl && els.searchEl.dataset.bound !== "true") {
      els.searchEl.dataset.bound = "true";
      els.searchEl.addEventListener("input", renderReviews);
    }
    window.addEventListener("reviewsUpdated", renderReviews);
    renderReviews();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initList);
  } else {
    initList();
  }
})();
