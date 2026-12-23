# Lorong 8-Bit

A pixel art walk around a Malaysian neighbourhood by the sea, seen from above. Run an errand, meet 13 neighbours and earn a kopi.

## Play

Open `index.html` in a browser. There is nothing to install or build.

- Arrow keys or WASD to walk
- Bump into people or press Space to talk
- M opens the map, R toggles the rain, N switches between day and night
- On a phone, tap a spot to walk there or tap a person to talk

## Files

All the art is original and drawn in code, so the game loads no images.

- `art.js` has the drawing tools and every sprite. Each person's colours are in `LOOKS`.
- `map.js` has the map: the shop list is `SHOPS`, the houses are `HOMES`, and everything else is placed in `furnish()`.
- `game.js` has walking, talking, animals and weather. All the dialogue is at the top.
- `style.css` styles the panels and buttons.
- `fonts/` has Pixelify Sans, under the SIL Open Font License.

2026 A project by Iffah Rezali
