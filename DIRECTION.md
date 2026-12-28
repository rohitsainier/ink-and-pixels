# Creative direction

## The idea: one drop

Every project starts as one small, shapeless thing. The site has a single
protagonist, a drop of liquid metal, and it is always the same drop.

| Where | What the drop does |
| --- | --- |
| Hero | Hangs in space, reacts to the cursor, melts into a play button, an app window and a node network. Film, software, intelligence, one material. |
| One idea | Becomes the frame itself. The same element reshapes into an ad, a product shot, a reel, a website, an article and a workflow. |
| How we work | Is drawn five ways: a cloud of points, a stack of sketches, a bezier construction, a wireframe, a finished render. |
| Technology | Is the centre of gravity the tools orbit. |
| Contact | Fills up as the brief is answered. |

If a visual does not belong to the drop or to real studio output, it is cut.

## Colour

Ground `#08090D`, depth `#17132B`, text `#F5F5F7`. Interface chrome stays neutral:
off-white on black. Colour is treated as light, so it arrives through reflections,
footage and active states, not through gradient fills on type or cards.

Each discipline owns one hue so colour carries meaning:

- Film: magenta `#FF3D9A`
- AI content: cyan `#00E5FF`
- Software: purple `#8B5CFF`
- Automation: digital blue `#4D7CFF` (the smallest share)

Renders bring in warm tungsten and sunset tones to keep the page from going cold.

## Typography

One family, Archivo, pushed along its width axis. Headlines are expanded (125) and
heavy, like a title card in a wide aspect ratio. Body is normal width. Labels and
timecode are slightly condensed with tabular figures. Width is also the type's motion:
words settle from condensed to expanded as if they were liquid finding its level.

Sentence case throughout.

## Page structure

1. Hero, full screen
2. Services, four panels in one viewport; one is open and live, three are waiting
3. Work: four vertical films hung at different heights, then a list of app names beside one
   coloured stage that shows whichever name you point at
4. One idea, pinned and scroll-driven, the signature scene
5. How we work, a drawn path
6. Technology, orbits
7. About, a portrait built from contour lines
8. Contact, a brief in five questions

Further pages: `/work/[slug]`, `/services/[slug]`, 404.

## Component hierarchy

    app/            routes, metadata, API
    content/        all copy and project data (edit here first)
    components/
      sections/     one file per home page scene
      visuals/      the drawn and rendered pieces a scene uses
      three/        WebGL, always lazy
      motion/       reveal, magnetic, cursor, page transition
      ui/           buttons, header, footer
    lib/            hooks, gsap setup, contact validation and delivery

## Motion

- GSAP + ScrollTrigger: anything tied to scroll position.
- Framer Motion: anything tied to state (filters, form steps, menu).
- Three.js / R3F: the hero drop only. It is code-split, and stops when off screen.
- Springs for pointer-driven movement, long ease-out for entrances.
- One moment per scene. Service visuals run only while open; project films play only
  on hover or when centred on a touch screen.
- `prefers-reduced-motion`: no pinning, no autoplay, no cursor, a rendered still in
  place of WebGL, and the "one idea" scene becomes a contact sheet.

## Responsive behaviour

- Desktop: horizontal service panels, films in four staggered columns, orbits.
- Tablet: same scenes, tighter columns.
- Mobile: service panels open vertically, the films become a sideways strip and the
  software stage stays put while the app names scroll under it, the pinned scene stays but its frame is sized to the short edge,
  orbits flatten into rows. No hover-only information anywhere.

## Honesty

No invented clients, quotes or numbers. The films are real posts from the studio's Instagram
and the apps are real releases. Text about a film describes only what is on screen, and films
Instagram marks as AI content say so. App facts and prices come from their own product pages.
