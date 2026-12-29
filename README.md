# Ram Mohan Madhamanchi

Portfolio site. The home page opens with a scroll-driven film of a steel hinge that turns out to be part of a laptop, then covers his work in data and AI and his path from mechanical engineering. Next.js (App Router, JavaScript), exported as a static site for GitHub Pages.

```bash
npm run dev     # http://localhost:3000
npm run build   # static export to ./out
```

## Editing content

**Home page:** the words are in `components/home/`, one file per group of sections. His name, title, links and search description are in `content/site.js`. If you change the name, title or intro in `Opening.js`, change both copies: one sits on the laptop screen, the other on the page.

**Case studies** (`/projects/[slug]/`) are built from `content/projects.js`. Any value wrapped in `[square brackets]` is a **placeholder**: it renders in a dashed "unfilled" style and is never linked. Replace it and it renders normally.

| File | What it holds |
| --- | --- |
| `content/site.js` | Name, title, description, links, case-study navigation |
| `content/projects.js` | Case studies: contributions, how it works, documented results with sources, system diagrams |
| `content/identity.js`, `capabilities.js`, `timeline.js`, `beyond.js`, `reference.js` | Résumé facts from the previous home page, kept for reference and not shown |

Only add results and metrics you can stand behind.

## Adding engineering assets (CAD renders, drawings)

The mechanical case study (`excavator-prototype-engineering` in `content/projects.js`) has a `media` block with empty slots. Until files are added, each slot renders as a labeled frame, never as stand-in imagery.

1. Put exported files in `public/work/mechanical/`. Use WebP or PNG at about 1600–2400 px wide. Only use material cleared for public sharing, since client work may be confidential.
2. Set `src` (e.g. `/work/mechanical/assembly-render.webp`), plus `width`, `height`, `alt` and `caption`.
3. Optionally add callouts: `annotations: [{ x: 42, y: 30, label: "Boom pivot", note: "…" }]`, where `x` and `y` are percentages of the image.
4. For the drawing vs. render slider, set `media.compare.drawing` and `media.compare.render` to two images with **identical framing**.

Once `media.primary.src` is set, that render automatically replaces the line illustration on the project card and at the top of the case study.

**3D viewer.** The rotatable exploded assembly is currently a demonstration model drawn in SVG. When a `.glb` export of one of Ram's models is available, set `media.model` and add a React Three Fiber viewer (`three`, `@react-three/fiber`, `@react-three/drei`). Those packages are deliberately not installed until a real model justifies them.

## Structure

```
app/
  layout.js          shared by every page: font, metadata, structured data
  page.js, home.css  the home page
  (case)/            case studies, with their own layout and styles (case.css)
components/home/     home page sections
components/          case-study components
lib/home/            film.js (opening and closing film), sections.js (everything between), film.json (frame data)
public/film/         film frames, packed
film-source/         Blender scripts behind the film
```

The home page and the case studies have separate stylesheets, so links between them are plain `<a>` tags that load the page in full.

## Motion and accessibility

- The film follows the scroll position. "Skip intro" jumps to his name.
- With `prefers-reduced-motion`, the page shows still pictures. Without JavaScript, every section is plain text in order.
- `components/home/Motion.js` starts the scripts after React has hydrated. The home page markup never re-renders, so those scripts own the DOM.

## Deploying

`.github/workflows/deploy.yml` builds and publishes `out/` on every push to `main`. In the repository settings, set **Pages → Source** to **GitHub Actions**.
