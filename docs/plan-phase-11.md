# DrawIt — Plan for phase 11

Build order and scope for authoring features after phase 8. The spec says what DrawIt does, `decisions.md` records each design choice and `tickets.md` holds the work; this file does not repeat them. Tickets are filed when this phase is discussed in depth.

## Phase 11: authoring

**Outcome:** an author finds text on the canvas, links shapes, groups elements, rotates, uses curved routes and animation, presents from frames, imports `.drawio`, and edits class/ERD fields.

**In scope**
- Find text on the canvas (Cmd/Ctrl+F).
- Links on shapes (URL or another workspace file).
- Persistent groups.
- Rotation of shapes, text and images.
- Curved edge routing.
- Animation.
- Presentation mode (frames as slides).
- `.drawio` import.
- Class/ERD per-field editing, including the entity-table shape (T-163).
- Bring forward and send backward, one step in the stacking order.
- Shift while a drag is underway locks it to one axis, and Shift on a corner handle keeps the shape's proportions. Alt still ignores the grid.

**Out of scope**
- Phase 8 editing UX and shape packs.
- Phase 12 distribute work.
- Post v1 and not-planned items in spec section 9.

**Build order**
- To be set when tickets are filed.
