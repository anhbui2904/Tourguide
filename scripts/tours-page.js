const allTours = Array.isArray(window.TOURS) ? window.TOURS : [];
const grid = document.getElementById("tours-grid");
const resultInfo = document.getElementById("tours-result-info");
const timeFilterGroup = document.getElementById("time-filter-group");
const serviceFilterGroup = document.getElementById("service-filter-group");
const timeSelect = document.getElementById("tour-time-select");
const serviceSelect = document.getElementById("tour-service-select");
const lang = window.TOURGUIDE_LANG || "en";
const t = (en, vi) => (lang === "vi" ? vi : en);
const detailLangParam = `lang=${encodeURIComponent(lang)}`;

let activeTime = "";
const activeServices = new Set();

const serviceByTourId = {
  "old-quarter-night-walk": ["hotel-pickup", "private"],
  "hanoi-evening-food-tour": ["hotel-pickup"],
  "water-puppet-show-dinner": ["hotel-pickup", "private"],
  "west-lake-sunset-ride": ["private"],
  "train-street-photo-tour": ["private"],
  "hanoi-highlights-express": ["hotel-pickup", "airport-drop-off"],
  "hanoi-cultural-half-day": ["hotel-pickup", "private"],
  "full-day-hanoi-culture": ["hotel-pickup", "airport-drop-off"],
  "hanoi-city-unlocked": ["private", "airport-drop-off"],
  "ninh-binh-weekend-escape": ["hotel-pickup"],
  "hanoi-weekend-signature": ["hotel-pickup", "private"]
};

const getServices = (tourId) => serviceByTourId[tourId] || [];

const syncTimeControls = () => {
  [...timeFilterGroup.querySelectorAll("[data-time]")].forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.time === activeTime);
  });

  if (timeSelect) {
    timeSelect.value = activeTime;
  }
};

const syncServiceControls = () => {
  [...serviceFilterGroup.querySelectorAll("[data-service]")].forEach((chip) => {
    chip.classList.toggle("is-active", activeServices.has(chip.dataset.service));
  });

  if (serviceSelect) {
    serviceSelect.value = activeServices.size === 1 ? [...activeServices][0] : "";
  }
};

const matchesFilters = (tour) => {
  const matchTime = !activeTime || tour.durationKey === activeTime;
  const tourServices = getServices(tour.id);
  const matchServices = [...activeServices].every((service) => tourServices.includes(service));
  return matchTime && matchServices;
};

const render = () => {
  const filtered = allTours.filter(matchesFilters);
  resultInfo.textContent = t(`Showing ${filtered.length} tours`, `Hiển thị ${filtered.length} tour`);

  if (!filtered.length) {
    grid.innerHTML = `
      <article class="tour-item">
        <div class="tour-item__body">
          <h3 class="tour-item__title">${t("No matching tours", "Không có tour phù hợp")}</h3>
          <p class="tour-item__desc">${t(
            "Try removing one or more filters to see available options.",
            "Hãy bỏ bớt một hoặc nhiều bộ lọc để xem các lựa chọn khả dụng."
          )}</p>
        </div>
      </article>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (tour) => {
        const title = t(tour.title, tour.titleVi || tour.title);
        const description = t(tour.description, tour.descriptionVi || tour.description);
        const pickup = t(tour.pickup, tour.pickupVi || tour.pickup);
        return `
        <article class="tour-item">
          <img src="${tour.image}" alt="${title}" />
          <div class="tour-item__body">
            <h3 class="tour-item__title">${title}</h3>
            <p class="tour-item__desc">${description}</p>
            <ul class="tour-item__meta">
              <li><strong>${t("Duration", "Thời lượng")}:</strong> ${tour.durationLabel}</li>
              <li><strong>${t("Price", "Giá")}:</strong> ${tour.price}</li>
              <li><strong>${t("Pickup", "Đón khách")}:</strong> ${pickup}</li>
            </ul>
            <div class="tour-item__actions">
              <a href="tour-detail.html?id=${encodeURIComponent(tour.id)}&${detailLangParam}">${t("View details", "Xem chi tiết")}</a>
            </div>
          </div>
        </article>
      `;
      }
    )
    .join("");
};

timeFilterGroup.addEventListener("click", (event) => {
  const button = event.target.closest("[data-time]");
  if (!button) return;

  const nextTime = button.dataset.time || "";
  activeTime = activeTime === nextTime ? "" : nextTime;
  syncTimeControls();
  render();
});

serviceFilterGroup.addEventListener("click", (event) => {
  const button = event.target.closest("[data-service]");
  if (!button) return;

  const service = button.dataset.service;
  if (!service) return;

  if (activeServices.has(service)) {
    activeServices.delete(service);
  } else {
    activeServices.add(service);
  }

  syncServiceControls();
  render();
});

if (timeSelect) {
  timeSelect.addEventListener("change", () => {
    activeTime = timeSelect.value;
    syncTimeControls();
    render();
  });
}

if (serviceSelect) {
  serviceSelect.addEventListener("change", () => {
    activeServices.clear();
    if (serviceSelect.value) {
      activeServices.add(serviceSelect.value);
    }
    syncServiceControls();
    render();
  });
}

render();
