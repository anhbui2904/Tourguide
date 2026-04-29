const params = new URLSearchParams(window.location.search);
const tourId = params.get("id");
const tours = Array.isArray(window.TOURS) ? window.TOURS : [];
const root = document.getElementById("tour-detail-root");
const resolveLang = () => {
  const fromUrl = params.get("lang");
  if (fromUrl === "vi" || fromUrl === "en") return fromUrl;
  try {
    const saved = window.localStorage.getItem("tourguide-language");
    if (saved === "vi" || saved === "en") return saved;
  } catch (_) {}
  const htmlLang = (document.documentElement.lang || "").toLowerCase();
  return htmlLang === "vi" ? "vi" : "en";
};
const lang = resolveLang();
const t = (en, vi) => (lang === "vi" ? vi : en);
const setHomeHref = (language) => (language === "vi" ? "index-vi.html" : "index-en.html");

document.documentElement.lang = lang;
window.TOURGUIDE_LANG = lang;
try {
  window.localStorage.setItem("tourguide-language", lang);
} catch (_) {}

const logo = document.querySelector(".site-header__logo");
if (logo) {
  logo.setAttribute("href", setHomeHref(lang));
}

const languageSelect = document.getElementById("site-language-select");
if (languageSelect) {
  languageSelect.value = lang;
  languageSelect.addEventListener("change", () => {
    const nextLang = languageSelect.value;
    if (nextLang !== "vi" && nextLang !== "en") return;
    try {
      window.localStorage.setItem("tourguide-language", nextLang);
    } catch (_) {}
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("lang", nextLang);
    window.location.href = nextUrl.toString();
  });
}

const tour = tours.find((item) => item.id === tourId);
const backToIndexHref = `${setHomeHref(lang)}#by-time`;

if (!tour) {
  root.innerHTML = `
    <section class="detail-card">
      <div class="detail-card__body">
        <h1 class="detail-card__title">Tour not found</h1>
        <p class="detail-card__desc">${t(
          "The selected tour does not exist or has been updated.",
          "Tour đã chọn không tồn tại hoặc đã được cập nhật."
        )}</p>
        <a class="detail-btn detail-btn--secondary" href="${backToIndexHref}">${t(
          "Back to tour list",
          "Quay lại danh sách tour"
        )}</a>
      </div>
    </section>
  `;
} else {
  const title = t(tour.title, tour.titleVi || tour.title);
  const description = t(tour.description, tour.descriptionVi || tour.description);
  const pickup = t(tour.pickup, tour.pickupVi || tour.pickup);
  const itinerary = lang === "vi" && Array.isArray(tour.itineraryVi) ? tour.itineraryVi : tour.itinerary;
  const bookingHref = `booking.html?id=${encodeURIComponent(tour.id)}&lang=${encodeURIComponent(lang)}`;

  root.innerHTML = `
    <article class="detail-card">
      <img class="detail-card__image" src="${tour.image}" alt="${title}" />
      <div class="detail-card__body">
        <h1 class="detail-card__title">${title}</h1>
        <p class="detail-card__desc">${description}</p>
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
            <span class="detail-meta__value">${pickup}</span>
          </div>
        </div>
        <h2 class="detail-section-title">${t("Itinerary", "Lịch trình")}</h2>
        <ol class="detail-itinerary">
          ${itinerary.map((step) => `<li>${step}</li>`).join("")}
        </ol>
        <div class="detail-actions">
          <a href="${bookingHref}" class="detail-btn detail-btn--primary">${t(
            "Book now",
            "Đặt ngay"
          )}</a>
          <a href="${backToIndexHref}" class="detail-btn detail-btn--secondary">${t(
            "Back to suggested tours",
            "Quay lại tour gợi ý"
          )}</a>
        </div>
      </div>
    </article>
  `;
}
