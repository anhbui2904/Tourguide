const filterButtons = Array.from(document.querySelectorAll(".time-selection__card"));
const filterStatus = document.getElementById("tour-filter-status");
const tourListGrid = document.getElementById("tour-list-grid");
const browseTourTriggers = Array.from(document.querySelectorAll('[data-action="browse-tours"]'));
const byTimeSection = document.getElementById("by-time");
const tours = Array.isArray(window.TOURS) ? window.TOURS : [];
const resolveLang = () => {
  if (window.TOURGUIDE_LANG === "vi" || window.TOURGUIDE_LANG === "en") {
    return window.TOURGUIDE_LANG;
  }
  try {
    const saved = window.localStorage.getItem("tourguide-language");
    if (saved === "vi" || saved === "en") return saved;
  } catch (_) {}
  const htmlLang = (document.documentElement.lang || "").toLowerCase();
  return htmlLang === "vi" ? "vi" : "en";
};
const lang = resolveLang();
const t = (en, vi) => (lang === "vi" ? vi : en);
const detailLangParam = `lang=${encodeURIComponent(lang)}`;

let activeFilter = null;

const renderTours = (filter) => {
  const matchedTours = tours.filter((tour) => tour.durationKey === filter);

  if (!matchedTours.length) {
    tourListGrid.innerHTML = "";
    filterStatus.textContent = t(
      "No tours available for this time slot yet.",
      "Hiện chưa có tour cho khung thời gian này."
    );
    return;
  }

  tourListGrid.innerHTML = matchedTours
    .map(
      (tour) => {
        const title = t(tour.title, tour.titleVi || tour.title);
        const shortInfo = t(tour.shortInfo, tour.shortInfoVi || tour.shortInfo);
        return `
      <article class="tour-card">
        <img class="tour-card__image" src="${tour.image}" alt="${title}" />
        <h4 class="tour-card__name">${title}</h4>
        <p class="tour-card__info">${tour.durationLabel} • ${shortInfo}</p>
        <a class="tour-card__link" href="tour-detail.html?id=${encodeURIComponent(tour.id)}&${detailLangParam}">${t("View details", "Xem chi tiết")}</a>
      </article>
    `;
      }
    )
    .join("");
};

const setStatus = (filter) => {
  const label = filterButtons.find((btn) => btn.dataset.filter === filter)?.querySelector(
    ".time-selection__label"
  )?.textContent;
  filterStatus.textContent = `${t("Suggested tours for:", "Tour gợi ý cho:")} ${label ?? filter}`;
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === activeFilter;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    setStatus(activeFilter);
    renderTours(activeFilter);
    tourListGrid.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

browseTourTriggers.forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    byTimeSection?.scrollIntoView({ behavior: "smooth", block: "start" });

    if (activeFilter) {
      return;
    }

    const defaultButton = filterButtons.find((btn) => btn.dataset.filter === "tonight");
    defaultButton?.click();
  });
});
