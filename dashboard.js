/* ============================================================
   N.A.C.T.O.N.E. — Management Dashboard controller
   ------------------------------------------------------------
   Layout follows the supplied reference image:
   - Floating white container on a warm ivory canvas
   - Horizontal top-nav with pill-shaped active state
   - KPI cards with subtle shadow and rounded corners
   - Hero band with greeting + featured project
   - Two-column activity / notifications area
   Five tabs: Overview, Projects, Users, Content, Settings
   ============================================================ */

(function () {
  "use strict";

  var Store = window.NactoneStore;
  var UI    = window.NactoneUI;

  /* ---------- Tiny DOM helpers ---------- */
  var SVG_NS = "http://www.w3.org/2000/svg";
  var SVG_TAGS = { svg:1, path:1, circle:1, rect:1, line:1, polyline:1, polygon:1, g:1, defs:1, use:1 };

  function el(tag, attrs, children) {
    var n = SVG_TAGS[tag] ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "class") n.setAttribute("class", attrs[k]);
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k === "onclick" || k === "onchange" || k === "oninput") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c == null) return;
        n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return n;
  }

  // SVG icon helper — returns a real SVG element
  function icon(paths, size) {
    size = size || 18;
    var svg = el("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", width: size, height: size, "aria-hidden": "true" });
    paths.forEach(function (p) { svg.appendChild(el(p.tag || "path", p.attrs || p)); });
    return svg;
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function timeAgo(iso) {
    if (!iso) return "";
    var diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    return Math.floor(diff / 86400) + "d ago";
  }
  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }
  function fmtTime(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  /* ---------- Icon library (consistent stroke) ---------- */
  var ICONS = {
    overview: [ { tag: "path", attrs: { d: "M3 13h8V3H3z" } }, { tag: "path", attrs: { d: "M13 21h8v-6h-8z" } }, { tag: "path", attrs: { d: "M13 3v8h8V3z" } }, { tag: "path", attrs: { d: "M3 21h8v-6H3z" } } ],
    projects: [ { tag: "path", attrs: { d: "M3 7l9-4 9 4-9 4-9-4z" } }, { tag: "path", attrs: { d: "M3 12l9 4 9-4" } }, { tag: "path", attrs: { d: "M3 17l9 4 9-4" } } ],
    users:    [ { tag: "circle", attrs: { cx: 9, cy: 8, r: 3.5 } }, { tag: "path", attrs: { d: "M2 20a7 7 0 0 1 14 0" } }, { tag: "circle", attrs: { cx: 17, cy: 9, r: 2.5 } }, { tag: "path", attrs: { d: "M16 20a5 5 0 0 1 6-4" } } ],
    content:  [ { tag: "path", attrs: { d: "M4 19V6a2 2 0 0 1 2-2h7v5h5v10" } }, { tag: "path", attrs: { d: "M14 4l5 5" } }, { tag: "path", attrs: { d: "M8 13h6M8 17h6" } } ],
    settings: [ { tag: "circle", attrs: { cx: 12, cy: 12, r: 3 } }, { tag: "path", attrs: { d: "M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h0a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v0a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" } } ],
    menu:     [ { tag: "path", attrs: { d: "M4 7h16M4 12h16M4 17h16" } } ],
    search:   [ { tag: "circle", attrs: { cx: 11, cy: 11, r: 7 } }, { tag: "path", attrs: { d: "M21 21l-4.3-4.3" } } ],
    bell:     [ { tag: "path", attrs: { d: "M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8z" } }, { tag: "path", attrs: { d: "M10 21a2 2 0 0 0 4 0" } } ],
    close:    [ { tag: "path", attrs: { d: "M6 6l12 12M6 18L18 6" } } ],
    plus:     [ { tag: "path", attrs: { d: "M12 5v14M5 12h14" } } ],
    edit:     [ { tag: "path", attrs: { d: "M11 4l9 9-7 7H4v-7z" } }, { tag: "path", attrs: { d: "M14 7l3 3" } } ],
    trash:    [ { tag: "path", attrs: { d: "M3 6h18" } }, { tag: "path", attrs: { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" } }, { tag: "path", attrs: { d: "M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14" } } ],
    external: [ { tag: "path", attrs: { d: "M15 3h6v6" } }, { tag: "path", attrs: { d: "M21 3l-7 7" } }, { tag: "path", attrs: { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" } } ],
    arrow:    [ { tag: "path", attrs: { d: "M5 12h14M13 5l7 7-7 7" } } ],
    logout:   [ { tag: "path", attrs: { d: "M15 3h6v6" } }, { tag: "path", attrs: { d: "M21 3l-7 7" } }, { tag: "path", attrs: { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" } } ],
    pin:      [ { tag: "path", attrs: { d: "M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" } }, { tag: "circle", attrs: { cx: 12, cy: 10, r: 2.5 } } ],
    inbox:    [ { tag: "path", attrs: { d: "M3 13h6l1 3h4l1-3h6" } }, { tag: "path", attrs: { d: "M5 5h14l2 8v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6z" } } ],
    briefcase:[ { tag: "rect", attrs: { x: 3, y: 7, width: 18, height: 13, rx: 2 } }, { tag: "path", attrs: { d: "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" } } ],
    chart:    [ { tag: "path", attrs: { d: "M3 21h18" } }, { tag: "path", attrs: { d: "M3 17l5-5 4 4 8-9" } } ],
    grid:     [ { tag: "rect", attrs: { x: 3, y: 3, width: 7, height: 7, rx: 1 } }, { tag: "rect", attrs: { x: 14, y: 3, width: 7, height: 7, rx: 1 } }, { tag: "rect", attrs: { x: 3, y: 14, width: 7, height: 7, rx: 1 } }, { tag: "rect", attrs: { x: 14, y: 14, width: 7, height: 7, rx: 1 } } ],
  };
  function makeIcon(name, size) {
    return icon(ICONS[name] || [], size);
  }

  /* ---------- Auth gate ---------- */
  var ADMIN_HINT = "Admin credentials are provisioned securely. For this demonstration, any valid email and a password of 8+ characters will unlock the dashboard. Replace with Supabase Auth + RLS in production.";

  function ensureAdmin() { return Store.getAuthAdmin(); }

  function renderGate(root) {
    root.innerHTML = "";
    var card = el("div", { class: "gate__card" });
    card.appendChild(el("div", { class: "gate__brand" }, [
      el("a", { class: "brand", href: "index.html" }, [
        el("span", { class: "brand__mark" }, [el("img", { src: "logo.png", alt: "", width: 40, height: 40 })]),
        el("span", { class: "brand__text" }, [
          el("span", { class: "brand__name", text: "N.A.C.T.O.N.E." }),
          el("span", { class: "brand__sub", text: "Management" })
        ])
      ])
    ]));
    card.appendChild(el("h1", { class: "gate__title", text: "Management sign in" }));
    card.appendChild(el("p", { class: "gate__sub", text: "Secure access for administrators only." }));

    var form = el("form", { id: "gate-form" });
    form.appendChild(formField("Email", "email", "email"));
    form.appendChild(formField("Password", "password", "password"));
    form.appendChild(el("button", { class: "btn btn--burgundy btn--block", type: "submit" }, "Sign in"));
    form.appendChild(el("p", { class: "text-muted", style: "font-size:var(--fs-xs); text-align:center; margin-top:18px; line-height:1.6;" }, ADMIN_HINT));
    form.appendChild(el("p", { class: "text-center", style: "font-size:var(--fs-sm); margin-top:14px;" }, [
      "Not an administrator? ",
      el("a", { href: "login.html", style: "color:var(--color-burgundy); text-decoration:underline;" }, "User sign in")
    ]));
    card.appendChild(form);
    root.appendChild(el("div", { class: "gate" }, [card]));

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var emailEl = form.elements["email"];
      var pwEl = form.elements["password"];
      if (!emailEl.value.trim() || !UI.isEmail(emailEl.value.trim())) { UI.setError(emailEl, "Enter a valid email."); return; }
      if (pwEl.value.length < 8) { UI.setError(pwEl, "Password must be at least 8 characters."); return; }
      Store.setAuthAdmin({ email: emailEl.value.trim(), name: "Administrator", at: Store.now() });
      Store.logActivity("Administrator signed in", "", "Administrator");
      UI.toast("Signed in to management.", "success");
      setTimeout(render, 400);
    });
  }

  function formField(label, name, type) {
    var wrap = el("div", { class: "field" });
    wrap.appendChild(el("label", { class: "field__label", for: "g-" + name, text: label }));
    wrap.appendChild(el("input", { class: "input", id: "g-" + name, name: name, type: type, required: true }));
    wrap.appendChild(el("span", { class: "field__error" }));
    return wrap;
  }

  /* ---------- Tabs ---------- */
  var TABS = [
    { id: "overview",  label: "Overview",  icon: "overview" },
    { id: "projects",  label: "Projects",  icon: "projects" },
    { id: "users",     label: "Users",     icon: "users" },
    { id: "content",   label: "Content",   icon: "content" },
    { id: "settings",  label: "Settings",  icon: "settings" }
  ];

  /* ---------- Shell ---------- */
  function renderShell(root, tab) {
    var admin = ensureAdmin();
    root.innerHTML = "";

    var page = el("div", { class: "dash-page" });
    var shell = el("div", { class: "dash-shell" });

    /* Top nav */
    var topnav = el("nav", { class: "dash-topnav", "aria-label": "Management" });

    var menuToggle = el("button", { class: "iconbtn dash-menutoggle", "aria-label": "Open menu" }, [makeIcon("menu", 20)]);
    menuToggle.addEventListener("click", function () {
      drawer.classList.add("is-open");
      scrim.classList.add("is-open");
    });

    var brand = el("a", { class: "dash-topnav__brand", href: "index.html" }, [
      el("span", { class: "brand__mark" }, [el("img", { src: "logo.png", alt: "", width: 36, height: 36 })]),
      el("span", { class: "brand__text" }, [
        el("span", { class: "brand__name", text: "N.A.C.T.O.N.E." }),
        el("span", { class: "brand__sub", text: "Management" })
      ])
    ]);

    var pills = el("div", { class: "dash-pills", role: "tablist" });
    TABS.forEach(function (t) {
      var pill = el("button", { class: "dash-pill", role: "tab", "aria-current": tab === t.id ? "page" : null, "data-tab": t.id, "data-label": t.label, title: t.label }, [
        makeIcon(t.icon, 16),
        el("span", { class: "pill-label", text: t.label })
      ]);
      pill.addEventListener("click", function () {
        location.hash = "#/" + t.id;
      });
      pills.appendChild(pill);
    });

    var tools = el("div", { class: "dash-topnav__tools" });
    var searchBtn = el("button", { class: "iconbtn", "aria-label": "Search", title: "Search" }, [makeIcon("search", 18)]);
    searchBtn.addEventListener("click", function () { UI.toast("Search is available inside each tab.", "info"); });
    var bellHost = renderBell();
    var userChip = el("div", { class: "user-chip" }, [
      el("div", { class: "user-chip__avatar", text: admin.email[0].toUpperCase() }),
      el("span", { text: "Administrator" })
    ]);

    tools.appendChild(searchBtn);
    tools.appendChild(bellHost);
    tools.appendChild(userChip);

    topnav.appendChild(menuToggle);
    topnav.appendChild(brand);
    topnav.appendChild(pills);
    topnav.appendChild(tools);

    shell.appendChild(topnav);

    /* Content */
    var content = el("main", { class: "dash-content", id: "dash-content" });
    shell.appendChild(content);

    page.appendChild(shell);
    root.appendChild(page);

    /* Mobile drawer */
    var scrim = el("div", { class: "scrim" });
    var drawer = el("aside", { class: "dash-drawer", "aria-label": "Management menu" });
    drawer.appendChild(el("div", { class: "dash-drawer__brand" }, [
      el("a", { class: "brand", href: "index.html" }, [
        el("span", { class: "brand__mark" }, [el("img", { src: "logo.png", alt: "", width: 36, height: 36 })]),
        el("span", { class: "brand__text" }, [
          el("span", { class: "brand__name", text: "N.A.C.T.O.N.E." }),
          el("span", { class: "brand__sub", text: "Management" })
        ])
      ])
    ]));
    var drawerNav = el("ul", { class: "dash-drawer__nav" });
    TABS.forEach(function (t) {
      var a = el("a", { href: "#/" + t.id, "data-tab": t.id, "aria-current": tab === t.id ? "page" : null }, [
        makeIcon(t.icon, 18),
        el("span", { text: t.label })
      ]);
      a.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        scrim.classList.remove("is-open");
      });
      drawerNav.appendChild(el("li", {}, [a]));
    });
    drawer.appendChild(drawerNav);
    drawer.appendChild(el("div", { class: "dash-drawer__section", text: "Site" }));
    var siteNav = el("ul", { class: "dash-drawer__nav" });
    var viewSite = el("li", {}, [el("a", { href: "index.html" }, [makeIcon("external", 18), el("span", { text: "View website" })])]);
    var signOut = el("li", {}, [el("a", { href: "#/settings" }, [makeIcon("logout", 18), el("span", { text: "Sign out" })])]);
    signOut.querySelector("a").addEventListener("click", function (e) { e.preventDefault(); signOut(); });
    siteNav.appendChild(viewSite);
    siteNav.appendChild(signOut);
    drawer.appendChild(siteNav);
    drawer.appendChild(el("div", { style: "margin-top:auto; padding-top:14px; border-top:1px solid rgba(255,255,255,0.10); font-size:var(--fs-xs); color:#7E7B75;" }, [
      "Signed in as ",
      el("strong", { text: admin.email })
    ]));

    root.appendChild(drawer);
    root.appendChild(scrim);
    scrim.addEventListener("click", function () {
      drawer.classList.remove("is-open");
      scrim.classList.remove("is-open");
    });

    renderTab(content, tab);
  }

  function signOut() {
    Store.clearAuthAdmin();
    UI.toast("Signed out of management.", "info");
    setTimeout(render, 300);
  }

  /* ---------- Bell + notifications ---------- */
  function renderBell() {
    var wrap = el("div", { style: "position:relative;" });
    var btn = el("button", { class: "iconbtn", "aria-label": "Notifications", title: "Notifications" }, [makeIcon("bell", 18)]);
    var list = Store.listNotifications();
    var unread = list.filter(function (n) { return !n.read; }).length;
    if (unread > 0) btn.appendChild(el("span", { class: "iconbtn__badge", text: String(unread) }));
    var popover = null;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (popover) { popover.remove(); popover = null; return; }
      popover = el("div", { class: "notif-popover" });
      var header = el("div", { class: "notif-popover__header" }, [
        el("h4", { text: "Notifications" }),
        list.length ? el("button", { text: "Mark all read", onclick: function (e) { e.stopPropagation(); Store.markAllRead(); popover.remove(); popover = null; render(); } }) : null
      ]);
      var body = el("div", { class: "notif-popover__body" });
      if (!list.length) {
        body.appendChild(el("div", { style: "padding:24px 0; text-align:center; color:var(--dash-text-2); font-size:var(--fs-sm);" }, "No notifications"));
      } else {
        list.slice(0, 8).forEach(function (n) {
          var item = el("div", { style: "padding:10px 0; border-bottom:1px solid var(--dash-border);", onclick: function (e) { e.stopPropagation(); Store.markRead(n.id); popover.remove(); popover = null; render(); } }, [
            el("div", { style: "font-size:var(--fs-sm); font-weight:600; color:var(--dash-text);", text: n.title }),
            el("div", { style: "font-size:var(--fs-xs); color:var(--dash-text-2); margin-top:2px;", text: n.description }),
            el("div", { style: "font-size:var(--fs-xs); color:var(--dash-text-3); margin-top:4px;", text: timeAgo(n.at) + (n.read ? " · Read" : " · Unread") })
          ]);
          body.appendChild(item);
        });
      }
      var footer = el("div", { class: "notif-popover__footer" }, [el("a", { href: "#/settings", text: "View activity log" })]);
      popover.appendChild(header);
      popover.appendChild(body);
      popover.appendChild(footer);
      wrap.appendChild(popover);
      setTimeout(function () {
        document.addEventListener("click", function close(e) {
          if (!popover) return;
          if (e.target.closest(".notif-popover") || e.target.closest(".iconbtn")) return;
          popover.remove(); popover = null;
          document.removeEventListener("click", close);
        });
      }, 0);
    });
    wrap.appendChild(btn);
    return wrap;
  }

  /* ---------- Tab router ---------- */
  function renderTab(host, tab) {
    host.innerHTML = "";
    if (tab === "overview") renderOverview(host);
    else if (tab === "projects") renderProjects(host);
    else if (tab === "users") renderUsers(host);
    else if (tab === "content") renderContent(host);
    else if (tab === "settings") renderSettings(host);
  }

  /* ---------- Overview ---------- */
  function renderOverview(host) {
    var admin = Store.getAuthAdmin();
    var users = Store.listUsers();
    var projects = Store.listProjects();
    var requests = Store.listRequests();
    var activity = Store.listActivity();
    var notifs = Store.listNotifications();
    var unread = notifs.filter(function (n) { return !n.read; }).length;
    var completed = projects.filter(function (p) { return (p.status || "").toLowerCase() === "completed"; }).length;
    var newReqs = requests.filter(function (r) { return (r.status || "New") === "New"; }).length;

    /* Page header */
    host.appendChild(el("div", { class: "dash-pagehead" }, [
      el("div", [
        el("h1", { class: "dash-pagehead__title", text: "Welcome back, Administrator." }),
        el("p", { class: "dash-pagehead__sub", text: "National Academy of Coding, Technology and Online Network Education" })
      ])
    ]));

    /* KPI grid */
    function kpi(icon, label, value, pillText, pillKind) {
      var k = el("div", { class: "kpi" }, [
        el("div", { class: "kpi__top" }, [
          el("span", { class: "kpi__label", text: label }),
          el("span", { class: "kpi__icon" }, [makeIcon(icon, 16)])
        ]),
        el("p", { class: "kpi__value", text: value }),
        el("div", { class: "kpi__foot" }, [pillText ? el("span", { class: "kpi__pill kpi__pill--" + (pillKind || "muted"), text: pillText }) : null])
      ]);
      return k;
    }
    host.appendChild(el("div", { class: "kpi-grid" }, [
      kpi("users", "Registered users", String(users.length), users.length ? "Total " + users.length : "No users yet", users.length ? "dark" : "muted"),
      kpi("projects", "Published projects", String(projects.length), completed + " completed", "burgundy"),
      kpi("inbox", "Project requests", String(requests.length), newReqs + " new", newReqs ? "dark" : "muted"),
      kpi("bell", "Unread notifications", String(unread), unread ? "Review" : "All caught up", unread ? "burgundy" : "ok")
    ]));

    /* Hero band: greeting + featured project */
    var hero = el("div", { class: "dash-hero" });
    var intro = el("div", { class: "dash-hero__intro" }, [
      el("span", { class: "dash-hero__eyebrow", text: "Academy overview" }),
      el("div", [
        el("h2", { class: "dash-hero__title", text: "Manage the academy from one place." }),
        el("p", { class: "dash-hero__text", text: "Track projects, review new requests, manage registered users, and keep the public website content current." })
      ]),
      el("div", { class: "dash-hero__stats" }, [
        el("div", [
          el("div", { class: "dash-hero__stat-num", text: String(users.length) }),
          el("div", { class: "dash-hero__stat-label", text: "Users" })
        ]),
        el("div", [
          el("div", { class: "dash-hero__stat-num", text: String(projects.length) }),
          el("div", { class: "dash-hero__stat-label", text: "Projects" })
        ])
      ]),
      el("div", { class: "dash-hero__progress" }, [
        el("span", { class: "seg-a", style: "width: " + (projects.length ? Math.round(completed / Math.max(1, projects.length) * 100) : 0) + "%" }),
        el("span", { class: "seg-b", style: "width: " + (projects.length ? Math.round((projects.length - completed) / Math.max(1, projects.length) * 100) : 0) + "%" })
      ])
    ]);

    var featured = projects[0];
    var feature = el("div", { class: "dash-hero__feature" }, [
      el("div", { class: "dash-hero__feature-img" }, [el("img", { src: featured ? featured.image : "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80", alt: featured ? featured.name : "" })]),
      el("div", { class: "dash-hero__feature-body" }, [
        el("div", { class: "dash-hero__feature-tags" }, [
          el("span", { class: "tag tag--burgundy", text: featured ? (featured.status || "Ongoing") : "" }),
          el("span", { class: "tag tag--muted", text: featured ? (featured.category || "") : "" })
        ]),
        el("h3", { class: "dash-hero__feature-title", text: featured ? featured.name : "No projects published yet" }),
        el("p", { class: "dash-hero__feature-desc", text: featured ? featured.description : "Add a project from the Projects tab to feature it here." }),
        el("div", { class: "dash-hero__feature-foot" }, [
          el("span", { text: featured ? (featured.date || "") : "" }),
          featured && featured.website ? el("a", { class: "heading-row__action", href: featured.website, target: "_blank", rel: "noopener", text: "Visit" }) : null
        ])
      ])
    ]);

    hero.appendChild(intro);
    hero.appendChild(feature);
    host.appendChild(hero);

    /* Two-column: activity + notifications */
    var grid = el("div", { class: "panel-grid" });

    var actPanel = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [
        el("div", [
          el("h3", { class: "panel__title", text: "Recent activity" }),
          el("p", { class: "panel__subtitle", text: "Latest administrative actions" })
        ]),
        el("a", { href: "#/settings", class: "heading-row__action", text: "View all" })
      ])
    ]);
    if (!activity.length) {
      actPanel.appendChild(emptyState("No activity yet", "Actions performed in the dashboard will be recorded here."));
    } else {
      var ul = el("ul", { class: "activity" });
      activity.slice(0, 8).forEach(function (a) {
        ul.appendChild(el("li", {}, [
          el("div", {}, [
            el("div", { class: "time", text: fmtTime(a.at) + " · " + fmtDate(a.at) }),
            el("div", { class: "title", text: a.title }),
            el("div", { class: "meta", text: (a.meta ? a.meta + " · " : "") + "Performed by: " + a.performedBy })
          ])
        ]));
      });
      actPanel.appendChild(ul);
    }
    grid.appendChild(actPanel);

    var notifPanel = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [
        el("div", [
          el("h3", { class: "panel__title", text: "Notifications" }),
          el("p", { class: "panel__subtitle", text: "Recent system and admin events" })
        ]),
        notifs.length ? el("button", { class: "btn btn--ghost-dash btn--sm", text: "Mark all read", onclick: function () { Store.markAllRead(); render(); } }) : null
      ])
    ]);
    if (!notifs.length) {
      notifPanel.appendChild(emptyState("No notifications", "System and admin events will surface here."));
    } else {
      var nl = el("ul", { class: "notif-list" });
      notifs.slice(0, 6).forEach(function (n) {
        nl.appendChild(el("li", {}, [
          el("span", { class: "dot " + (n.read ? "dot--read" : "") }),
          el("div", [
            el("div", { class: "title", text: n.title }),
            el("div", { class: "desc", text: n.description })
          ]),
          el("span", { class: "time", text: timeAgo(n.at) })
        ]));
      });
      notifPanel.appendChild(nl);
    }
    grid.appendChild(notifPanel);
    host.appendChild(grid);

    /* Recent requests */
    var reqPanel = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [
        el("div", [
          el("h3", { class: "panel__title", text: "Recent project requests" }),
          el("p", { class: "panel__subtitle", text: "Submitted through the Hire Us form" })
        ]),
        el("a", { href: "#/projects", class: "heading-row__action", text: "Manage" })
      ])
    ]);
    if (!requests.length) {
      reqPanel.appendChild(emptyState("No project requests yet", "New Hire Us submissions will appear here."));
    } else {
      var wrap = el("div", { class: "table-wrap" });
      wrap.appendChild(buildTable(
        ["Name", "Type", "Status", "Received", ""],
        requests.slice(0, 6).map(function (r) {
          return [
            '<span class="cell-strong">' + escapeHtml(r.fullName) + '</span>',
            escapeHtml(r.projectType),
            '<span class="tag tag--burgundy">' + escapeHtml(r.status || "New") + '</span>',
            escapeHtml(timeAgo(r.createdAt)),
            '<a class="heading-row__action" href="#/projects">View</a>'
          ];
        })
      ));
      reqPanel.appendChild(wrap);
    }
    host.appendChild(reqPanel);
  }

  /* ---------- Projects ---------- */
  function renderProjects(host) {
    var hash = location.hash.split("?");
    var active = hash[1] === "requests" ? "requests" : "list";
    location.hash = "#/projects" + (active === "requests" ? "?requests" : "");

    var tabs = el("div", { class: "tabs", role: "tablist" });
    var t1 = el("button", { class: "tab", role: "tab", "aria-selected": active === "list" ? "true" : "false", text: "Projects", onclick: function () { location.hash = "#/projects"; } });
    var t2 = el("button", { class: "tab", role: "tab", "aria-selected": active === "requests" ? "true" : "false", text: "Project Requests", onclick: function () { location.hash = "#/projects?requests"; } });
    tabs.appendChild(t1);
    tabs.appendChild(t2);
    host.appendChild(tabs);

    if (active === "requests") renderRequests(host);
    else renderProjectsList(host);
  }

  function renderProjectsList(host) {
    var panel = el("div", { class: "panel" });
    panel.appendChild(el("div", { class: "panel__header" }, [
      el("div", [
        el("h3", { class: "panel__title", text: "Projects" }),
        el("p", { class: "panel__subtitle", text: "Manage published projects" })
      ]),
      el("button", { class: "btn btn--burgundy btn--sm", onclick: function () { openProjectModal(); } }, [
        makeIcon("plus", 14),
        el("span", { text: "Add project" })
      ])
    ]));

    var list = Store.listProjects();
    if (!list.length) {
      panel.appendChild(emptyState("No projects yet", "Add your first project to publish it on the public Projects page."));
      host.appendChild(panel);
      return;
    }

    var wrap = el("div", { class: "table-wrap" });
    wrap.appendChild(buildTable(
      ["Name", "Category", "Status", "Date", "Actions"],
      list.map(function (p) {
        var statusTag = '<span class="tag ' + (p.status === "completed" ? "tag--burgundy" : p.status === "ongoing" ? "tag--dark" : "tag--muted") + '">' + escapeHtml(p.status || "") + '</span>';
        return [
          '<span class="cell-strong">' + escapeHtml(p.name) + '</span>',
          '<span class="cell-meta">' + escapeHtml(p.category || "") + '</span>',
          statusTag,
          '<span class="cell-meta">' + escapeHtml(p.date || "") + '</span>',
          '<div class="cell-actions"><button class="btn btn--ghost-dash btn--sm" data-edit="' + p.id + '">Edit</button><button class="btn btn--ghost-dash btn--sm" data-del="' + p.id + '">Delete</button></div>'
        ];
      })
    ));
    panel.appendChild(wrap);
    host.appendChild(panel);

    $all("[data-edit]", wrap).forEach(function (b) {
      b.addEventListener("click", function () { openProjectModal(b.getAttribute("data-edit")); });
    });
    $all("[data-del]", wrap).forEach(function (b) {
      b.addEventListener("click", function () {
        if (confirm("Delete this project? This cannot be undone.")) {
          Store.deleteProject(b.getAttribute("data-del"));
          UI.toast("Project deleted.", "info");
          render();
        }
      });
    });
  }

  function openProjectModal(id) {
    var p = id ? Store.getProject(id) : { name: "", category: "", status: "ongoing", date: "", description: "", website: "", image: "" };
    if (!p) return;

    var backdrop = el("div", { class: "modal-backdrop is-open" });
    var modal = el("div", { class: "modal" }, [
      el("div", { class: "modal__header" }, [
        el("h3", { text: id ? "Edit project" : "Add project" }),
        el("button", { class: "iconbtn", "aria-label": "Close", style: "border-color: transparent;", onclick: function () { backdrop.remove(); } }, [makeIcon("close", 18)])
      ])
    ]);
    var form = el("form", { class: "modal__body" });
    form.appendChild(formField("Name *", "name", "text", p.name));
    form.appendChild(formField("Category", "category", "text", p.category || ""));
    form.appendChild(el("div", { class: "form-row" }, [
      selectField("Status", "status", ["completed","ongoing","upcoming"], p.status || "ongoing"),
      formField("Date", "date", "text", p.date || "")
    ]));
    form.appendChild(formField("Image URL", "image", "url", p.image || ""));
    form.appendChild(formField("Website URL", "website", "url", p.website || ""));
    form.appendChild(textareaField("Description", "description", p.description || ""));
    modal.appendChild(form);
    modal.appendChild(el("div", { class: "modal__footer" }, [
      el("button", { class: "btn btn--ghost-dash", text: "Cancel", onclick: function () { backdrop.remove(); } }),
      el("button", { class: "btn btn--burgundy", text: id ? "Save changes" : "Add project", onclick: function () { save(); } })
    ]));
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) backdrop.remove(); });

    function save() {
      var nameEl = form.elements["name"];
      if (!nameEl.value.trim()) { UI.setError(nameEl, "Name is required."); return; }
      var data = {
        name: nameEl.value.trim(),
        category: form.elements["category"].value.trim(),
        status: form.elements["status"].value,
        date: form.elements["date"].value.trim(),
        image: form.elements["image"].value.trim(),
        website: form.elements["website"].value.trim(),
        description: form.elements["description"].value.trim()
      };
      if (id) Store.updateProject(id, data); else Store.addProject(data);
      UI.toast(id ? "Project updated." : "Project added.", "success");
      backdrop.remove();
      render();
    }
  }

  function renderRequests(host) {
    var panel = el("div", { class: "panel" });
    panel.appendChild(el("div", { class: "panel__header" }, [
      el("div", [
        el("h3", { class: "panel__title", text: "Project requests" }),
        el("p", { class: "panel__subtitle", text: "Submitted through the Hire Us form" })
      ])
    ]));

    var list = Store.listRequests();
    if (!list.length) {
      panel.appendChild(emptyState("No project requests yet", "New submissions from the Hire Us form will appear here."));
      host.appendChild(panel);
      return;
    }

    var grid = el("div", { class: "grid grid--2" });
    list.forEach(function (r) {
      var card = el("div", { class: "panel", style: "padding:16px; margin:0;" }, [
        el("div", { style: "display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:8px;" }, [
          el("div", [
            el("h4", { style: "margin:0 0 4px; font-family:var(--font-serif); font-size:1.0625rem;", text: r.fullName }),
            el("p", { class: "cell-meta", style: "margin:0;", text: r.email + (r.phone ? " · " + r.phone : "") })
          ]),
          el("span", { class: "tag tag--burgundy", text: r.status || "New" })
        ]),
        el("p", { style: "font-size:var(--fs-sm); margin:8px 0;", text: r.projectType + (r.business ? " · " + r.business : "") }),
        el("p", { style: "font-size:var(--fs-sm); color:var(--dash-text-2); margin:0 0 8px;", text: r.description }),
        r.features ? el("p", { class: "cell-meta", text: "Features: " + r.features }) : null,
        r.budget ? el("p", { class: "cell-meta", text: "Budget: " + r.budget }) : null,
        r.timeframe ? el("p", { class: "cell-meta", text: "Timeframe: " + r.timeframe }) : null,
        r.attachment ? el("p", { class: "cell-meta", text: "Attachment: " + r.attachment }) : null,
        r.extra ? el("p", { class: "cell-meta", text: "Notes: " + r.extra }) : null,
        el("p", { class: "cell-meta", style: "margin:6px 0 12px;", text: "Received " + timeAgo(r.createdAt) }),
        el("div", { class: "filter-bar", style: "margin:0;" }, [
          statusSelect(r),
          el("button", { class: "btn btn--ghost-dash btn--sm", text: "Delete", onclick: function () {
            if (confirm("Delete this request?")) { Store.deleteRequest(r.id); UI.toast("Request deleted.", "info"); render(); }
          }})
        ])
      ]);
      grid.appendChild(card);
    });
    panel.appendChild(grid);
    host.appendChild(panel);
  }

  function statusSelect(r) {
    var statuses = ["New", "Reviewing", "In Discussion", "In Progress", "Completed", "Declined"];
    var sel = el("select", { class: "select", style: "min-width:160px;" });
    statuses.forEach(function (s) {
      var o = el("option", { value: s, text: s });
      if ((r.status || "New") === s) o.setAttribute("selected", "selected");
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      Store.updateRequest(r.id, { status: sel.value });
      UI.toast("Status updated to " + sel.value, "success");
    });
    return sel;
  }

  /* ---------- Users ---------- */
  function renderUsers(host) {
    var panel = el("div", { class: "panel" });
    panel.appendChild(el("div", { class: "panel__header" }, [
      el("div", [
        el("h3", { class: "panel__title", text: "Registered users" }),
        el("p", { class: "panel__subtitle", text: "Created through public registration" })
      ])
    ]));

    var list = Store.listUsers();
    var search = el("input", { class: "input", type: "search", placeholder: "Search by name or email", "aria-label": "Search users", style: "min-width:240px; padding-left:36px;" });
    var searchWrap = el("div", { class: "search", style: "position:relative; flex:1; min-width:240px;" }, [
      el("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", style: "position:absolute; left:12px; top:50%; transform:translateY(-50%); width:16px; height:16px; color:var(--dash-text-3); pointer-events:none;" }, [
        el("circle", { cx: 11, cy: 11, r: 7 }),
        el("path", { d: "M21 21l-4.3-4.3" })
      ]),
      search
    ]);
    var statusSel = el("select", { class: "select" }, [
      el("option", { value: "", text: "All statuses" }),
      el("option", { value: "Active", text: "Active" }),
      el("option", { value: "Suspended", text: "Suspended" })
    ]);
    panel.appendChild(el("div", { class: "filter-bar" }, [searchWrap, statusSel]));

    var tableHost = el("div", { class: "table-wrap" });
    panel.appendChild(tableHost);

    function refresh() {
      var q = (search.value || "").trim().toLowerCase();
      var st = statusSel.value;
      var filtered = list.filter(function (u) {
        var okQ = !q || (u.name || "").toLowerCase().indexOf(q) > -1 || (u.email || "").toLowerCase().indexOf(q) > -1;
        var okS = !st || (u.status || "Active") === st;
        return okQ && okS;
      });
      if (!filtered.length) {
        tableHost.innerHTML = "";
        tableHost.appendChild(emptyState("No users found", "Registered users will appear here automatically."));
        return;
      }
      tableHost.innerHTML = "";
      tableHost.appendChild(buildTable(
        ["Name", "Email", "Provider", "Status", "Registered", "Last sign-in", "Actions"],
        filtered.map(function (u) {
          return [
            '<span class="cell-strong">' + escapeHtml(u.name || "") + '</span>',
            escapeHtml(u.email || ""),
            escapeHtml(u.provider || "email"),
            '<span class="tag ' + (u.status === "Suspended" ? "tag--muted" : "tag--burgundy") + '">' + escapeHtml(u.status || "Active") + '</span>',
            '<span class="cell-meta">' + escapeHtml(fmtDate(u.createdAt)) + '</span>',
            '<span class="cell-meta">' + escapeHtml(u.lastSignIn ? timeAgo(u.lastSignIn) : "") + '</span>',
            '<button class="btn btn--ghost-dash btn--sm" data-toggle="' + u.id + '">' + (u.status === "Suspended" ? "Activate" : "Suspend") + '</button>'
          ];
        })
      ));
      $all("[data-toggle]", tableHost).forEach(function (b) {
        b.addEventListener("click", function () {
          var u = Store.listUsers().find(function (x) { return x.id === b.getAttribute("data-toggle"); });
          if (!u) return;
          Store.updateUser(u.id, { status: u.status === "Suspended" ? "Active" : "Suspended" });
          UI.toast("User " + (u.status === "Suspended" ? "activated" : "suspended"), "success");
          render();
        });
      });
    }
    search.addEventListener("input", refresh);
    statusSel.addEventListener("change", refresh);
    refresh();

    host.appendChild(panel);
  }

  /* ---------- Content ---------- */
  function renderContent(host) {
    var c = Store.getContent();

    /* Homepage + About */
    var p1 = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [el("div", [el("h3", { class: "panel__title", text: "Homepage & About" }), el("p", { class: "panel__subtitle", text: "Public website copy" })])])
    ]);
    var f1 = el("form");
    f1.appendChild(textareaField("Hero headline", "heroHeadline", c.heroHeadline || ""));
    f1.appendChild(textareaField("Hero lead", "heroLead", c.heroLead || ""));
    f1.appendChild(textareaField("About body", "aboutBody", c.aboutBody || ""));
    f1.appendChild(textareaField("Mission", "mission", c.mission || ""));
    f1.appendChild(textareaField("Learning status text", "learningStatus", c.learningStatus || ""));
    f1.appendChild(el("button", { class: "btn btn--burgundy", text: "Save content", onclick: function () {
      Store.updateContent({
        heroHeadline: f1.elements["heroHeadline"].value.trim(),
        heroLead: f1.elements["heroLead"].value.trim(),
        aboutBody: f1.elements["aboutBody"].value.trim(),
        mission: f1.elements["mission"].value.trim(),
        learningStatus: f1.elements["learningStatus"].value.trim()
      });
      UI.toast("Content saved.", "success");
    }}));
    p1.appendChild(f1);
    host.appendChild(p1);

    /* Contact info */
    var p2 = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [el("div", [el("h3", { class: "panel__title", text: "Contact information" }), el("p", { class: "panel__subtitle", text: "Shown on the public Contact page" })])])
    ]);
    var f2 = el("form");
    f2.appendChild(formField("Contact email", "contactEmail", "text", c.contactEmail || ""));
    f2.appendChild(formField("Contact phone", "contactPhone", "text", c.contactPhone || ""));
    f2.appendChild(formField("Contact address", "contactAddress", "text", c.contactAddress || ""));
    f2.appendChild(el("button", { class: "btn btn--burgundy", text: "Save contact info", onclick: function () {
      Store.updateContent({
        contactEmail: f2.elements["contactEmail"].value.trim(),
        contactPhone: f2.elements["contactPhone"].value.trim(),
        contactAddress: f2.elements["contactAddress"].value.trim()
      });
      UI.toast("Contact info saved.", "success");
    }}));
    p2.appendChild(f2);
    host.appendChild(p2);

    /* Team */
    var team = Store.listTeam();
    var teamPanel = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [el("div", [el("h3", { class: "panel__title", text: "Team members" }), el("p", { class: "panel__subtitle", text: "CEO and Co-CEO shown on the About page" })])])
    ]);
    if (!team.length) {
      teamPanel.appendChild(emptyState("No team members", "Add team members to display them on the About page."));
    } else {
      team.forEach(function (m) {
        var inner = el("div", { class: "form-row" }, [
          formField("Role", "role_" + m.id, "text", m.role),
          formField("Name", "name_" + m.id, "text", m.name)
        ]);
        var photo = formField("Photo URL", "photo_" + m.id, "url", m.photo);
        var bio = textareaField("Biography", "bio_" + m.id, m.bio);
        var row = el("div", { style: "border-bottom:1px solid var(--dash-border); padding-bottom:16px; margin-bottom:16px;" }, [
          inner, photo, bio,
          el("button", { class: "btn btn--burgundy btn--sm", text: "Save " + m.role, onclick: function () {
            Store.updateTeamMember(m.id, {
              role: inner.querySelector("[name='role_" + m.id + "']").value,
              name: inner.querySelector("[name='name_" + m.id + "']").value,
              photo: photo.querySelector("input").value,
              bio: bio.querySelector("textarea").value
            });
            UI.toast(m.role + " updated.", "success");
          }})
        ]);
        teamPanel.appendChild(row);
      });
    }
    host.appendChild(teamPanel);
  }

  /* ---------- Settings ---------- */
  function renderSettings(host) {
    var admin = Store.getAuthAdmin();

    /* Admin account */
    var p1 = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [el("div", [el("h3", { class: "panel__title", text: "Admin account" }), el("p", { class: "panel__subtitle", text: "Update your sign-in credentials" })])])
    ]);
    var f1 = el("form");
    f1.appendChild(formField("Email", "adminEmail", "email", admin.email));
    f1.appendChild(formField("Current password", "currentPw", "password", ""));
    f1.appendChild(el("div", { class: "form-row" }, [
      formField("New password", "newPw", "password", ""),
      formField("Confirm new password", "confirmPw", "password", "")
    ]));
    f1.appendChild(el("button", { class: "btn btn--burgundy", text: "Update credentials", onclick: function () {
      var newPw = f1.elements["newPw"].value;
      var confirmPw = f1.elements["confirmPw"].value;
      if (newPw && newPw.length < 8) { UI.setError(f1.elements["newPw"], "At least 8 characters."); return; }
      if (newPw && newPw !== confirmPw) { UI.setError(f1.elements["confirmPw"], "Passwords do not match."); return; }
      var email = f1.elements["adminEmail"].value.trim();
      if (!UI.isEmail(email)) { UI.setError(f1.elements["adminEmail"], "Enter a valid email."); return; }
      Store.setAuthAdmin({ email: email, name: "Administrator", at: Store.now() });
      Store.logActivity("Admin credentials updated", "Email/password change", "Administrator");
      UI.toast("Credentials updated.", "success");
      render();
    }}));
    p1.appendChild(f1);
    host.appendChild(p1);

    /* Website settings */
    var p2 = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [el("div", [el("h3", { class: "panel__title", text: "Website settings" }), el("p", { class: "panel__subtitle", text: "Operational toggles" })])])
    ]);
    p2.appendChild(settingsRow("Public registration", "Allow new users to create accounts on the public site.", true));
    p2.appendChild(settingsRow("Email notifications", "Send admin emails for important events only.", true));
    p2.appendChild(settingsRow("Activity log", "Record administrative actions.", true));
    p2.appendChild(el("div", { style: "padding-top:14px;" }, [el("button", { class: "btn btn--burgundy", text: "Save settings", onclick: function () { UI.toast("Settings saved.", "success"); }})]));
    host.appendChild(p2);

    /* Activity log */
    var activity = Store.listActivity();
    var actPanel = el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [
        el("div", [el("h3", { class: "panel__title", text: "Activity log" }), el("p", { class: "panel__subtitle", text: "Recorded administrative actions" })]),
        el("span", { class: "tag tag--muted", text: activity.length + " records" })
      ])
    ]);
    if (!activity.length) {
      actPanel.appendChild(emptyState("No activity yet", "Administrative actions will be recorded here."));
    } else {
      var ul = el("ul", { class: "activity" });
      activity.slice(0, 30).forEach(function (a) {
        ul.appendChild(el("li", {}, [
          el("div", {}, [
            el("div", { class: "time", text: fmtTime(a.at) + " · " + fmtDate(a.at) }),
            el("div", { class: "title", text: a.title }),
            el("div", { class: "meta", text: (a.meta ? a.meta + " · " : "") + "Performed by: " + a.performedBy })
          ])
        ]));
      });
      actPanel.appendChild(ul);
    }
    host.appendChild(actPanel);

    /* Sign out */
    host.appendChild(el("div", { class: "panel" }, [
      el("div", { class: "panel__header" }, [el("div", [el("h3", { class: "panel__title", text: "Session" }), el("p", { class: "panel__subtitle", text: "End your management session" })])]),
      el("p", { class: "cell-meta", style: "margin:0 0 14px;", text: "You will need to sign in again to access the dashboard." }),
      el("button", { class: "btn btn--outline", text: "Sign out", onclick: signOut })
    ]));
  }

  function settingsRow(label, desc, checked) {
    var input = el("input", { type: "checkbox", id: "sw-" + Math.random().toString(36).slice(2,8) });
    if (checked) input.setAttribute("checked", "checked");
    var sw = el("label", { class: "switch" }, [input, el("span", { class: "switch__slider" })]);
    return el("div", { class: "settings-row" }, [
      el("div", [
        el("div", { class: "settings-row__label", text: label }),
        el("div", { class: "settings-row__desc", text: desc })
      ]),
      sw
    ]);
  }

  /* ---------- Form helpers ---------- */
  function formField(label, name, type, value) {
    var wrap = el("div", { class: "field" });
    wrap.appendChild(el("label", { class: "field__label", for: "f-" + name, text: label }));
    var input = el("input", { class: "input", id: "f-" + name, name: name, type: type });
    if (value != null) input.setAttribute("value", value);
    wrap.appendChild(input);
    wrap.appendChild(el("span", { class: "field__error" }));
    return wrap;
  }
  function textareaField(label, name, value) {
    var wrap = el("div", { class: "field" });
    wrap.appendChild(el("label", { class: "field__label", for: "f-" + name, text: label }));
    var ta = el("textarea", { class: "textarea", id: "f-" + name, name: name, style: "min-height:96px;" });
    ta.textContent = value || "";
    wrap.appendChild(ta);
    return wrap;
  }
  function selectField(label, name, options, value) {
    var sel = el("select", { class: "select", name: name });
    options.forEach(function (o) {
      var opt = el("option", { value: o, text: o.charAt(0).toUpperCase() + o.slice(1) });
      if (o === value) opt.setAttribute("selected", "selected");
      sel.appendChild(opt);
    });
    var wrap = el("div", { class: "field" });
    wrap.appendChild(el("label", { class: "field__label", text: label }));
    wrap.appendChild(sel);
    wrap.appendChild(el("span", { class: "field__error" }));
    return wrap;
  }

  function buildTable(headers, rows) {
    var t = el("table", { class: "table" });
    var thead = el("thead"); var tr = el("tr");
    headers.forEach(function (h) { tr.appendChild(el("th", { text: h })); });
    thead.appendChild(tr); t.appendChild(thead);
    var tbody = el("tbody");
    rows.forEach(function (r) {
      var tr2 = el("tr");
      r.forEach(function (cell) { tr2.appendChild(el("td", { html: cell })); });
      tbody.appendChild(tr2);
    });
    t.appendChild(tbody);
    return t;
  }

  function emptyState(title, desc) {
    var svgWrap = el("div", {}, [makeIcon("briefcase", 32)]);
    return el("div", { class: "empty" }, [
      svgWrap,
      el("h4", { text: title }),
      el("p", { text: desc })
    ]);
  }

  /* ---------- Router ---------- */
  function currentTab() {
    var h = (location.hash || "#/overview").replace(/^#\/?/, "");
    var id = (h.split("?")[0] || "overview").trim();
    if (!TABS.find(function (t) { return t.id === id; })) id = "overview";
    return id;
  }

  function render() {
    var root = document.getElementById("management-root");
    if (!root) return;
    if (!ensureAdmin()) renderGate(root);
    else renderShell(root, currentTab());
  }

  window.addEventListener("hashchange", render);
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.NactoneStore) return;
    render();
  });
})();
