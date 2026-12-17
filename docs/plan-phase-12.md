# DrawIt — Plan for phase 12

## Phase 12: canvas editing and navigation

**Outcome:** an author can find, select and position the intended element without changing other elements, losing redo, or resetting the view.

**In scope**
- Abandoning a blank text box preserves redo. Alt-click cannot add a bend to a connector hidden under the foreground hit. A free connector can be dragged or nudged as a unit.
- Plain-clicking an Outline row selects only that row. Cmd/Ctrl-click toggles membership on the canvas and in the Outline; Shift-click does not toggle it. Shift locks a drag in progress to one axis and keeps proportions when held on a corner handle. Alt/Option bypasses grid and guide snapping during move and resize.
- Position fields behave consistently for selections that contain locked elements. Bring forward and send backward change stacking order by one step. The context menu can pick among overlapping elements without restacking them.
- Find on canvas uses Cmd/Ctrl+F. Outline Reveal pans to the item without changing zoom, including when double-clicking to edit offscreen text. The minimap overlays the canvas without moving the panels; clicking or dragging it pans the view.
- A dragged shape snaps to the edges and centres of other shapes and to equal spacing. While dragging or resizing, and while a key is held with a selection, distances to nearby shapes and equal-spacing hints show as a temporary readout that is not saved.
- Measure marquee selection in the browser with a large diagram and address repeated work where the measurements justify it.

**Out of scope**
- Persistent groups, rotation, new connector routes, and the general keyboard and layout pass.

**Build order**
- Establish correct hit testing, selection, text history and transforms before overlap picking and navigation features.
- Share pan-to-element behavior between Find and Outline Reveal, then add the minimap.
- Establish the marquee baseline before optimizing. Check the 500-element performance budget in Chromium and WebKit.
