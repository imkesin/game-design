# Marks

Drop an SVG in here and it replaces that mark on every card, with no code change.

## Naming

The filename picks the mark it replaces:

```
skull.svg   anchor.svg
```

A file here replaces the built-in Lucide mark (Skull, Anchor); with no file, the built-in stays. A
name that is none of the above is ignored, with a console warning.

Other marks have no built-in and are drawn off the cards (map, mats, aids):

```
trade-exchange.svg   centre of each market island
sugar.svg            Sugar (good; sugar cane)
rum-barrel.svg       Rum (good)
spices.svg           Spices (good)
crew.svg             a crew member (meeple; copied from revival/marks/meeple.svg)
repair.svg           repair a damage token (Docks)
sails.svg            a sails level (Docks refit, mat track)
weapons.svg          a weapon (Gull Rock; combat strength in the hull)
```

Building tiles (`/brine/print/tiles`) print the thing's name until its file lands, so these are
optional:

```
sugar.svg   tobacco.svg   spices.svg   pearls.svg   village.svg   harbor.svg
```

## What kind of SVG works

- **Square `viewBox`.** Every corner mark sits in a 16mm paper circle; the file's square is drawn
  inscribed in it (about 11.3mm a side, corners on the rim), so art may run right to its edges and
  corners.
- **Black art, or `currentColor`.** Black fills and strokes (`#000`, `#000000`, `black`) are turned
  into `currentColor`, so the mark takes the card's ink. Other colours are left alone.
- **No background layer.** A full-canvas black background path in the common `M0 0h512v512H0z` form
  is stripped; anything else will paint over the mark.

Art inset inside its `viewBox` reads smaller than art that fills it. If a mark comes out too small
beside the others, say so; that is a per-mark scale.
