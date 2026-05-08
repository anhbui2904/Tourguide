(() => {
  const isMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const resolvedInviteUrl = () => {
    const raw = String(window.TOURGUIDE_LINE_ADD_URL || "").trim();
    if (raw) return raw;
    const id = String(window.TOURGUIDE_LINE_ID || "").trim();
    if (!id) return "";
    return `https://line.me/R/ti/p/${encodeURIComponent(id)}`;
  };

  const isLineHost = (hostname) => /^([a-z.]*\.)?line\.me$/i.test(String(hostname || "").replace(/^www\./, ""));

  const isBareLineHome = (url) => isLineHost(url.hostname) && (url.pathname === "/" || url.pathname === "");

  const hasLineFriendPath = (url) => /ti\/p\//i.test(url.pathname || "");

  const rewriteLineLinks = () => {
    const invite = resolvedInviteUrl();
    if (!invite) return;
    let inviteUrl;
    try {
      inviteUrl = new URL(invite);
    } catch {
      return;
    }
    if (!hasLineFriendPath(inviteUrl)) return;

    document.querySelectorAll('a[href*="line.me"]').forEach((a) => {
      try {
        const u = new URL(a.getAttribute("href") || "", window.location.href);
        if (!isLineHost(u.hostname)) return;
        if (isBareLineHome(u)) a.href = invite;
      } catch (_) {}
    });
  };

  document.addEventListener(
    "click",
    (event) => {
      if (!isMobile()) return;
      const anchor = event.target.closest("a[href*='line.me']");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      let url;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (!isLineHost(url.hostname)) return;
      if (!hasLineFriendPath(url)) return;
      event.preventDefault();
      window.location.href = href;
    },
    true
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", rewriteLineLinks);
  } else {
    rewriteLineLinks();
  }
})();
