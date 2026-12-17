# DrawIt — Plan for phase 15

## Phase 15: organise and annotate

**Outcome:** an author can organise a busy diagram into layers, annotate shapes, link diagrams together, and check a diagram before sharing it.

**In scope**
- Layers are tags: a shape belongs to at most one layer, and stacking stays in file order. A layer can be hidden or locked, and commands bring a layer to the front or send it to the back. Export draws the visible layers.
- Shape notes are plain text of any length, shown in a scrollable tooltip on hover.
- Shape links point to a URL or another workspace file by relative path. The workspace updates links when a file is renamed or moved, and a link to a workspace file opens in a new browser tab.
- A Check diagram command lists loose connectors, missing link targets, duplicate IDs, overlapping shapes, text overflow and duplicate labels, and jumps to the shape.

**Out of scope**
- Live issue marks, style hints, rich-text notes, and layer toggles in exported output.

**Build order**
- Specify the file representation of layers, notes and links before the editing commands.
- Build layers first, since export and the check depend on them. Then notes, links, and the check.
- Check the 500-element performance budget in Chromium and WebKit.
