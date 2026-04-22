const params = new URLSearchParams(window.location.search);
const tourId = params.get("id");
const tours = Array.isArray(window.TOURS) ? window.TOURS : [];
const root = document.getElementById("tour-detail-root");
const lang = window.TOURGUIDE_LANG || "en";
const t = (en, vi) => (lang === "vi" ? vi : en);

const tour = tours.find((item) => item.id === tourId);

if (!tour) {
  root.innerHTML = `
    <section class="detail-card">
      <div class="detail-card__body">
        <h1 class="detail-card__title">Tour not found</h1>
        <p class="detail-card__desc">${t(
          "The selected tour does not exist or has been updated.",
          "Tour đã chọn không tồn tại hoặc đã được cập nhật."
        )}</p>
        <a class="detail-btn detail-btn--secondary" href="index.html#by-time">${t(
          "Back to tour list",
          "Quay lại danh sách tour"
        )}</a>
      </div>
    </section>
  `;
} else {
  root.innerHTML = `
    <article class="detail-card">
      <img class="detail-card__image" src="${tour.image}" alt="${tour.title}" />
      <div class="detail-card__body">
        <h1 class="detail-card__title">${tour.title}</h1>
        <p class="detail-card__desc">${tour.description}</p>
        <div class="detail-meta">
          <div class="detail-meta__item">
            <span class="detail-meta__label">${t("Duration", "Thời lượng")}</span>
            <span class="detail-meta__value">${tour.durationLabel}</span>
          </div>
          <div class="detail-meta__item">
            <span class="detail-meta__label">${t("Price", "Giá")}</span>
            <span class="detail-meta__value">${tour.price}</span>
          </div>
          <div class="detail-meta__item">
            <span class="detail-meta__label">${t("Pickup", "Đón khách")}</span>
            <span class="detail-meta__value">${tour.pickup}</span>
          </div>
        </div>
        <h2 class="detail-section-title">${t("Itinerary", "Lịch trình")}</h2>
        <ol class="detail-itinerary">
          ${tour.itinerary.map((step) => `<li>${step}</li>`).join("")}
        </ol>
        <div class="detail-actions">
          <a href="booking.html?id=${encodeURIComponent(tour.id)}" class="detail-btn detail-btn--primary">${t(
            "Book now",
            "Đặt ngay"
          )}</a>
          <a href="index.html#by-time" class="detail-btn detail-btn--secondary">${t(
            "Back to suggested tours",
            "Quay lại tour gợi ý"
          )}</a>
        </div>
      </div>
    </article>
  `;
}
