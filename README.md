# Lorong 8-Bit

A pixel art walk around a Malaysian neighbourhood by the sea, seen from above. Do uncle's shopping, meet 16 neighbours and earn a kopi. Doors with a yellow mat lead inside: Kedai Kopi, Kedai Buku, Kedai Runcit and Nek Som's house, which has an upstairs.

## Play

Open `index.html` in a browser. There is nothing to install or build.

- Arrow keys or WASD to walk
- Press Space to talk to people, sit down or open things
- Walk into a door with a yellow mat to go inside
- Walk up the stairs in Nek Som's house to reach the second floor
- M rolls the map open and shut, R toggles the rain, N switches between day and night
- C opens your wardrobe: change your scarf or hair, specs, clothes, bag and umbrella. The wardrobe upstairs in Nek Som's house works too
- Esc opens the settings, where you can turn the music and the sounds on or off
- On a phone, tap a spot to walk there or tap a person to talk

## Files

All the art is original and drawn in code, so the game loads no images. The music and sounds are made in code too.

- `art.js` has the drawing tools and the sprites for animals, plants, vehicles and boats.
- `people.js` draws the little people and their walk. What everyone wears is in `LOOKS`, and what you can choose is in `WARDROBE`.
- `map.js` has the map: the shop list is `SHOPS`, the houses are `HOMES`, and everything else is placed in `furnish()`.
- `rooms.js` has the rooms you can walk into. Each one is a `makeRoom` with its own walls, furniture and people.
- `food.js` draws every dish (`MENU`) and cold drink (`DRINKS_COLD`).
- `zoom.js` has the close-ups: the bookshelf (`BOOKS`), the chiller, the snacks and the fridge. The jumping fish are here too, in `LEAPERS`.
- `shop.js` has the groceries and their prices, uncle's shopping list (`LIST`), the baskets and the kopi bungkus.
- `faces.js` has the portraits for conversations. Each person's features are in `FACES`.
- `paper.js` has the conversation frame, the button icons and the map scroll.
- `sound.js` makes the music and every sound effect with the browser's own synth.
- `game.js` has walking, talking, animals and weather. All the dialogue is at the top.
- `style.css` styles the panels and buttons.
- `fonts/` has Jersey 10, under the SIL Open Font License.

2026 A project by Iffah Rezali
