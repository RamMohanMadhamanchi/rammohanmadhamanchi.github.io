# Ram Mohan Madhamanchi

Portfolio site. The home page opens with a scroll-driven film of a steel hinge that turns out to be part of a laptop, then covers his work in data and AI and his path from mechanical engineering. Next.js (App Router, JavaScript), exported as a static site for GitHub Pages.

```bash
npm run dev     # http://localhost:3000
npm run build   # static export to ./out
```

## Editing content

**Home page:** the words are in `components/home/`, one file per group of sections. His name, title, links and search description are in `content/site.js`. If you change the name, title or intro in `Opening.js`, change both copies: one sits on the laptop screen, the other on the page.

**Case studies** (`/projects/[slug]/`) are built from `content/projects.js` and linked from the project list. A value wrapped in `[square brackets]` still needs an answer from Ram, and the page leaves it out until you replace it.

| File | What it holds |
| --- | --- |
| `content/site.js` | Name, title, description, links, case-study navigation |
| `content/projects.js` | Case studies: contributions, how it works, documented results with sources |
| `content/identity.js`, `capabilities.js`, `timeline.js`, `beyond.js`, `reference.js` | Résumé facts from the previous home page, kept for reference and not shown |

Only add results and metrics you can stand behind.

## Case-study pictures

Each project's `image` is a 3:2 WebP in `public/img/projects/large/` (up to 1800 px wide), with a 900 x 600 copy in `public/img/projects/` for the list on the home page. `tone` sets the page colour behind it. Only use material cleared for public sharing, since client work may be confidential.

## Structure

```
app/
  layout.js          shared by every page: font, metadata, structured data
  page.js, home.css  the home page
  (case)/            case studies, with their own layout and styles (case.css)
components/home/     home page sections
components/case/     case-study scroll effects
components/{interactive,layout,projects,system}/
                     mostly from the previous design, no longer shown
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
