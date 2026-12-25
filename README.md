# Let go

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Fevicol or Pidilite. Design proposal only: no checkout, no forms, no tracking. Official site: https://fevicol.in/

A page that will not let go: letters stretch and get pulled back, the cursor drags sticky threads, and a matka holds up a chair, a trunk, a cycle, a sideways ladder, an umbrella and a fan. Shake it as hard as you like. Then make your own mess and save a picture.

- Three.js. The glue is one metaball field: capsules and inflated letters are added into a half-size float buffer, then lit once. Objects are original procedural geometry. No image files are used in the live version.
- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which is what GitHub Pages serves.
- `tools/check.py` checks for cut-off or colliding text at five screen sizes; `tools/shots.py` makes contact sheets; `tools/perf.py` measures load and frame rate.
- Add `?still` to see the version shown for reduced motion or no WebGL.
- Lettering: Modak and Baloo 2 by Ek Type (SIL Open Font License 1.1).

Contact: jlakshay05@gmail.com
