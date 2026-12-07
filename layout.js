/* ============================================================
   N.A.C.T.O.N.E. — Shared layout (nav + footer injector)
   ------------------------------------------------------------
   Injects the site header and footer so every page stays
   consistent. The header and footer are written into
   <div data-slot="header"></div> and <div data-slot="footer"></div>.
   ============================================================ */

(function () {
  "use strict";

  const NAV_ITEMS = [
    { label: "Home",       href: "index.html" },
    { label: "About",      href: "about.html" },
    { label: "Projects",   href: "projects.html" },
    { label: "Learning",   href: "learning.html" },
    { label: "Hire Us",    href: "hire-us.html" },
    { label: "Contact",    href: "contact.html" },
    { label: "Management", href: "management.html" },
  ];

  function navLinksHTML() {
    return NAV_ITEMS.map(function (item) {
      return `<li><a class="nav__link" href="${item.href}">${item.label}</a></li>`;
    }).join("");
  }

  function headerHTML() {
    return `
      <a class="skip-link" href="#main">Skip to content</a>
      <header class="site-header">
        <div class="container">
          <nav class="nav" aria-label="Primary">
            <a class="brand" href="index.html" aria-label="N.A.C.T.O.N.E. home">
              <span class="brand__mark"><img src="logo.png" alt="" width="40" height="40"></span>
              <span class="brand__text">
                <span class="brand__name">N.A.C.T.O.N.E.</span>
                <span class="brand__sub">National Academy of Coding, Technology &amp; Online Network Education</span>
              </span>
            </a>
            <button class="nav__toggle" type="button" aria-controls="primary-nav" aria-expanded="false" data-nav-toggle aria-label="Toggle menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            </button>
            <ul class="nav__links" id="primary-nav" data-nav-links>
              ${navLinksHTML()}
              <li class="nav__cta"><a class="btn btn--burgundy btn--sm" href="hire-us.html">Hire Us</a></li>
              <li class="nav__cta"><a class="btn btn--ghost btn--sm" href="login.html">Sign in</a></li>
              <li class="nav__cta"><a class="btn btn--dark btn--sm" href="register.html">Create account</a></li>
            </ul>
            <div class="nav__actions">
              <a class="btn btn--ghost btn--sm" href="login.html">Sign in</a>
              <a class="btn btn--dark btn--sm" href="register.html">Create account</a>
            </div>
          </nav>
        </div>
      </header>`;
  }

  function footerHTML() {
    return `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <a class="brand" href="index.html" aria-label="N.A.C.T.O.N.E. home">
                <span class="brand__mark"><img src="logo.png" alt="" width="40" height="40"></span>
                <span class="brand__text">
                  <span class="brand__name">N.A.C.T.O.N.E.</span>
                  <span class="brand__sub">National Academy of Coding, Technology &amp; Online Network Education</span>
                </span>
              </a>
              <p>An academy for those who build, teach and lead with technology. Professional digital development, applied projects and education.</p>
            </div>
            <div class="footer-col">
              <h4>Site</h4>
              <ul>
                <li><a href="about.html">About</a></li>
                <li><a href="projects.html">Projects</a></li>
                <li><a href="learning.html">Learning</a></li>
                <li><a href="hire-us.html">Hire Us</a></li>
                <li><a href="contact.html">Contact</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Account</h4>
              <ul>
                <li><a href="login.html">Sign in</a></li>
                <li><a href="register.html">Create account</a></li>
                <li><a href="management.html">Management</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Legal</h4>
              <ul>
                <li><a href="terms.html">Terms &amp; Conditions</a></li>
                <li><a href="privacy.html">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; <span data-year>2026</span> N.A.C.T.O.N.E. All rights reserved.</span>
            <span>National Academy of Coding, Technology and Online Network Education</span>
          </div>
        </div>
      </footer>`;
  }

  function inject() {
    const headerSlot = document.querySelector('[data-slot="header"]');
    const footerSlot = document.querySelector('[data-slot="footer"]');
    if (headerSlot) headerSlot.outerHTML = headerHTML();
    if (footerSlot) footerSlot.outerHTML = footerHTML();

    // Active link
    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav__link").forEach(function (link) {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (href === path || (path === "" && href === "index.html")) {
        link.setAttribute("aria-current", "page");
      }
    });

    // Year
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    // Mobile nav
    const toggle = document.querySelector("[data-nav-toggle]");
    const links  = document.querySelector("[data-nav-links]");
    if (toggle && links) {
      const ICON_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>';
      toggle.addEventListener("click", function () {
        const open = links.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.innerHTML = open ? ICON_CLOSE : ICON_OPEN;
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });
      // Close menu when a link is clicked
      links.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = ICON_OPEN;
          toggle.setAttribute("aria-label", "Open menu");
        });
      });
      // Close on Escape
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && links.classList.contains("is-open")) {
          links.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = ICON_OPEN;
          toggle.setAttribute("aria-label", "Open menu");
        }
      });
    }
  }

  // Run as soon as DOM is parsed (no need to wait for full load)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject);
  } else {
    inject();
  }
})();
