const params = new URLSearchParams(window.location.search);
const summaryRoot = document.getElementById("success-summary-root");
const lang = window.TOURGUIDE_LANG || "en";
const t = (en, vi) => (lang === "vi" ? vi : en);

const formatDate = (value) => {
  if (!value) return t("Not provided", "Chưa cung cấp");
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
};

const getContactMethod = () => {
  const hasEmail = Boolean(params.get("email"));
  const hasPhone = Boolean(params.get("phone"));

  if (hasEmail && hasPhone) return t("Email and WhatsApp/Phone", "Email và WhatsApp/Điện thoại");
  if (hasEmail) return "Email";
  if (hasPhone) return t("WhatsApp/Phone", "WhatsApp/Điện thoại");
  return t("Email and/or WhatsApp/Phone", "Email và/hoặc WhatsApp/Điện thoại");
};

const summaryItems = [
  { label: t("Tour name", "Tên tour"), value: params.get("tour") || t("Not provided", "Chưa cung cấp") },
  { label: t("Tour date", "Ngày tour"), value: formatDate(params.get("date")) },
  {
    label: t("Number of guests", "Số lượng khách"),
    value: params.get("guests") || t("Not provided", "Chưa cung cấp")
  },
  {
    label: t("Pickup location", "Điểm đón"),
    value: params.get("pickup") || t("Not provided", "Chưa cung cấp")
  },
  { label: t("Contact method", "Phương thức liên hệ"), value: getContactMethod() }
];

summaryRoot.innerHTML = summaryItems
  .map((item) => `<dt>${item.label}:</dt><dd>${item.value}</dd>`)
  .join("");
