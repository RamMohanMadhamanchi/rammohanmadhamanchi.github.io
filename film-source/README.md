# Film source

Blender (`bpy`, Cycles) scripts behind the 3D footage on the home page, kept for future changes. The site build doesn't use them, and the rendered PNG frames are not in the repository because of their size.

| File | What it makes |
| --- | --- |
| `scene_fine.py` | The laptop and hinge, with the machined-steel materials used in the close-ups |
| `shots_fine.py`, `lights_fine.py` | The camera moves, and the five lamp stills of the opening frame |
| `scene.py`, `shots.py` | The earlier version of the same scene, still used for the wider shots |
| `ram2.py` | The excavator arm and the dial |
| `build.py` | Packs rendered frames into `public/film` and writes the data now in `lib/home/film.json` |

The scripts expect the working folders they were written in (`out/`, `site/`, `pub/`), so paths need adjusting before a new render.
