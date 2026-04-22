(() => {
  const STORAGE_KEY = "tourguide-language";
  const supported = new Set(["en", "vi"]);
  const url = new URL(window.location.href);
  const langFromUrl = url.searchParams.get("lang");
  let saved = null;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch (_) {
    saved = null;
  }
  const lang = supported.has(langFromUrl) ? langFromUrl : supported.has(saved) ? saved : "en";
  const t = (en, vi) => (lang === "vi" ? vi : en);

  window.TOURGUIDE_LANG = lang;
  document.documentElement.lang = lang;

  const setText = (selector, en, vi) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.textContent = t(en, vi);
  };
  const setPlaceholder = (selector, en, vi) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.setAttribute("placeholder", t(en, vi));
  };

  const setMany = (items) => items.forEach(([selector, en, vi]) => setText(selector, en, vi));

  const path = window.location.pathname.toLowerCase();

  if (path.endsWith("/index.html") || path.endsWith("/tourguide/") || path.endsWith("/tourguide/index.html")) {
    setMany([
      [".site-header__nav a[href='tours.html']", "Tours", "Tour"],
      [".site-header__nav a[href='#by-time']", "By Time", "Theo thời gian"],
      [".site-header__nav a[href*='inquiryType=Private']", "Private Tours", "Tour riêng"],
      [".site-header__nav a[href='contact.html']", "Contact", "Liên hệ"],
      ["#hero-title", "Short tours for business travelers in Hanoi", "Tour ngắn cho khách công tác tại Hà Nội"],
      [".hero__sub", "Explore Hanoi after work, between meetings, or before your flight. Pickup available. Back on time.", "Khám phá Hà Nội sau giờ làm, giữa các cuộc họp hoặc trước chuyến bay. Có đón tại khách sạn. Về đúng giờ."],
      [".hero__btn--primary", "Browse tours", "Xem tour"],
      [".hero__btn--secondary", "Contact", "Liên hệ"],
      [".time-selection__eyebrow", "TIME-BASED SELECTION", "CHỌN THEO THỜI GIAN"],
      ["#time-selection-title", "Choose by your free time", "Chọn theo thời gian rảnh"],
      [".time-selection__label:nth-of-type(1)", "Tonight", "Tối nay"],
      [".tour-list__title", "Suggested tours", "Tour gợi ý"],
      ["#tour-filter-status", "Choose a time slot to see matching suggested tours.", "Chọn một khung giờ để xem tour phù hợp."],
      ["#why-choose-title", "WHY CHOOSE US", "VÌ SAO CHỌN CHÚNG TÔI"],
      ["#how-it-works-title", "HOW IT WORKS", "CÁCH HOẠT ĐỘNG"],
      [".final-cta__eyebrow", "FINAL CTA", "LỜI KÊU GỌI CUỐI"],
      ["#final-cta-title", "Only free tonight? Find a tour that fits your schedule.", "Chỉ rảnh tối nay? Tìm tour phù hợp lịch của bạn."],
      [".final-cta__btn--primary", "Browse tours", "Xem tour"],
      [".final-cta__btn--secondary", "Contact", "Liên hệ"]
    ]);
    const timeLabels = document.querySelectorAll(".time-selection__label");
    const labelMap = ["Tonight", "2-3 hours", "Half day", "1 day", "Weekend"];
    const viMap = ["Tối nay", "2-3 giờ", "Nửa ngày", "1 ngày", "Cuối tuần"];
    timeLabels.forEach((el, i) => {
      if (i < labelMap.length) el.textContent = t(labelMap[i], viMap[i]);
    });
    setMany([
      [".why-card__label:nth-of-type(1)", "Hotel pickup", "Đón tại khách sạn"]
    ]);
  } else if (path.endsWith("/tours.html")) {
    setMany([
      [".tours-header__nav a[href='index.html']", "Home", "Trang chủ"],
      [".tours-header__nav a[href='contact.html']", "Contact", "Liên hệ"],
      [".tours-hero h1", "Browse tours in Hanoi", "Khám phá tour tại Hà Nội"],
      [".tours-hero p", "Short tours and day trips for business travelers", "Tour ngắn và tour trong ngày cho khách công tác"],
      ["#time-filter-group [data-time='tonight']", "Tonight", "Tối nay"],
      ["#time-filter-group [data-time='2-3-hours']", "2-3 hours", "2-3 giờ"],
      ["#time-filter-group [data-time='half-day']", "Half day", "Nửa ngày"],
      ["#time-filter-group [data-time='1-day']", "1 day", "1 ngày"],
      ["#time-filter-group [data-time='weekend']", "Weekend", "Cuối tuần"],
      ["#service-filter-group [data-service='hotel-pickup']", "Hotel pickup", "Đón tại khách sạn"],
      ["#service-filter-group [data-service='private']", "Private", "Tour riêng"],
      ["#service-filter-group [data-service='airport-drop-off']", "Airport drop-off", "Trả sân bay"],
      [".tours-help p", "Need help choosing a tour?", "Cần hỗ trợ chọn tour?"],
      [".tours-help__actions a:first-child", "Contact us", "Liên hệ"],
      [".tours-help__actions a:last-child", "WhatsApp us", "Nhắn WhatsApp"]
    ]);
  } else if (path.endsWith("/booking.html")) {
    setMany([
      ["#back-to-tour-link", "Back to tour", "Quay lại tour"],
      [".booking-header__nav a[href='contact.html']", "Contact", "Liên hệ"],
      [".booking-title h1", "Book this tour", "Đặt tour này"],
      [".booking-title p", "Complete your booking request in a few steps.", "Hoàn tất yêu cầu đặt tour chỉ với vài bước."],
      [".booking-card--form h2", "Booking form", "Form đặt tour"],
      [".booking-form button", "Send booking request", "Gửi yêu cầu đặt tour"],
      [".booking-form__hint", "We will contact you to confirm availability and final details.", "Chúng tôi sẽ liên hệ để xác nhận chỗ và thông tin cuối cùng."],
      [".booking-strip a[href='#booking-policy-note']", "Fast confirmation", "Xác nhận nhanh"],
      [".booking-strip a[href='#pickup-location']", "Hotel pickup", "Đón khách sạn"],
      [".booking-strip a[href='contact.html#english-support']", "English support", "Hỗ trợ tiếng Anh"],
      [".booking-strip a[href='#booking-form-section']", "Easy booking", "Đặt dễ dàng"],
      [".booking-policy h2", "Before you submit", "Lưu ý trước khi gửi"],
      [".booking-policy li:nth-of-type(1)", "Free cancellation available", "Có hỗ trợ hủy miễn phí"],
      [".booking-policy li:nth-of-type(2)", "Pickup details confirmed after booking", "Thông tin điểm đón sẽ xác nhận sau khi đặt"],
      [".booking-policy li:nth-of-type(3)", "We will contact you by WhatsApp or email", "Chúng tôi sẽ liên hệ qua WhatsApp hoặc email"],
      [".booking-help h2", "Need help before booking?", "Cần hỗ trợ trước khi đặt?"]
    ]);
  } else if (path.endsWith("/booking-success.html")) {
    setMany([
      [".success-header__nav a[href='index.html']", "Home", "Trang chủ"],
      [".success-header__nav a[href='contact.html']", "Contact", "Liên hệ"],
      [".success-hero h1", "Booking request received", "Đã nhận yêu cầu đặt tour"],
      [".success-hero p:nth-of-type(1)", "Thank you. We have received your request for this tour.", "Cảm ơn bạn. Chúng tôi đã nhận yêu cầu đặt tour."],
      [".success-hero p:nth-of-type(2)", "We will contact you shortly by WhatsApp or email.", "Chúng tôi sẽ liên hệ sớm qua WhatsApp hoặc email."],
      [".success-hero__actions a[href='index.html']", "Back to Home", "Về trang chủ"],
      [".success-hero__actions a[href='contact.html']", "Contact us", "Liên hệ"],
      ["#summary-title", "Booking Summary", "Tóm tắt đặt tour"],
      ["#next-steps-title", "What Happens Next", "Các bước tiếp theo"],
      [".success-steps li:nth-of-type(1)", "We review your request", "Chúng tôi xem xét yêu cầu của bạn"],
      [".success-steps li:nth-of-type(2)", "We confirm availability", "Chúng tôi xác nhận tình trạng chỗ"],
      [".success-steps li:nth-of-type(3)", "We contact you with final details", "Chúng tôi liên hệ với thông tin cuối cùng"],
      [".success-help h2", "Need help now?", "Cần hỗ trợ ngay?"]
    ]);
  } else if (path.endsWith("/contact.html")) {
    setMany([
      [".contact-header__nav a[href='index.html']", "Back to Home", "Về trang chủ"],
      [".contact-hero__eyebrow", "CONTACT US", "LIÊN HỆ"],
      [".contact-hero h1", "Need help choosing a short tour in Hanoi?", "Cần hỗ trợ chọn tour ngắn tại Hà Nội?"],
      [".contact-hero p", "We help business travelers with:", "Chúng tôi hỗ trợ khách công tác với:"],
      [".contact-hero ul li:nth-of-type(1)", "evening tours", "tour buổi tối"],
      [".contact-hero ul li:nth-of-type(2)", "private tours", "tour riêng"],
      [".contact-hero ul li:nth-of-type(3)", "hotel pickup", "đón tại khách sạn"],
      [".contact-hero ul li:nth-of-type(4)", "airport drop-off", "trả sân bay"],
      [".contact-hero ul li:nth-of-type(5)", "last-minute requests", "yêu cầu phút chót"],
      [".contact-hero__actions a.btn--whatsapp", "Chat on WhatsApp", "Nhắn WhatsApp"],
      [".contact-hero__actions a.btn--secondary", "Send an inquiry", "Gửi yêu cầu"],
      ["#english-support .contact-hero__eyebrow", "ENGLISH SUPPORT", "HỖ TRỢ TIẾNG ANH"],
      ["#english-support h2", "Support in English for your booking", "Hỗ trợ tiếng Anh cho đặt tour"],
      ["#english-support p", "Our team can assist you quickly before and after booking.", "Đội ngũ có thể hỗ trợ nhanh trước và sau khi đặt tour."],
      ["#english-support ul li:nth-of-type(1)", "Tour recommendation by your free time", "Gợi ý tour theo khung thời gian rảnh"],
      ["#english-support ul li:nth-of-type(2)", "Pickup and return planning", "Lên kế hoạch điểm đón và điểm trả"],
      ["#english-support ul li:nth-of-type(3)", "Fast confirmation updates", "Cập nhật xác nhận nhanh"],
      ["#english-support ul li:nth-of-type(4)", "Support via WhatsApp or email", "Hỗ trợ qua WhatsApp hoặc email"],
      ["#english-support .contact-hero__actions a", "Chat with English support", "Nhắn bộ phận hỗ trợ tiếng Anh"],
      [".contact-main .contact-form-card h2", "Contact form", "Biểu mẫu liên hệ"],
      [".contact-form option:nth-of-type(1)", "Evening tour", "Tour buổi tối"],
      [".contact-form option:nth-of-type(2)", "Private tour", "Tour riêng"],
      [".contact-form option:nth-of-type(3)", "Airport drop-off", "Trả sân bay"],
      [".contact-form option:nth-of-type(4)", "Custom request", "Yêu cầu riêng"],
      [".contact-form button", "Send request", "Gửi yêu cầu"],
      [".quick-contact-card h2", "Quick contact", "Liên hệ nhanh"],
      [".quick-contact-card dt:nth-of-type(1)", "WhatsApp", "WhatsApp"],
      [".quick-contact-card dt:nth-of-type(2)", "Viber", "Viber"],
      [".quick-contact-card dt:nth-of-type(3)", "LINE", "LINE"],
      [".quick-contact-card dt:nth-of-type(4)", "Telegram", "Telegram"],
      [".quick-contact-card dt:nth-of-type(5)", "Email", "Email"],
      [".quick-contact-card dt:nth-of-type(6)", "Phone", "Điện thoại"],
      [".quick-contact-card dd:nth-of-type(1) a", "Chat now", "Nhắn ngay"],
      [".quick-contact-card dd:nth-of-type(2) a", "Message us", "Nhắn Viber"],
      [".quick-contact-card dd:nth-of-type(3) a", "Add us", "Thêm bạn"],
      [".quick-contact-card dd:nth-of-type(4) a", "Open chat", "Mở chat"],
      [".quick-contact-card__note", "Best for urgent requests.", "Phù hợp cho yêu cầu gấp."],
      [".contact-faq h2", "Extra info / FAQ", "Thông tin thêm / FAQ"]
    ]);
    setMany([
      [".contact-faq summary:nth-of-type(1)", "Can I request hotel pickup?", "Tôi có thể yêu cầu đón tại khách sạn không?"],
      [".contact-faq details:nth-of-type(1) p", "Yes. Hotel pickup is available for most tours in central Hanoi.", "Có. Dịch vụ đón khách sạn áp dụng cho hầu hết tour ở trung tâm Hà Nội."],
      [".contact-faq summary:nth-of-type(2)", "Can I ask for a private tour?", "Tôi có thể yêu cầu tour riêng không?"],
      [".contact-faq details:nth-of-type(2) p", "Yes. Private tours can be arranged based on your schedule.", "Có. Tour riêng có thể sắp xếp theo lịch của bạn."],
      [".contact-faq summary:nth-of-type(3)", "Can I book a same-day evening tour?", "Tôi có thể đặt tour tối trong ngày không?"],
      [".contact-faq details:nth-of-type(3) p", "Usually yes, subject to guide and transport availability.", "Thường là có, tùy theo tình trạng hướng dẫn viên và phương tiện."],
      [".contact-faq summary:nth-of-type(4)", "Can you arrange airport drop-off after the tour?", "Bạn có thể sắp xếp trả sân bay sau tour không?"],
      [".contact-faq details:nth-of-type(4) p", "Yes. Share your flight time and we can build it into your route.", "Có. Hãy gửi giờ bay để chúng tôi lồng ghép vào lịch trình."],
      [".contact-cta h2", "Need a quick answer tonight?", "Cần phản hồi nhanh tối nay?"],
      [".contact-cta a", "WhatsApp us now", "Nhắn WhatsApp ngay"]
    ]);
    setPlaceholder(".contact-form input[name='availableTime']", "e.g. Tonight after 6 PM", "VD: Tối nay sau 18:00");
  } else if (path.endsWith("/policy.html")) {
    setMany([
      [".policy-header__nav a[href='index.html']", "Back to Home", "Về trang chủ"],
      [".policy-header__nav a[href='contact.html']", "Contact", "Liên hệ"],
      [".policy-article h1", "Tourguide Policy", "Chính sách Tourguide"],
      [".policy-lead", "Welcome to Tourguide. By booking a tour or using our website, you agree to the following policies.", "Chào mừng đến với Tourguide. Khi đặt tour hoặc sử dụng website, bạn đồng ý với các chính sách sau."],
      [".policy-article section:nth-of-type(1) h2", "1. Booking and Payment", "1. Đặt chỗ và thanh toán"],
      [".policy-article section:nth-of-type(1) p", "All bookings are subject to availability. Customers are required to provide accurate personal information when making a reservation. Full or partial payment may be required to confirm a booking, depending on the selected tour.", "Mọi đặt chỗ phụ thuộc vào tình trạng còn chỗ. Khách hàng cần cung cấp thông tin cá nhân chính xác khi đặt tour. Tùy tour đã chọn, có thể cần thanh toán toàn bộ hoặc một phần để xác nhận."],
      [".policy-article section:nth-of-type(2) h2", "2. Cancellation and Refund", "2. Hủy tour và hoàn tiền"],
      [".policy-article section:nth-of-type(2) p", "Cancellations made in advance may be eligible for a partial or full refund, depending on the timing and the specific tour conditions. Last-minute cancellations or no-shows may not be refunded. Refund processing times may vary depending on the payment method.", "Yêu cầu hủy trước có thể được hoàn một phần hoặc toàn bộ tùy thời điểm và điều kiện tour cụ thể. Hủy sát giờ hoặc không tham gia có thể không được hoàn tiền. Thời gian xử lý hoàn tiền phụ thuộc phương thức thanh toán."],
      [".policy-article section:nth-of-type(3) h2", "3. Changes to Tours", "3. Thay đổi tour"],
      [".policy-article section:nth-of-type(3) p", "Tourguide reserves the right to modify tour schedules, itineraries, prices, or availability due to weather conditions, safety concerns, operational needs, or circumstances beyond our control. In such cases, we will try to inform customers as early as possible.", "Tourguide có quyền điều chỉnh lịch tour, hành trình, giá hoặc tình trạng phục vụ do thời tiết, an toàn, nhu cầu vận hành hoặc các yếu tố ngoài tầm kiểm soát. Trong trường hợp này, chúng tôi sẽ cố gắng thông báo sớm nhất có thể."],
      [".policy-article section:nth-of-type(4) h2", "4. Customer Responsibilities", "4. Trách nhiệm của khách hàng"],
      [".policy-article section:nth-of-type(4) p", "Customers are responsible for reviewing tour details carefully before booking. It is also the customer’s responsibility to arrive on time, carry the required documents, and follow instructions provided by guides or local partners during the trip.", "Khách hàng có trách nhiệm xem kỹ thông tin tour trước khi đặt. Đồng thời, khách cần đến đúng giờ, mang đủ giấy tờ cần thiết và tuân thủ hướng dẫn của hướng dẫn viên hoặc đối tác địa phương trong suốt chuyến đi."],
      [".policy-article section:nth-of-type(5) h2", "5. Travel Safety", "5. An toàn du lịch"],
      [".policy-article section:nth-of-type(5) p", "We aim to provide safe and enjoyable experiences. However, customers participate in tours at their own discretion and should ensure that they are physically fit for the activities included in the selected package.", "Chúng tôi hướng đến trải nghiệm an toàn và thoải mái. Tuy nhiên, khách tham gia tour theo quyết định cá nhân và cần đảm bảo tình trạng sức khỏe phù hợp với các hoạt động trong gói đã chọn."],
      [".policy-article section:nth-of-type(6) h2", "6. Privacy and Personal Information", "6. Quyền riêng tư và thông tin cá nhân"],
      [".policy-article section:nth-of-type(6) p", "We respect your privacy and only collect personal information necessary for booking, customer support, and service improvement. We do not sell customer data to third parties.", "Chúng tôi tôn trọng quyền riêng tư và chỉ thu thập thông tin cần thiết cho việc đặt tour, hỗ trợ khách hàng và cải thiện dịch vụ. Chúng tôi không bán dữ liệu khách hàng cho bên thứ ba."],
      [".policy-article section:nth-of-type(7) h2", "7. Liability", "7. Trách nhiệm pháp lý"],
      [".policy-article section:nth-of-type(7) p", "Tourguide is not responsible for delays, losses, injuries, or changes caused by natural disasters, transportation issues, government actions, or other events beyond reasonable control.", "Tourguide không chịu trách nhiệm với các chậm trễ, mất mát, chấn thương hoặc thay đổi do thiên tai, sự cố vận chuyển, quyết định từ cơ quan chức năng hoặc các sự kiện ngoài kiểm soát hợp lý."],
      [".policy-article section:nth-of-type(8) h2", "8. Contact Us", "8. Liên hệ"],
      [".policy-article section:nth-of-type(8) p", "For questions regarding bookings, cancellations, or policies, please contact our support team through the contact information provided on the website.", "Nếu bạn có câu hỏi về đặt tour, hủy tour hoặc chính sách, vui lòng liên hệ đội ngũ hỗ trợ qua thông tin liên hệ trên website."]
    ]);
  } else if (path.endsWith("/english-support.html")) {
    setMany([
      [".page-header__inner a[href='booking.html']", "Back to booking", "Quay lại đặt tour"],
      [".card h1", "English Support", "Hỗ trợ tiếng Anh"],
      [".card p", "Our team can assist you in English before and after booking.", "Đội ngũ của chúng tôi hỗ trợ bạn bằng tiếng Anh trước và sau khi đặt tour."],
      [".support-actions a[href='contact.html']", "Contact form", "Form liên hệ"],
      [".support-actions a[href*='wa.me']", "WhatsApp support", "Hỗ trợ qua WhatsApp"]
    ]);
  }

  const languageSelect = document.getElementById("site-language-select");
  if (!languageSelect) return;
  languageSelect.value = lang;
  languageSelect.addEventListener("change", () => {
    const nextLanguage = languageSelect.value;
    if (!supported.has(nextLanguage)) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch (_) {
      // Ignore storage errors and rely on URL param
    }

    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("lang", nextLanguage);
    window.location.href = nextUrl.toString();
  });
})();
