# DrawIt — Plan for phase 13

## Phase 13: first run, keyboard and layout

**Outcome:** a first-time or keyboard-only author can bring in a diagram, find commands, and use the workspace and editor in a narrow desktop window.

**In scope**
- Import in an empty library offers project creation without losing the selected file. Single-file import reports missing companion assets.
- The README and website distinguish the CLI folder argument from the in-app picker, which opens a folder or an individual diagram.
- The command palette searches registered actions and shapes. Keyboard and gesture help uses the live shortcut registry. A local syntax reference is reachable from file parse errors.
- Resetting a shortcut cannot create duplicate bindings. Folder and export dialogs preserve focus when controls repaint. Navigation moves focus to the new screen; landing refreshes preserve focus on the same surviving item.
- Card and context menus support keyboard invocation, navigation, and focus return, with contextual names for their triggers.
- A launcher for macOS, Windows and Linux opens DrawIt without a terminal. First run offers it, and Preferences has a button for it. DrawIt has a Quit action and exits when no tab has contacted the server for a few minutes.
- The Preferences dialog has a sidebar with Editor, Canvas, Files and Shortcuts. Shortcuts shows cards by category, records a key in the footer, refuses a conflict with an alert, and has Reset all and a read-only page of the default bindings.
- Style presets and palettes are kept in Preferences. A file stores copies of the ones it uses and keeps them when Preferences differ, with a notice that offers a one-click update.
- Long folder lists scroll inside the picker. The toolbar and file pill fit a narrow desktop canvas. The panel dividers and toolbar position have keyboard controls.

**Out of scope**
- Touch and tablet layout, opening a diagram by double-clicking its file, new document formats and bundle import.

**Build order**
- Make first-run import completable and correct the opening instructions.
- Build the Preferences dialog, then the shortcut cards, recording, Reset all and the default bindings page.
- Make shared focus behavior, menus, and shortcut reset reliable; then add the palette and help from the action registry.
- Check layout controls with long filenames, many folder entries, and a narrow canvas.
