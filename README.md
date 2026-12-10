# VALUECON Website

Company site for **VALUECON** (formerly No2fire), with Valuecon branding throughout.

## Tech stack

| Layer | Choice |
|--------|--------|
| UI | **React 19** + TypeScript |
| Build | **Vite 8** |
| Routing | **react-router-dom 7** |
| Styles | Plain CSS (co-located with each component) |
| Lint | oxlint |

No UI kit, no Three.js — galleries use CSS 3D.

## Run locally

```bash
cd valuecon-site
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Folder structure

```
src/
  app/              # app-level helpers (ScrollManager)
  layout/           # shell: Navbar, Footer, FloatingActions
  sections/         # home-page blocks (Hero, Trending, Contact…)
  pages/            # route screens (/lpcb, /career, /blog…)
  shared/           # reusable pieces (CableBackground)
  data/             # content modules (brand, products, exhibitions…)
  hooks/            # useReveal, useCylinderDrag
  styles/           # global CSS tokens
  App.tsx           # routes
  main.tsx          # entry
public/assets/      # logo, videos, exhibition images
```

Each feature folder keeps its `.tsx` + `.css` together. Aim: keep files under ~250 lines.
