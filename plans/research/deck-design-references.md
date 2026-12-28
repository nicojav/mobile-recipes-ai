# Deck redesign: references, directions and Expo Go feasibility

Research for issue #24 (part of map #23). Checked 2026-12-28.

**The brief.** One design with all three: a visual world of its own, the user's
kitchen at the centre (had / missing), and movement of its own. It has to work
for a fast one-handed pick and for relaxed browsing. One-card-at-a-time, the
"Mercado" style and the photo centrepiece are all open. Free, runs in Expo Go.

**How to read this.** Skim Part 1 and note what makes you feel something, good
or bad. Part 2 combines those ingredients into five very different directions.
In Part 1, **Look / moves** is what the linked page says unless marked
*(recall)*, which means general knowledge the page did not confirm. Screenshots
and videos were not viewed: open the links and judge with your own eyes.

---

## Part 1: references

### 1. Fileteado porteño
- Source: <https://en.wikipedia.org/wiki/Fileteado>
- Look: fine ornamental lines, climbing plants and flowers, bright colours,
  symmetry, shading for depth, framed compositions with sayings, elaborate
  lettering. Buenos Aires signs, trucks, old colectivos.
- Moves: it is painted, so it doesn't. *(recall: the strokes suggest a
  draw-on animation.)*
- Here: a visual world that is unmistakably Argentine. Dish names as painted
  signs; a flourish that draws itself around the dish you can cook complete.

### 2. Figuritas albums ("late / nola")
- Source: <https://lanacion.com.ar/deportes/futbol/cuantas-figuritas-tiene-el-album-del-mundial-2026-nid27042026/>
- Look: the page covers the slang ("late" = la tengo, "nola" = no la tengo),
  the album and the packs. *(recall: numbered empty slots, glossy and foil
  stickers.)*
- Moves: *(recall: tear the pack, flip through the stack, peel and stick.)*
- Here: the have/missing mechanic already exists in the user's culture. Each
  ingredient is a filled or empty slot; a dish with everything is the foil one.

### 3. Magnetic Poetry
- Source: <https://en.wikipedia.org/wiki/Magnetic_Poetry>
- Look: individual words on small magnets, arranged on a fridge or any metal
  surface; often themed.
- Moves: by hand; people rearrange them informally.
- Here: ingredients are word magnets and the screen is your fridge door. The
  kitchen is literally the material the dishes are made from.

### 4. Volvelle (paper wheel chart)
- Source: <https://en.wikipedia.org/wiki/Volvelle>
- Look: stacked paper discs; astronomy books, later tax, first aid, bird calls,
  the Led Zeppelin III sleeve.
- Moves: you turn one disc against another to line up values and read a result.
- Here: turn a disc to bring a dish into a window while other windows reveal
  which of your ingredients it uses.

### 5. Split-flap board
- Source: <https://en.wikipedia.org/wiki/Split-flap_display>
- Look: rows of flaps with printed characters or whole words; readable from
  wide angles.
- Moves: flaps cycle through many values before landing, with a distinctive
  metallic flapping sound.
- Here: the loading wait becomes the show: the five names clatter into place.

### 6. *Cent mille milliards de poèmes* (Queneau, design by Robert Massin)
- Source: <https://en.wikipedia.org/wiki/Hundred_Thousand_Billion_Poems>
- Look: a book of ten sonnets with every line on its own cut strip of card.
- Moves: flip any strip independently to recombine.
- Here: a dish as horizontal strips (name / what you have / what's missing /
  time). Flip the whole stack to change dish.

### 7. Little Printer (BERG)
- Source: <https://www.designboom.com/technology/little-printer-by-berg/>
- Look: receipt-sized strip, like a tiny newspaper, from a small glossy printer
  with a brushed steel front.
- Moves: thermal paper feeds out of the steel frame; can arrive on a schedule.
- Here: suggestions as a kitchen ticket. Monochrome, typographic, no photo
  needed.

### 8. *Salt Fat Acid Heat*, illustrated by Wendy MacNaughton
- Source: <https://www.saveur.com/salt-fat-acid-heat-cookbook-art>
- Look: watercolour food drawn from life; ingredient diagrams modelled on
  antique botanical charts with engraving-style lettering; colour wheels with
  palettes taken from old master paintings.
- Moves: print; static.
- Here: a warm hand-painted world where the ingredients, not the finished-dish
  photo, are the art.

### 9. Knolling
- Source: <https://en.wikipedia.org/wiki/Knolling>
- Look: objects squared and aligned at right angles so everything is visible at
  once, seen as a flat lay.
- Moves: *(recall: stop-motion videos where a pile snaps into the grid.)*
- Here: your counter seen from above; each dish pulls its ingredients into a
  tidy layout and leaves gaps for what's missing.

### 10. (Not Boring) Habits
- Source: <https://developer.apple.com/news/?id=9ab1g4r3>
- Look: bold, brash, game-like 3D.
- Moves: a checkbox becomes a press-and-hold with an explosive 3D animation,
  custom sound and tuned haptics. The developer found users needed feedback
  telling them to keep holding.
- Here: "Cocino esta" as one big physical press instead of a tap on a card.
  iOS/SceneKit, so borrow the feel, not the tech.

### 11. Balatro-style card tilt (community recreation)
- Source: <https://godotshaders.com/shader/balatro-card-tilt/>
- Look: a flat card that fakes 3D perspective.
- Moves: tilts toward the pointer and springs back flat in about 0.1 s.
- Here: cards that feel like objects under the thumb or as the phone tilts.
  The page is a fan shader, not the game itself.

### 12. SuperCook (the closest functional competitor)
- Source: <https://apps.apple.com/us/app/id1477747816>
- Look: the listing text says little; it was not possible to judge the visuals.
- Moves: not described. Pantry picked from 2,000+ categorised ingredients,
  voice input, a "missing one ingredient" filter.
- Here: shows "what's missing" is a useful axis to sort by, not only a warning
  line. It is the utilitarian baseline to *not* look like.

---

## Part 2: five directions

They differ on purpose in surface (fridge, album, paper roll, disc, tabletop),
in how many dishes are visible, and in how important the photo is.

**Shared constraint:** a batch arrives as 2 cards, then 3 (CLAUDE.md,
"Prefetching"). Every direction that shows five things at once needs a visible
"3 more coming" state that looks intentional.

### A. "La puerta de la heladera" (magnets)

```
 [HUEVO]   [PAPA]      [CEBOLLA]
     [QUESO]      [ARROZ]
  +--------------------------+
  | Tortilla   30'     o     |  <- note held by a magnet
  | [HUEVO][PAPA][CEBOLLA]   |
  | [- - PEREJIL - -]  amber |
  +--------------------------+
```

- World: enamel surface, chunky word magnets, paper notes; photo is at most a
  small taped print.
- Kitchen: the magnets are your active items, always on screen.
- Movement: change note and magnets fly to it on springs; missing ones are
  dashed outlines. Drag a magnet onto the door's centre to ask "which of these
  use it?" (filters the five already loaded, no new request).
- Quick: five notes stacked at thumb height, sorted by fewest missing; tap one.
  Browse: play with magnets and watch notes light up.
- References: 3, 9.
- Risk: can become clutter with 30 items; show only the used ones large.

### B. "El álbum" (figuritas)

```
  +------+ +------+
  | * 12 | |  13  |   * = foil: you have everything
  +------+ +------+
  +------+ +------+ +------+
  |  14  | |  ...  | |  ...  |   slots fill as they arrive
  +------+ +------+ +------+
```

- World: printed album page, numbered slots, glossy stickers, "late" / "nola"
  stamps. Photo lives inside the sticker.
- Kitchen: sticker back is a mini-grid of ingredient slots, filled or empty.
- Movement: loading is tearing open a pack (swipe across); stickers slap into
  slots; press and hold lifts one, it tilts and shines; flip for the back.
- Quick: the foil one is visibly the answer. Browse: flip through all.
- References: 2, 11.
- Risk: playful enough to tire after weeks; collecting suggests a history
  feature that isn't in scope. It is only the look and mechanic.

### C. "La comanda" (thermal ticket)

```
  ,-.-.-.-.-.-.-.-.-.-.-.
  | 1. TORTILLA   30'    |
  |    huevo ...... late |
  |    perejil .... NOLA |  <- circled in amber marker
  |- - - - tear - - - - -|
  | 2. ARROZ CON...      |
```

- World: one long receipt, monospaced type, rubber stamps, marker circles. No
  photo, or an optional dithered one.
- Kitchen: every dish is printed as a line per ingredient: have or missing.
- Movement: it prints, line by line, with haptic ticks (the wait *is* the
  animation); scroll the roll; pull sideways to tear off the chosen one, which
  becomes the recipe.
- Quick: each ticket header is name, minutes, "falta 1"; tear the first.
  Browse: scroll the roll, unfold tickets.
- References: 7, 5.
- Risk: loses appetite appeal without food imagery. Strongest answer to missing
  or slow photos, since it needs none.

### D. "La rueda" (fileteado volvelle)

```
          .-""""-.
       .'  [dish]  '.      <- window at the top
      /  late: huevo  \    <- punched windows
     |   nola: perejil |
      \      (o)      /
  =====\==== thumb ===/====  disc half off the bottom edge
```

- World: a painted disc with fileteado ornament, dish photo in a round window,
  saturated colour.
- Kitchen: your ingredients around the rim; the current dish's ones swing
  inward or light up, missing ones show an amber gap.
- Movement: rotate with the thumb, five detents with a haptic click, flick to
  spin. The country roulette fits naturally as a second disc.
- Quick: one flick, press the hub. Browse: turn slowly, read windows.
- References: 1, 4, 5.
- Risk: rotary gestures are less discoverable than swiping; long Spanish dish
  names don't sit well on curves.

### E. "La mesada" (living flat lay)

```
   (tomate)   (huevo)        ( ) <- dashed: missing
        \        |          /
              [ DISH NAME ]
      -----------------------------
      o  o  [o]  o  o    <- five dishes, thumb strip
```

- World: watercolour or cut-paper ingredients on a countertop seen from above;
  no dish photo at all.
- Kitchen: the whole screen is your ingredients. Unused ones sit faded at the
  edges.
- Movement: slide along the bottom strip and the same ingredients continuously
  rearrange into the next dish, scrubbable and reversible.
- Quick: tap a dot, glance, go. Browse: scrub back and forth.
- References: 8, 9.
- Risk: **highest art cost.** Needs an illustration per ingredient, and
  ingredients are free text. Needs a fallback (a lettered paper label).

---

## Part 3: feasibility in Expo Go

### Versions

Installed in this repo: `expo` 57.0.20, `react-native` 0.86.3,
`react-native-reanimated` 4.5.1, `react-native-worklets` 0.10.1,
`react-native-gesture-handler` 2.32.0, `react-native-svg` 15.15.4,
`expo-haptics` 57.0.2, `react` 19.2.8. These match
`node_modules/expo/bundledNativeModules.json`, the list of versions SDK 57
expects.

| Capability | In Expo Go? | Installed? | Notes and source |
|---|---|---|---|
| Reanimated 4.5.1 | Yes | Yes | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/); 4.5.x supports RN 0.86 with worklets 0.10 ([compatibility](https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility/)) |
| Gesture Handler 2.32 | Yes | Yes | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/gesture-handler/) |
| SVG 15.15.4 | Yes | Yes | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/svg/) |
| Skia 2.6.2 | Yes | **No** | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/skia/); about 4 MB on Android ([v2 docs](https://wcandillon.github.io/react-native-skia/v2/docs/getting-started/installation/)) |
| Haptics | Listed for SDK 57 | Yes | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/haptics/); on Android prefer `performAndroidHapticsAsync` (`Clock_Tick`, `Confirm`, `Drag_Start`...) |
| Sensors (`expo-sensors`) | Yes | **No** | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/sensors/). Reanimated's [`useAnimatedSensor`](https://docs.swmansion.com/react-native-reanimated/docs/device/useAnimatedSensor/) avoids the extra package |
| Entering/exiting animations | Yes (Reanimated) | Yes | [Docs](https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/entering-exiting-animations/): Android supported |
| Sound (`expo-audio`) | Yes | **No** | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/audio/); needs free sound files |
| Linear gradient | Yes | Yes | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/linear-gradient/) |
| Mesh gradient | Yes | **No** | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/mesh-gradient/) |
| Blur | Yes | **No** | [Expo v57 docs](https://docs.expo.dev/versions/v57.0.0/sdk/blur-view/): Android needs `BlurTargetView` and an explicit `blurMethod` |
| RN `filter`, `boxShadow`, `mixBlendMode` | Built in | Yes | [RN docs](https://reactnative.dev/docs/view-style-props): New Architecture; blur filter is Android 12+, blend modes Android 10+ |
| Shared element transitions | **No** | n/a | Behind a static flag, off by default in the installed 4.5.1; static flags [cannot be changed in Expo Go](https://docs.swmansion.com/react-native-reanimated/docs/guides/feature-flags/) |

**Two traps.**
1. The main Skia docs site now describes v3, published as `react-native-skia`.
   That is not what Expo Go contains. Use `npx expo install
   @shopify/react-native-skia` and the
   [v2 docs](https://wcandillon.github.io/react-native-skia/v2/docs/getting-started/installation/).
2. Don't design around a card morphing into the Detail screen with shared
   element transitions. Do it inside one screen with ordinary Reanimated values.

### Per direction

| | Built from | Needs installing | Difficulty (judgement) | Hard part |
|---|---|---|---|---|
| A. Magnets | Views, RNGH pan, Reanimated springs, SVG dashes | Nothing | Low-medium | Laying out magnets of different widths without overlap |
| B. Álbum | Reanimated flip and tilt; Skia [shader](https://wcandillon.github.io/react-native-skia/v2/docs/shaders/overview/) for foil; `useAnimatedSensor` | Skia | Medium | Foil that looks good; pack tear |
| C. Comanda | ScrollView, Reanimated reveal, SVG torn edge, haptics, a monospace font | Nothing (Skia only for dithered photos) | Low-medium | Haptic timing that feels like a printer, not a buzz |
| D. Rueda | RNGH pan turned into an angle, Reanimated rotation, SVG paths and curved text | Nothing | Medium | Rotary physics and snapping; drawing the fileteado art |
| E. Mesada | Reanimated interpolation between layouts; Skia [Atlas](https://wcandillon.github.io/react-native-skia/v2/docs/shapes/atlas/) only if many sprites | Nothing for a prototype | Medium-high | The illustrations and the name matching |

All five use haptics and Reanimated, which are already installed. The fonts in
any direction can be loaded with `expo-font`, as today.

If Skia draws the dish photos (B, C), it loads them separately from
`expo-image`. A second request for an image still being generated might
trigger a second generation in the Worker; that was not checked, so verify it
before prototyping with real images. Prototypes should use local stand-ins.

### Card data that doesn't exist today

Today's `Card`: `title`, `dishKey`, `description`, `minutes`, `effort`,
`servings`, `calories`, `ingredients[{name, quantity, have}]`, `steps`,
`imagePrompt` (`packages/shared/src/api.ts`). `have` plus `name` is enough for
a basic had/missing view in all five.

| Need | A | B | C | D | E | Where it could come from |
|---|---|---|---|---|---|---|
| Link from a card ingredient to the user's item (the model may write "huevos" for `huevo`) | yes | no | no | yes | yes | Client-side name matching, or a new `item: string \| null` per ingredient echoing the request's word |
| Ingredient role (core vs. seasoning), to show 3-5 and not 12 | yes | helpful | no | yes | yes | New field, or client guess from the `condimentos` items |
| Short display name for tight spaces | no | helpful | helpful | yes | no | New `shortTitle` |
| Ingredient picture | no | no | no | no | yes | Local illustration set keyed by item or category; not from the model |
| Dish number / foil status | no | yes | no | no | no | Derived client-side (index; no missing ingredients) |
| "Why this works today" line (optional, any direction) | | | | | | New field |

Cost: the response already runs about 4,000-5,000 tokens per batch against an
8,000 tokens/minute cap (CLAUDE.md). A rough, unmeasured estimate: an `item`
link adds about 200-350 tokens per batch, a role a similar amount, a short
title about 30, a "why" line 100-150. Prefer deriving on the client. Saved
recipes written before any new field need it optional in `StoredCard`.

---

## What could not be verified

- **Nothing was run.** No prototype, no device test. Difficulty ratings are
  judgement, and performance of foil shaders, many moving views, or sensor tilt
  on the owner's phone is unknown.
- Haptic feel varies by Android device; the Expo page fetched did not state
  Expo Go inclusion in words (the module is in the SDK's bundled list and
  already a dependency here).
- `useAnimatedSensor` docs don't mention Expo Go; it ships inside Reanimated,
  which is included, but it is untested here.
- Screenshots, videos and sounds in the references were not viewed. Lines
  marked *(recall)* are not backed by the linked page.
- No official Balatro or Pokémon TCG Pocket page describing their card effects
  was found; reference 11 is a fan recreation.
- No free, licence-clear ingredient illustration set or fileteado artwork or
  font was researched. Directions D and E depend on that.
