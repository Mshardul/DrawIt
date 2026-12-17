# DrawIt — Plan for phase 16

## Phase 16: portable and shareable output

**Outcome:** an author can start from a template, move a complete diagram between workspaces, bring in a `.drawio` diagram with visible feedback about substitutions, share a diagram as an interactive page, or export diagrams from a script.

**In scope**
- A shared portability fixture with pack shapes, labelled connectors, and an image checks the template, bundle, and `.drawio` paths against a known native diagram.
- ZIP bundle export and import for `.drawit.kdl`, `assets/`, and a pack and plugin version manifest.
- `.drawio` import, with feedback for substitutions and unsupported content.
- The open canvas refreshes images changed on disk, including their dimensions, and retries lookups when a previously missing image appears.
- Starter templates from `planned-templates.md` and generic icon packs. Vendor icon packs require licence review; vendor icon sets stay unbundled.
- An embeddable viewer exports as one HTML file with pan and zoom, hover notes and links. Diagrams it links to export beside it as viewers. It has no layer toggles.
- A command-line export writes PNG or SVG for the whole diagram, a named frame, chosen layers, or every diagram in a folder. It starts the local server and a headless browser and uses the app's export code.

**Out of scope**
- Printing, presentation, additional third-party formats, and importing arbitrary shape packs from the UI.

**Build order**
- Define the native portability fixture and its expected diagrams and warnings.
- Refresh image loading and validate the bundle round trip. Use the same fixture for `.drawio` compatibility and template checks.
- Build template and generic icon catalogs in parallel once their formats are specified.
- Build the viewer and the command-line export on the finished export path, after bundles.
