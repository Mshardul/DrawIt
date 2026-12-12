# DrawIt — Planned shapes

Shapes to add after v1. Built in parallel from this list, the same way category tickets used the shape standard. Spec section 9 puts this work at P3. History lives in git.

Shipped packs (`core`, `arch`, `net`, `c4`, `info`, `seq`, silhouette `uml` and `erd`) are not listed here.

## `uml` (deep)

Already shipped: package, component, node, note, actor, initial, final, fork/join. Library aliases: Class → rectangle, Use case → ellipse, Decision → diamond, State and Activity → rounded rectangle, Merge → diamond.

| Shape | Notes |
| --- | --- |
| Class | Phase 11. Compartment box (name / attributes / operations), with per-field editing |
| Interface | Phase 11. Compartment box |
| Enum | Phase 11. Compartment box |
| Use case | Stays an alias of the ellipse |
| State | Stays an alias of the rounded rectangle |
| Activity action | Stays an alias of the rounded rectangle |
| Activity decision | Stays an alias of the diamond |
| Activity merge | Stays an alias of the diamond |
| Object / instance | Optional. Phase 11 |

Association labels and multiplicity stay text or edge labels, not shapes.

## `erd` (deep)

Already shipped: weak-entity, identifying-relationship. Library aliases today: Entity → rectangle, Relationship → decision, Attribute → ellipse.

| Shape | Notes |
| --- | --- |
| Entity table | Phase 11. Name plus attribute rows, with per-field editing |
| Relationship | Stays an alias of the diamond |
| Attribute | Stays an alias of the ellipse |
| Associative / link entity | Optional |

Crow’s-foot markers are edge ends, in phase 11, not shapes.

## Deferred

Named connection ports stay deferred (open question O1). Attach-anywhere and side anchors cover these packs until a shape forces ports.
