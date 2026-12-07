# N.A.C.T.O.N.E. Website — Flat layout

**National Academy of Coding, Technology and Online Network Education**

This is the same N.A.C.T.O.N.E. website as the standard build, but with every
file placed in a single folder (no `css/`, `js/`, or `assets/` subdirectories).
All links inside the HTML and JS have been updated to point to the flat
filenames, so the site works when all files live side by side.

## Files in this package

```
nactone-flat/
├── index.html              Home
├── about.html              About + leadership
├── projects.html           Public projects list
├── learning.html           "Coming soon" page
├── hire-us.html            Project request form
├── contact.html            General contact form
├── terms.html              Terms & Conditions
├── privacy.html            Privacy Policy
├── login.html              User sign in
├── register.html           User registration
├── forgot-password.html    Password reset request
├── management.html         Admin login + dashboard (5 tabs)
│
├── variables.css           Design tokens
├── base.css                Reset + base typography
├── components.css          Buttons, cards, forms, footer, nav
├── pages.css               Page-specific styles
├── dashboard.css           Management dashboard styles
│
├── store.js                localStorage data layer
├── main.js                 Shared UI helpers
├── layout.js               Injects the shared navbar + footer
├── dashboard.js            Management dashboard controller
│
├── logo.png                Official N.A.C.T.O.N.E. logo
├── favicon.svg             Inline SVG favicon
│
└── README.md               This file
```

## How to run

This is a static site. You can:

1. **Open directly**: double-click `index.html` in your file manager.
2. **Local server** (recommended, so localStorage and form features work
   correctly on every browser):

   ```bash
   # Python 3
   python3 -m http.server 8000

   # Node (no install)
   npx serve .
   ```

   Then visit `http://localhost:8000`.

## Brand identity

- **Logo**: used exactly as supplied, in `logo.png`.
- **Colors**: Black `#000000`, White `#FFFFFF`, Warm Ivory `#F5F2EA`,
  Deep Burgundy `#5A1F2B`, Soft Stone `#D8D3C8`, Charcoal `#242424`.
- **Typography**: Georgia/Times-style serif for headings, system sans-serif
  for body. The site is predominantly light mode.

## Management dashboard

Open `management.html`. Sign in with any valid email and a password of 8+
characters (front-end simulation — replace with Supabase Auth in production).

The dashboard uses a polished, modern layout: floating white container on a
warm ivory canvas, horizontal pill-style top nav, KPI cards with subtle
shadow, and a hero band with featured project.

Five tabs: **Overview**, **Projects**, **Users**, **Content**, **Settings**.

## Notes on the flat layout

- All CSS, JS, and image references use plain filenames (e.g. `logo.png`,
  `variables.css`, `store.js`) instead of `assets/logo.png`,
  `css/variables.css`, `js/store.js`.
- This is useful when uploading to hosts that flatten directories, or when
  you want to test the site without a directory structure.
- The functionality is identical to the standard build.

---

&copy; N.A.C.T.O.N.E. — National Academy of Coding, Technology and Online
Network Education.
