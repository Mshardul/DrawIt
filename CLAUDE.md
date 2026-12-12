# DrawIt

Read these before changing anything:

- `docs/File Format Spec v1.md`: what DrawIt does and the file format. Section 9 is after-v1 priority.
- `docs/decisions.md`: why, and what was rejected. Check it before proposing a different design.
- `docs/ui-mockups.html`: how every screen and state looks. Open it in a browser; UI work matches it.
- `docs/tickets.md`: the work. Follow its Format section exactly when editing the table.
- `docs/planned-shapes.md`: shape packs to add after v1; build in parallel from this list.
- `docs/planned-templates.md`: template catalog to fill and build in parallel.

## How a phase is worked

A phase is discussed in depth before it is built. The tickets waiting at the start of a phase are carry-forward from earlier phases, not a settled build list.

Bugs and enhancements that come up in that discussion are either specified in depth for this phase (decision, spec, mockup, ticket) or added in short form to a later phase. They are not built from the conversation.

Implementation starts when the phase discussion is closed.

## Rules

- Code never mentions tickets, decisions, spec sections or project status: not in comments, test titles, test names, log labels or identifiers. Those references live in `docs/` only. No multi-line comments. A comment is one line, and only where the why is not obvious from the code. Do not restate what the code does.
- Do not copy a convention from surrounding code because it is there. Decide what is right for this codebase and apply that, and if existing code has the wrong convention, fix it where you touch it.
- Test-first: write the failing test, then the code.
- Docs describe the current state only. Edit rows and paragraphs in place; never write changelog wording ("replaces", "no longer", "now", "was", "removed"). Git holds the history.
- No UI framework without asking. The renderer is our own SVG.
- Do not bundle vendor icon sets.
