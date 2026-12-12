# DrawIt — Plan for phase 8

Build order and scope for canvas/editing UX and the next shape packs. The spec says what DrawIt does, `decisions.md` records each design choice and `tickets.md` holds the work; this file does not repeat them. Planned shapes are in `docs/planned-shapes.md`.

## Phase 8: editing UX and shape packs

**Outcome:** an author arranges and styles faster on the canvas (outline, guides, copy style, context menu, pan without browser back), and can build sequence diagrams from the seq pack.

**In scope**
- Trackpad: a two-finger swipe does not navigate back or pull to refresh. `overscroll-behavior: none` on the whole app, both axes (E136).
- Outline list: left sidebar tab, elements in z-order. A click selects, a double-click edits the text, and a right-click opens the context menu (E132).
- Context menu: app menu on right-click / two-finger click for the selection, on the canvas and on an outline row; Ctrl-click stays add-to-selection; no browser menu. The menu is the selection's actions (E131).
- Alignment guides snap while dragging. Equal spacing is a hint. Grid snap wins when it is on (E135).
- Copy style / paste style, including an edge's dash and arrowheads (E129).
- Edge heads: `open` beside `arrow`, `dot`, and `none`.
- Shape packs: `seq` (see `docs/planned-shapes.md`). The UML fork/join bar. Compartment shapes for UML and ERD are phase 11.
- A drag still moves the selection when Shift, Cmd or Ctrl is held (E126).
- Duplicate and paste keep the on-screen stacking order (E127).
- The element under the pointer is marked, editor-only (E133).
- Zoom buttons and Cmd/Ctrl plus and minus zoom at the pointer when it is over the canvas (E134).
- A library alias marks pressed only the tile that was clicked (E128).
- Distribute leaves locked elements in place and spaces the others in the gaps (E130).

**Out of scope**
- Phase 11 (authoring): find on canvas; links on shapes; persistent groups; rotation; curved routing; animation; presentation mode; `.drawio` import; class/ERD per-field editing.
- Phase 12 (distribute): landing-page screenshots (T-144); bundle zip; printing; templates; icon packs; vendor icon packs.
- Post v1 and not-planned items in spec section 9.

**Build order**
- Pan without browser back (T-156) has no dependency and can start at once.
- Outline list (T-157), context menu (T-158), guides (T-159) and copy/paste style (T-160) can run in parallel where they do not share UI surface.
- Pack tickets (T-161, T-162, T-163) follow `docs/planned-shapes.md`, in parallel like phase 4.
- Performance check (T-164) after guides and at least the sequence pack.
