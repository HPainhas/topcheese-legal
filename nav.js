const nav = document.getElementById("site-nav");
const toggle = document.querySelector(".nav-toggle");

function setMenu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}

toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".site-header")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});

const showcaseHash = window.matchMedia("(max-width: 959px)");
const sendShowcaseHashToFeatures = () => {
  if (!showcaseHash.matches || location.hash !== "#showcase") return;
  const features = document.getElementById("features");
  if (!features) return;
  history.replaceState(null, "", `${location.pathname}${location.search}#features`);
  features.scrollIntoView();
};
sendShowcaseHashToFeatures();
window.addEventListener("hashchange", sendShowcaseHashToFeatures);
showcaseHash.addEventListener("change", sendShowcaseHashToFeatures);

// Highlight the link for the section currently in view (home page only).
const links = [...nav.querySelectorAll('a[href^="#"]')];
if (links.length) {
  const visibleLinks = () =>
    links.filter((link) => {
      const target = document.querySelector(link.hash);
      return target && getComputedStyle(target).display !== "none";
    });
  const update = () => {
    const current = visibleLinks();
    const line = window.innerHeight * 0.4;
    const atTop = window.scrollY < 80;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    links.forEach((link) => link.removeAttribute("aria-current"));
    current.forEach((link, i) => {
      const rect = document.querySelector(link.hash).getBoundingClientRect();
      const active = atTop
        ? link.hash === "#showcase"
        : atBottom
          ? i === current.length - 1
          : rect.top <= line && rect.bottom > line;
      if (active) link.setAttribute("aria-current", "location");
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}
