# Arcs & Sparks landing page

The game's website, served by GitHub Pages from this branch (`landing-page`,
root folder). It has no build step: `index.html`, `style.css` and `site.js`
are the whole site.

- **Downloads.** The buttons link to the latest release. `site.js` asks
  GitHub's API for that release and points them straight at its Windows
  installer and Mac zip, so a new release needs no change here.
- **Pixel text.** Headings and buttons are drawn in the game's own font, and
  the specialty emblems are the game's. `assets/pixel-data.js` holds both,
  copied from `godot/pixel_font.gd` and `godot/specialty_art.gd`.
- **Art.** `assets/logo.png`, `icon.png`, `robot.png` and `weapons.png` come
  from `godot/art` (the sword's icon is added to `weapons.png` in slot 2).
- **Footage.** Everything in `media` is recorded from the real game with the
  scripts in the game repository's `tools/trailer`: `record.ps1` plays
  scripted matches under Godot's Movie Maker, and `cut.py` cuts the trailer,
  the two mode loops, the posters and the stills.

To preview, serve the folder, for example `python -m http.server`, and open
http://localhost:8000.
