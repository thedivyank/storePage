# FreshKart — Online Grocery Store

Built with **React 19** and **Vite**.

## Features

- Live search & category filtering (Fruits & Veg, Dairy & Eggs, Pantry, Snacks)
- Persistent shopping cart backed by `localStorage`
- Inline product card quantity steppers (`−` / `+`)
- Accessible slide-over cart drawer with free delivery progress (orders above ₹499)
- Promo code support (`FRESH10` for 10% off)
- Client-side checkout confirmation with order reference

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

GitHub Pages deploys automatically from `dist/` on pushes to `main` via `.github/workflows/pages.yml`.
