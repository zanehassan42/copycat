# Copycat

A free daily browser game about starting trends and catching them early.
This is build step 1: the prototype rebuilt as a Next.js app, still playing against a simulated crowd.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000 (on a phone on the same Wi-Fi, use your computer's local IP, e.g. http://192.168.1.20:3000).

## Where things live

- `lib/sim.ts`: the simulated crowd, feed and scoring (ported from `prototype.html`). Replace with Supabase in step 2/3.
- `components/Game.tsx`: the four screens (intro, play, fast-forward, summary).
- `components/art.tsx`: the SVG mascot, parade cat, crowd scene and night backdrop.
- `components/widgets.tsx`: odometer counter, sparkline, 24h chart, parade, confetti.
- `app/globals.css`: all styling.

## Hosted preview

`PREVIEW_EXPORT=1 npx next build` writes a static copy to `.next-preview/` with relative asset paths, used for the hosted preview link. Normal builds and Vercel are unaffected.
