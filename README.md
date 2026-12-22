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
It is Algeria, with the word أحمد raised out of the Sahara as dunes. Images in `public/scene/`:

- `algeria-relief.png`: elevation in metres (red high byte, green low byte, 0 to 3600), blue = how green the north is
- `algeria-mask.png`: distance to the border (red), distance to the coast (green), town and road lights (blue)
- `ahmed.png`: distance to the outline of أحمد, set in Aref Ruqaa Bold (SIL OFL)

Sources: relief from NOAA ETOPO1, 10 arc-minute grid by Fatiando a Terra (CC BY 4.0, credited in the footer);
coast and border from Natural Earth (public domain). Fine ridges and dunes are procedural, heights are exaggerated,
and town and road positions are approximate.

Place names (`places`) and the story copy (`story`) live in `src/data/content.ts`. Without WebGL2 the page falls back
to flat backgrounds, and with reduced motion the scene only changes on scroll.
