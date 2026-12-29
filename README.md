# Ink & Pixels studio website

Next.js 16, TypeScript, Tailwind 4, GSAP, Framer Motion and Three.js (React Three Fiber).
The thinking behind the design is in [DIRECTION.md](DIRECTION.md).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # contact validation, spam checks, rate limit
npm run build && npm start
```

## Make it yours

| To change | Edit |
| --- | --- |
| Name, email, social links | `content/site.ts` |
| Services | `content/services.ts` |
| Films and apps | `content/projects.ts` |
| Process, tools, budget and timeline choices | `content/studio.ts` |
| Colours and type | `@theme` in `app/globals.css` |

### Adding a film

1. Copy an entry in `films` in `content/projects.ts` and give it a new `slug`.
2. Put these in `public/media/work`, all 9:16:
   - `<slug>.mp4`: the full film with sound
   - `<slug>-loop.mp4`: 8 to 10 silent seconds for the hover preview, 540 px wide, under 1 MB
   - `<slug>.jpg`: the still shown before it plays
   - `<slug>-1.jpg`, `-2.jpg`, `-3.jpg`: the three frames on its page

```bash
ffmpeg -ss 0 -t 8 -i film.mp4 -an -vf "scale=540:-2" -crf 27 -pix_fmt yuv420p -movflags +faststart my-film-loop.mp4
```

The current four are the latest posts from instagram.com/ink.an.pixels, saved on 28 December 2026.
New posts do not appear by themselves.

### Adding an app

Copy an entry in `apps`, then save a transparent PNG of its interface as
`public/media/work/apps/<slug>.png` and put its pixel size in `size`. Prices and links are typed
by hand, so change them here when they change in the store.

## Contact form

The browser posts to `app/api/contact/route.server.ts`, which checks the origin, limits each visitor to
five messages in ten minutes, validates every field, drops bots quietly, and passes the brief on.

Copy `.env.example` to `.env.local` and fill in Resend (email), a webhook, or both.
**In production, with neither set, the form tells visitors it could not send** and shows your
email address. In development, inquiries are saved to `.data/inquiries.jsonl`.

The rate limiter lives in memory, which suits one server. On a platform with many instances,
put a shared store behind `lib/rate-limit.ts`.

## Publishing

The live copy is on GitHub Pages: https://rohitsainier.github.io/ink-and-pixels/

```bash
npm run publish:pages
```

That builds the site as plain files and replaces the `gh-pages` branch. It takes about a minute to
appear. Pushing to `main` alone does not change the live site.

GitHub Pages has no server, so in that build **the contact form opens the finished brief as an email
in the visitor's own mail app** and they press send. Files named `*.server.ts` are left out, and
images are resized ahead of time by `scripts/pages.mjs`. For a form that sends by itself, host the
normal build (`npm run build && npm start`, or Vercel) and set `NEXT_PUBLIC_SITE_URL`.

## Footage

The 3D scenes outside the portfolio are made in code. `blender/scenes.py` builds them and
`blender/render.sh` renders and encodes them into `public/media`. Frames in `blender/out` are only a cache.

## Accessibility and performance

- Reduced motion: no pinning, autoplay, cursor or WebGL. The pinned scene becomes a contact sheet.
- WebGL loads after the first paint, stops off screen, and lowers its resolution on slow GPUs.
  Without WebGL 2, or with data saver on, a rendered still is used.
- Films load only when hovered, or when centred on a touch screen.
