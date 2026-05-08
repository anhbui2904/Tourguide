(() => {
  const WHATSAPP_PHONE_DIGITS = "842204679";
  const VIBER_PHONE_DIGITS = "84842204679";

  const isMobileDevice = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const isOurWhatsAppDigits = (digits) =>
    digits === WHATSAPP_PHONE_DIGITS || digits === "84842204679";

  const buildWebUrl = (text) =>
    text
      ? `https://web.whatsapp.com/send?phone=${WHATSAPP_PHONE_DIGITS}&text=${encodeURIComponent(text)}`
      : `https://web.whatsapp.com/send?phone=${WHATSAPP_PHONE_DIGITS}`;

  const buildAppUrl = (text) =>
    text
      ? `whatsapp://send?phone=${WHATSAPP_PHONE_DIGITS}&text=${encodeURIComponent(text)}`
      : `whatsapp://send?phone=${WHATSAPP_PHONE_DIGITS}`;

  const buildViberChatUrl = () => `viber://chat?number=${VIBER_PHONE_DIGITS}`;

  window.openTourguideWhatsApp = (text) => {
    window.location.href = isMobileDevice() ? buildAppUrl(text) : buildWebUrl(text);
  };

  document.addEventListener(
    "click",
    (event) => {
      const anchor = event.target.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      let url;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      if (url.protocol === "viber:") {
        if (!isMobileDevice()) return;
        event.preventDefault();
        window.location.href = buildViberChatUrl();
        return;
      }

      const host = url.hostname.replace(/^www\./, "");
      const isWaMe = host === "wa.me";
      const isApiSend =
        host === "api.whatsapp.com" &&
        url.pathname.replace(/\/+$/, "").toLowerCase().endsWith("/send");

      if (!isWaMe && !isApiSend) return;

      let phoneFromPath = "";
      if (isWaMe) {
        phoneFromPath = url.pathname.replace(/^\//, "").split("/")[0] || "";
      } else {
        phoneFromPath = (url.searchParams.get("phone") || "").replace(/\D/g, "");
      }

      if (!isOurWhatsAppDigits(phoneFromPath)) return;

      event.preventDefault();
      const text = url.searchParams.get("text") || "";
      window.openTourguideWhatsApp(text);
    },
    true
  );
})();
