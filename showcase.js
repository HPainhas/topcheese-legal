(() => {
  const showcase = document.getElementById("showcase");
  if (!showcase) return;

  const steps = [...showcase.querySelectorAll(".step")];
  const screens = [...showcase.querySelectorAll(".phone-screen")];
  const widgets = [...showcase.querySelectorAll(".stage-widget")];
  const glow = showcase.querySelector(".stage-glow");
  const stageCopy = showcase.querySelector(".stage-copy");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!steps.length) return;

  let active = 0;
  let ticking = false;

  const setStep = (index) => {
    if (index === active && showcase.dataset.ready === "true") return;
    active = index;
    showcase.dataset.ready = "true";
    showcase.dataset.step = String(index);

    steps.forEach((step, i) => {
      step.classList.toggle("is-active", i === index);
    });
    screens.forEach((screen, i) => {
      const on = i === index;
      screen.classList.toggle("is-active", on);
      screen.setAttribute("aria-hidden", on ? "false" : "true");
    });
    widgets.forEach((widget, i) => {
      const on = i === index;
      widget.classList.toggle("is-on", on);
      widget.setAttribute("aria-hidden", on ? "false" : "true");
    });

    if (stageCopy) {
      const step = steps[index];
      stageCopy.querySelector(".step-index").textContent =
        step.querySelector(".step-index").textContent;
      stageCopy.querySelector("h3").textContent = step.querySelector("h3").textContent;
      stageCopy.querySelector("p:last-child").textContent =
        step.querySelector("p:last-child").textContent;
    }
  };

  const documentTop = (el) => {
    let top = 0;
    let node = el;
    while (node) {
      top += node.offsetTop;
      node = node.offsetParent;
    }
    return top;
  };

  const nearestStep = () => {
    const narrow = window.innerWidth <= 959;
    if (narrow) {
      const host = showcase.querySelector(".showcase-steps");
      const marker = window.scrollY + window.innerHeight - 14.5 * 16 + 36;
      const local = marker - documentTop(host);
      let best = 0;
      let edge = 0;
      steps.forEach((step, i) => {
        if (local >= edge) best = i;
        edge += step.offsetHeight;
      });
      return best;
    }

    const mid = window.innerHeight * 0.5;
    let best = 0;
    let bestDist = Infinity;
    steps.forEach((step, i) => {
      const rect = step.getBoundingClientRect();
      const dist = Math.abs((rect.top + rect.bottom) / 2 - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-inview", entry.isIntersecting);
      });
    },
    { rootMargin: "-18% 0px -18% 0px", threshold: 0.35 }
  );
  steps.forEach((step) => observer.observe(step));

  const onFrame = () => {
    ticking = false;
    setStep(nearestStep());

    if (reduceMotion.matches || !glow) return;
    const rect = showcase.getBoundingClientRect();
    const span = Math.max(1, rect.height - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / span));
    glow.style.setProperty("--parallax", `${(progress - 0.5) * 28}px`);
  };

  const requestTick = () => {
    setStep(nearestStep());
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onFrame);
  };

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick);
  setStep(0);
  onFrame();
})();

(() => {
  const nodes = [
    ...document.querySelectorAll(
      ".section-head, .bento .card, .about-card, .status, .legal-header, .legal .intro, .legal .section, .site-footer .wrap"
    ),
  ];
  if (!nodes.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) {
    nodes.forEach((node) => node.classList.add("is-inview"));
    return;
  }

  nodes.forEach((node) => node.classList.add("reveal"));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-inview");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.16 }
  );
  nodes.forEach((node) => observer.observe(node));
  window.setTimeout(() => {
    nodes.forEach((node) => node.classList.add("is-inview"));
  }, 1800);
})();

(() => {
  const hero = document.querySelector(".hero");
  const bloom = hero && hero.querySelector(".hero-bloom");
  if (!hero || !bloom) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let ticking = false;

  const onFrame = () => {
    ticking = false;
    if (reduceMotion.matches) {
      bloom.style.transform = "";
      return;
    }
    const shift = Math.min(48, window.scrollY * 0.08);
    bloom.style.transform = `translate3d(0, ${shift}px, 0)`;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onFrame);
    },
    { passive: true }
  );
})();
