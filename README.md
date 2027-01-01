# Ahmed Bernous — Portfolio

Personal portfolio built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and the **Architect of Precision** design system (`DESIGN.md`).

## Run locally

Requires **Node.js 20+** (see `.nvmrc`).

```bash
nvm use
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Content

Site copy and structure live in `src/data/content.ts` — experience from your CV, projects and testimonials from [ahmedbernous.tech](https://ahmedbernous.tech).

## Build

```bash
npm run build
npm start
```

## Production setup (ahmedbernous.com)

This site is the main portfolio at **https://ahmedbernous.com**. The AI app service landing page lives at **https://ai.ahmedbernous.com** (repo `ahmedbernous21/services`). Both sites share:

- **Brand:** the same light palette (`--bg #f7f6f2`, ink `#15171a`, accent `#1f4fd8`) and Geist fonts. The colours in `DESIGN.md` describe the earlier dark theme; `src/app/globals.css` is the source of truth.
- **Leads:** `POST /api/lead` (`src/app/api/lead/route.ts`) validates, spam-checks and stores inquiries in the same Google Sheet as the AI site, tagged `Source = Portfolio`. The logic in `src/lib/lead-core.js` is a copy of `server/lead-core.js` from the services repo; keep them in sync.
- **Tracking:** one GTM container and GA4 property, Consent Mode v2, and a consent cookie on `.ahmedbernous.com` shared by both sites. Events: `contact_click`, `booking_started`, `booking_completed`, `generate_lead` (only after the lead is stored). No personal data goes to the dataLayer.
- **Booking:** Cal.com overlay, loaded on first click. Set `NEXT_PUBLIC_CAL_LINK`; until then booking buttons are hidden.

Environment variables are listed in `.env.example`. Set them in Vercel (project `ahmedbernous`) and redeploy; `NEXT_PUBLIC_*` values are baked in at build time.

## The landscape

`src/scene/dunes.ts` draws the fixed canvas behind the hero, story and contact sections (plain WebGL2, no library).
`public/scene/ahmed.png` holds the distance field of the word أحمد, set in Aref Ruqaa Bold (SIL OFL).
Story copy lives in `story` in `src/data/content.ts`. Without WebGL2 or a graphics card, or when the scene stays
under 25 fps at its lowest quality, the page shows pictures of the landscape instead (`public/scene/still-*.webp`),
and with reduced motion the scene only changes on scroll.
The scene lowers its own quality when frames come late (`TIERS` in `dunes.ts`) and rests after 12 seconds without input.
`public/scene/algeria.png` holds the distance to Algeria's border (Natural Earth, public domain) for the opening map.
