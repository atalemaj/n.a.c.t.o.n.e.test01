/* ============================================================
   N.A.C.T.O.N.E. — Shared site JavaScript
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  function initNav() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const links  = document.querySelector("[data-nav-links]");
    if (!toggle || !links) return;
    toggle.addEventListener("click", function () {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Year stamping ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Active nav link ---------- */
  function initActiveNav() {
    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav__link").forEach(function (link) {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (href === path || (path === "" && href === "index.html")) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------- Toast ---------- */
  function ensureToastRegion() {
    let region = document.querySelector(".toast-region");
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    return region;
  }
  function toast(message, kind) {
    const region = ensureToastRegion();
    const el = document.createElement("div");
    el.className = "toast" + (kind ? " toast--" + kind : "");
    el.textContent = message;
    region.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-visible"); });
    setTimeout(function () {
      el.classList.remove("is-visible");
      setTimeout(function () { el.remove(); }, 250);
    }, 3500);
  }

  /* ---------- Reveal on scroll (subtle) ---------- */
  function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.opacity = "1";
          e.target.style.transform = "none";
          obs.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "opacity 480ms cubic-bezier(0.32, 0.72, 0.18, 1), transform 480ms cubic-bezier(0.32, 0.72, 0.18, 1)";
      obs.observe(el);
    });
  }

  /* ---------- Validation helpers ---------- */
  function setError(field, message) {
    const wrap = field.closest(".field") || field.parentElement;
    if (!wrap) return;
    wrap.classList.add("field--invalid");
    const err = wrap.querySelector(".field__error");
    if (err) err.textContent = message || "";
  }
  function clearError(field) {
    const wrap = field.closest(".field") || field.parentElement;
    if (!wrap) return;
    wrap.classList.remove("field--invalid");
    const err = wrap.querySelector(".field__error");
    if (err) err.textContent = "";
  }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initYear();
    initActiveNav();
    initReveal();
  });

  // Expose helpers
  window.NactoneUI = { toast, setError, clearError, isEmail };
})();
