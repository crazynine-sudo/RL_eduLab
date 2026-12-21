<div align="center">
  <img src="public/logo-wordmark.svg" alt="RL-Lab" height="64" />

  <p><strong>3D virtual electronics laboratory · 3D virtual elektronika laboratoriyasi</strong></p>
</div>

RL-Lab is an interactive, university-level virtual electronics lab that runs entirely in the browser
(UZ / EN interface). It combines a 3D breadboard workbench with physics-based device models.

**Laboratories:** diodes · BJT/FET transistors (with thermal drift) · rectifiers · TRIAC phase control · oscillators.

**Features:** 3D workbench with wiring, live oscilloscope and multimeter, synchronized schematics,
formula library, problem solver, quizzes, and CSV / HTML report export. All data is stored locally in the browser.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · three.js · KaTeX

## Run locally

```bash
bun install      # or: npm install
bun run dev      # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `dev` | Start the dev server |
| `build` | Production build into `dist/` |
| `preview` | Preview the production build |
| `lint` | Type-check with `tsc --noEmit` |

## Deploy to Vercel

The repository is preconfigured (`vercel.json`): framework **Vite**, build command `npm run build`, output `dist`.

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repository.
2. Leave the defaults (no environment variables are required) and click **Deploy**.

Or from the terminal: `npx vercel --prod`.

Optional: on a custom domain set `SITE_URL=https://your-domain.com` so the social-preview image URL is absolute.

## Brand assets

`public/logo.svg` (mark), `public/logo-wordmark.svg` (mark + name), `public/favicon.svg`,
`public/og-image.png` (1200×630), `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png`.
