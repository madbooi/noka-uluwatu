(() => {
  const WA = "6281337961276";
  const NIGHTLY = 335000;
  let lang = "en";

  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -72 }); }
      });
    });
  }

  // Bespoke coastal lookbook GSAP motion (Noka Uluwatu: hero depth + portrait lookbook wave + surf distance board)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    const tl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-frame > img", { scale: 1.1, duration: 1.25, clearProps: "transform" }, 0)
      .from(".hero-tag", { y: 14, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, 0.15);
    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "chars", mask: "chars" });
      splits.push(sp);
      tl.from(sp.chars, { yPercent: 108, duration: 0.75, stagger: 0.025, clearProps: "transform" }, 0.2);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.75, clearProps: "transform" }, 0.2);
    }
    tl.from(".hero-sub", { y: 18, opacity: 0, duration: 0.55, clearProps: "transform,opacity" }, 0.45)
      .from(".hero-card", { y: 24, opacity: 0, duration: 0.65, clearProps: "transform,opacity" }, 0.4);

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.75, ease: "power3.out", clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".p-card", {
      y: 32, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".portrait-grid", start: "top 84%", once: true }
    });

    window.gsap.from(".dt-row", {
      x: -18, opacity: 0, duration: 0.45, stagger: 0.07, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".distance-table", start: "top 85%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  const burger = document.getElementById("burger");
  const drawer = document.getElementById("drawer");
  burger?.addEventListener("click", () => {
    const open = drawer.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
  });
  drawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    drawer.classList.remove("open");
    burger?.setAttribute("aria-expanded", "false");
    drawer.setAttribute("aria-hidden", "true");
  }));

  const cIn = document.getElementById("nCheckIn");
  const cOut = document.getElementById("nCheckOut");
  const rooms = document.getElementById("nRooms");
  const guests = document.getElementById("nGuests");
  const gName = document.getElementById("nName");
  const scooter = document.getElementById("nScooter");
  const calcLabel = document.getElementById("nCalcLabel");
  const calcTotal = document.getElementById("nCalcTotal");
  const form = document.getElementById("nokaForm");

  const iso = (d) => d.toISOString().split("T")[0];
  const now = new Date();
  const d1 = new Date(now); d1.setDate(now.getDate() + 5);
  const d2 = new Date(d1); d2.setDate(d1.getDate() + 3);
  if (cIn && cOut) {
    cIn.min = iso(now); cIn.value = iso(d1);
    cOut.min = iso(d1); cOut.value = iso(d2);
  }

  const nightsCount = () => {
    if (!cIn?.value || !cOut?.value) return 3;
    const diff = Math.round((new Date(cOut.value) - new Date(cIn.value)) / 86400000);
    return diff > 0 ? diff : 1;
  };

  const dict = window.SITE_I18N || {};
  const updateCalc = () => {
    const n = nightsCount();
    const r = Number(rooms?.value || 1);
    const total = n * r * NIGHTLY;
    const t = dict[lang] || dict.en || {};
    if (calcLabel) {
      calcLabel.textContent = t._calcLabel ? t._calcLabel(n, r) : `${n} night${n > 1 ? "s" : ""} · ${r} room${r > 1 ? "s" : ""} (est.)`;
    }
    if (calcTotal) calcTotal.textContent = "Rp " + total.toLocaleString("id-ID");
  };

  cIn?.addEventListener("change", () => {
    if (cOut && cOut.value <= cIn.value) {
      const next = new Date(cIn.value); next.setDate(next.getDate() + 1);
      cOut.value = iso(next);
    }
    if (cOut) cOut.min = cIn.value;
    updateCalc();
  });
  cOut?.addEventListener("change", updateCalc);
  rooms?.addEventListener("change", updateCalc);

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = nightsCount();
    const r = rooms?.value || "1";
    const g = guests?.value || "2";
    const nm = gName?.value.trim();
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(nm, cIn?.value, cOut?.value, n, r, g, scooter?.checked) : [
      "Hi Noka Uluwatu Guest House,",
      nm ? `My name is ${nm}. I'd like to check room availability:` : "I'd like to check room availability:",
      `Check-in: ${cIn?.value}`, `Check-out: ${cOut?.value} (${n} nights)`, `Rooms: ${r} · Guests: ${g}`,
      scooter?.checked ? "Also interested in scooter rental or airport pickup tips." : null,
      "Could you confirm your direct rate with breakfast? Thanks!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
    updateCalc();
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}

  updateCalc();
})();
