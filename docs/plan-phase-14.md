# DrawIt — Plan for phase 14

## Phase 14: structured authoring

**Outcome:** an author can maintain larger architecture, UML, and ERD diagrams with persistent groups, tables, precise transforms, and editable compartments.

**In scope**
- Persistent groups.
- Table shapes with text cells, merged cells and per-cell fill colours. A connector can attach to any cell.
- Rotation of shapes, text and images, and curved edge routing.
- Deep UML and ERD shapes from `planned-shapes.md`, with per-field editing for class compartments and entity tables (T-163).

**Out of scope**
- Named connection ports, new import formats, portable bundles, and presentation.

**Build order**
- Specify persistent groups and tables, including their file representation, before adding the editing commands.
- Specify rotation and curved routing together where transforms affect connector attachment.
- Build the UML and ERD packs in parallel once the shared compartment behavior is specified. Check the 500-element performance budget in Chromium and WebKit.
