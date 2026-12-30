# NOORÉ STUDIO

*Every Moment, Beautifully Created.*

Animated Indian wedding invitations that a family can personalise in the browser and download as a vertical MP4 for WhatsApp.

- 20 original designs, each with its own artwork, lettering, movement and three colour palettes
- A studio with live preview, autosave, photos, up to 8 events, music, and English, Hindi or bilingual wording
- Real MP4 export (1080 × 1920 or 720 × 1280, 30 fps) with progress, cancel and retry
- UPI payment before download, confirmed by you on a private owner page
- Runs with no paid services

The brand name and tagline live in `src/lib/brand.ts`. The logo files in `public/brand` are cut from `brand/noore-logo.webp` by `node scripts/build-logo.mjs`.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run build
npm start
```

Open http://localhost:3000. While editing code, use `npm run dev` instead.

The first video takes longer because Remotion downloads its own headless browser (one time, needs internet) and prepares the scenes. After that, on an 8 GB laptop, a full quality film takes roughly two to five minutes and the light version about one to two.

## Built with

Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Lucide, Zod, and Remotion for both the preview and the MP4. Supabase and Remotion Lambda are optional.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests |
| `npm run test:e2e` | Full check of the built site, including a real video and the payment lock. Uses its own test data |
| `npm run assets:thumbs [id]` | Re-renders the preview images in `public/previews` |
| `npm run qa:templates <folder> <long\|hindi\|photo> [id]` | Contact sheets of designs with difficult content |
| `npm run remotion:studio` | Opens the scenes in Remotion Studio |
| `npm run assets:fonts`, `npm run assets:music` | Rebuild the bundled fonts and music |

## Settings

Copy `.env.example` to `.env.local`. Every variable is explained there. `OWNER_PASSCODE` is needed to confirm payments, and the rest are optional. Only names starting with `NEXT_PUBLIC_` reach the browser, so never put a secret in one.

`NEXT_PUBLIC_SITE_URL` should be set before you go live. It is used for social previews.

## How it fits together

```
src/lib/catalog.ts        the 20 designs as data: names, palettes, fonts, scene order
src/lib/project.ts        one customer's invitation: limits, validation, defaults
src/video/                the film: Invitation.tsx, engine, shared scenes, template artwork
src/components/studio/    the editor
src/components/export/    export page and My creations
src/lib/render/           rendering service, queue, local and Lambda providers, storage
src/lib/store/            where projects are saved: browser or Supabase
scripts/render-worker.mjs renders one MP4 in its own process
```

One component, `src/video/Invitation.tsx`, draws the website preview, the studio preview, the thumbnails and the MP4. That is why the video matches what the customer saw.

### Rendering

1. `POST /api/renders` validates the project and creates a job with a unique ID.
2. Jobs wait in a queue and run one at a time, each in a separate Node process.
3. The export page asks `GET /api/renders/:id` for progress.
4. The download link exists only after the MP4 is complete and moved into place.

The service has four functions: `renderVideo`, `getRenderStatus`, `cancelRender` and `retryRender`, all in `src/lib/render/service.ts`. Jobs and videos are kept in `.data/renders`, uploads in `.data/uploads`. If the server restarts during a render, that job becomes a failure the customer can retry.

The queue lives in memory, so run **one** server process with the local renderer. To run several, use Lambda and move `job-store.ts` to a database table.

## Add a design

1. Add an entry to `src/lib/catalog.ts`. Copy an existing one and change the id, text, palettes, fonts and scenes.
2. Create `src/video/templates/<id>.tsx` exporting `art`. `Stage` draws the background for the whole film, `box` says where text may go in each scene, and `theme` picks the layouts and text animation.
3. Register it in `src/video/templates/index.ts`.
4. Run `npm run assets:thumbs <id>`.
5. Run `npm run qa:templates sheets long <id>`, then again with `hindi` and `photo`, and look at the results.

Text shrinks to fit its box, so long names never spill out. Avoid CSS or SVG blur filters over the whole frame, because they make rendering several times slower. Animate from the frame number only, never from time or `Math.random()`.

## Deploy

**A normal server** (VPS, Railway, Render, Fly) is the simplest choice. Allow at least 2 GB of memory, keep `DATA_DIR` on a persistent disk, then run `npm ci && npm run build && npm start`. On Linux, install the libraries listed at https://www.remotion.dev/docs/miscellaneous/linux-dependencies.

**Vercel or another serverless host** cannot run the local renderer. Use Lambda and Supabase there.

### Remotion Lambda

1. Follow https://www.remotion.dev/docs/lambda/setup to create the AWS user and role.
2. Install the CLI (`npm i -D @remotion/lambda`, same version as the other Remotion packages), then run `npx remotion lambda functions deploy` and `npx remotion lambda sites create src/video/index.ts`.
3. Set `RENDER_PROVIDER=lambda` and the `REMOTION_LAMBDA_*` and AWS variables.

Deploy the site again after changing any design.

### Supabase

1. Run `supabase/schema.sql` in the SQL editor and create the storage bucket.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Finished videos are then stored in the bucket.
3. Set `NEXT_PUBLIC_PROJECT_STORE=supabase` to save projects there too. Rebuild after changing it.

Visitors are identified by an anonymous cookie. Add Supabase Auth if customers should reach their invitations from any device.

The Lambda and Supabase adapters are written and type-checked but have not been run against live accounts. Test them before relying on them.

## Prices and payments

One lifetime pass costs ₹59 and unlocks every design. Nothing else is on sale, and the marriage biodata maker is free. Change the price in `src/lib/pricing.ts`.

1. The customer makes the video. The file is locked on the server, not only hidden on the page.
2. Checkout shows a UPI QR code with the exact amount and an order number.
3. The customer pays, then enters the 12 digit UPI reference (UTR), a name and a mobile number.
4. You get an email. Open `/owner`, sign in with `OWNER_PASSCODE`, compare the reference and amount with your UPI app, and choose **Money received, unlock**.
5. The customer's download opens by itself.

A personal UPI QR code cannot tell a website that money has arrived, so a person must check. **Never unlock on the reference alone, because anyone can type 12 digits.** Single invitations sold before the pass stay unlocked, and any still waiting can be confirmed as usual.

**Lifetime pass.** The customer gets a pass code, and can open the pass on another phone with that code and the mobile number they paid with, on up to 5 devices.

Orders are kept in `.data/payments`. Back that folder up.

To confirm payments automatically, use Razorpay or another gateway. Create the order on the server using `PRICES.lifetime`, verify the signature in a webhook, then save the payment as `paid` in `src/lib/server/payments.ts`. The download lock needs no change.

## Free biodata

`/biodata` runs entirely in the visitor's browser. Details and photo are saved in that browser only and never sent to the server. The page, the PDF and the image are all drawn by `src/lib/biodata/draw.ts`. Add a design in `src/lib/biodata/designs.ts`.

## 3D courtyard

The home page opens on a real-time scene in `src/scene`, made with three.js. Nothing is downloaded except code: every shape and surface is generated.

| File | What it does |
| --- | --- |
| `geometry.ts` | Procedural models: arch, pillars, domes, garlands. Fluting and petals are carved by displacement. |
| `courtyard.ts` | Puts the scene together: instancing, moon and fire shadows, image based lighting, camera, quality levels. |
| `materials.ts`, `bake.ts` | Physically based stone and gold, displaced floor, wetness mask, puddles, ripples and reflections. |
| `fire.ts` | Fluid simulation of the fire on the graphics chip, drawn by ray marching. |
| `particles.ts` | Sparks simulated on the graphics chip, petals, rain and lamp flames. |
| `post.ts` | Ray-marched moonlight shafts, bloom and tone mapping. |

It lowers its own detail on slow devices and stops when it is off screen. Visitors without 3D support, or with data saver on, see a still picture from `public/scene`.

## Email

Set `UPI_ID`, `UPI_NAME`, `OWNER_PASSCODE` and `OWNER_EMAIL` in `.env.local`. That file is private and is never uploaded to GitHub, so set the same values on your host.

Contact messages and payment alerts go to `OWNER_EMAIL`. Every message is also listed on `/owner`, even if an email fails.

- **FormSubmit** is used by default. It is free and needs no account. Its first email has an **Activate Form** link that you must click once. It may ask again when the site gets its own address. Messages pass through FormSubmit's servers.
- **Gmail directly** is more private. Turn on 2-Step Verification, create an app password at https://myaccount.google.com/apppasswords, then set `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env.local` and restart.

## Before launch

- Set `NEXT_PUBLIC_SITE_URL` and a strong `OWNER_PASSCODE` on the server, and activate email.
- Pay yourself a small amount once to check the QR code from start to finish.
- Replace the testimonials on the home page. They are labelled as samples.
- Add a privacy policy and terms. Guests' names, phone numbers and photos are personal data.
- Add rate limiting at your host or proxy, since rendering is expensive.
- Check whether you need a [Remotion licence](https://www.remotion.dev/license). It is free for individuals and small teams, and paid for larger companies.

## Assets

All artwork is drawn in code for this project. The six music tracks are synthesised by `scripts/build-music.mjs`, so there are no third-party recordings. Fonts are under the SIL Open Font License, with notices in `public/fonts/LICENCES.txt`.
