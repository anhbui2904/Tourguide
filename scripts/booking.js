const params = new URLSearchParams(window.location.search);
const tourId = params.get("id");
const tours = Array.isArray(window.TOURS) ? window.TOURS : [];
const summaryRoot = document.getElementById("tour-summary-root");
const backToTourLink = document.getElementById("back-to-tour-link");
const form = document.getElementById("booking-form");
const lang = window.TOURGUIDE_LANG || "en";
const t = (en, vi) => (lang === "vi" ? vi : en);

const fallbackSummary = {
  title: "Tour not found",
  description:
    t(
      "The selected tour is unavailable. You can still send a booking request and we will suggest an alternative.",
      "Tour đã chọn hiện không khả dụng. Bạn vẫn có thể gửi yêu cầu đặt tour và chúng tôi sẽ gợi ý phương án phù hợp."
    ),
  image:
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1200&q=80",
  durationLabel: "TBD",
  price: "TBD",
  pickup: "Shared after confirmation",
  returnTime: "Shared after confirmation",
  shortInfo: t("Our team will follow up quickly with matching options.", "Đội ngũ sẽ phản hồi nhanh với lựa chọn phù hợp.")
};

const tour = tours.find((item) => item.id === tourId);
const selectedTour = tour
  ? {
      ...tour,
      returnTime:
        tour.durationKey === "tonight"
          ? "Back by 9:30 PM"
          : tour.durationKey === "weekend"
          ? "Return by end of day 2"
          : t("Return time shared after booking", "Thời gian về sẽ được xác nhận sau khi đặt")
    }
  : fallbackSummary;

if (tourId) {
  backToTourLink.href = `tour-detail.html?id=${encodeURIComponent(tourId)}`;
}

summaryRoot.innerHTML = `
  <h2>${t("Tour summary", "Tóm tắt tour")}</h2>
  <img class="booking-summary__image" src="${selectedTour.image}" alt="${selectedTour.title}" />
  <h3 class="booking-summary__title">${selectedTour.title}</h3>
  <p class="booking-summary__description">${selectedTour.description}</p>
  <ul class="booking-summary__meta">
    <li><strong>${t("Duration", "Thời lượng")}:</strong> ${selectedTour.durationLabel}</li>
    <li><strong>${t("Price", "Giá")}:</strong> ${t("From", "Từ")} ${selectedTour.price}</li>
    <li><strong>${t("Pickup", "Đón khách")}:</strong> ${selectedTour.pickup}</li>
    <li><strong>${t("Return", "Kết thúc")}:</strong> ${selectedTour.returnTime}</li>
  </ul>
  <p class="booking-summary__highlight">${selectedTour.shortInfo}</p>
`;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const requiredFields = [
    { name: "fullName", label: t("Full name", "Họ và tên") },
    { name: "email", label: "Email" },
    { name: "phone", label: "WhatsApp / Phone" },
    { name: "tourDate", label: t("Tour date", "Ngày đi tour") },
    { name: "guests", label: t("Number of guests", "Số lượng khách") },
    { name: "pickupLocation", label: t("Pickup location", "Điểm đón") }
  ];

  const missingLabels = requiredFields
    .filter(({ name }) => {
      const field = form.elements.namedItem(name);
      if (!field || typeof field.value !== "string") return true;
      return !field.value.trim();
    })
    .map(({ label }) => label);

  if (missingLabels.length) {
    window.alert(
      t(
        `Please fill in all required fields: ${missingLabels.join(", ")}.`,
        `Vui lòng điền đầy đủ các trường bắt buộc: ${missingLabels.join(", ")}.`
      )
    );
    const firstMissing = requiredFields.find(({ label }) => missingLabels.includes(label));
    if (firstMissing) {
      const field = form.elements.namedItem(firstMissing.name);
      if (field && typeof field.focus === "function") field.focus();
    }
    return;
  }

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const formData = new FormData(form);
  const successParams = new URLSearchParams({
    tour: selectedTour.title,
    date: String(formData.get("tourDate") || ""),
    guests: String(formData.get("guests") || ""),
    pickup: String(formData.get("pickupLocation") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || "")
  });

  window.location.href = `booking-success.html?${successParams.toString()}`;
});
