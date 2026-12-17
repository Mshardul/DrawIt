# DrawIt — Plan for phase 11

## Phase 11: file and output integrity

**Outcome:** saving, copying, moving and exporting act on the file, revision, or scope the author chose. Work stays recoverable when a file, asset, or browser session changes.

**In scope**
- One confined filesystem layer on `os.Root` serves every server handler, under one lock per workspace. Writes keep permissions, follow symlinks only inside the opened folder, and sync the file and its folder. Renames use the OS no-replace primitive. Trash re-checks the item. A folder is checked once on open for the capabilities it needs.
- Saves are conditional. Reads and writes carry an ETag, a replacing write sends If-Match, and a mismatch gives 412. Manual save, autosave, Save on leave and Overwrite use one save queue per open file. An invalid outside edit keeps the last valid canvas, shows the parse error and blocks saving until the author picks Overwrite, Reload or Save canvas as a copy.
- Rename, Trash and New Diagram send the full path, the workspace kind and the opened folder's absolute path. New Diagram creates exclusively in opened folders as well as projects. A project is a folder directly inside the library.
- Download builds from the dialog's current scope and options. One input controller owns every editor keyboard and clipboard listener and skips events behind dialogs. Tool letters and nudge are rebindable actions. Escape cancels the innermost interaction first.
- Every app message is one alert pinned to the bottom right, with buttons on their own row when the author must answer.
- A tab that loses the session keeps its edits and a recovery snapshot, and the next open offers recovery. The server honours an expired session id when no other tab has claimed. An alert offers a copy of the canonical text when the server cannot be reached.
- Move is one server call that copies the used images and renames the diagram file last. Import is all or nothing. A store-asset operation picks the image name on the server. Listings read one level, and the landing page follows a folder through the one-level revision. Recent entries are absolute paths. Preferences writes hold an exclusive lock.
- KDL saves keep every unknown property, child, whole-line comment and invalid value through one residual record on each node, verified by a property test. A file with a newer version opens read-only. Output the app cannot draw is a dashed placeholder, with an alert on open and a list in the Export dialog.
- Pasting an image without bytes keeps `src` in the same file and rewrites it to an unused name in another file.
- Server-behaviour tests run against the real server, a CI job runs browser tests against the built binary, and the Go tests run on Linux, macOS and Windows.

**Out of scope**
- Multiple simultaneous editors, new diagram formats, and the portable bundle.
- First-run import and general keyboard or layout work.
- The launcher and quit behaviour, which belong to [phase 13](plan-phase-13.md).

**Build order**
- First batch: T-182 to T-192, T-195, T-210 and T-212. The filesystem layer and its rename on each OS, durability and trash work; conditional writes, the save queue and the invalid outside edit; exact targets; export scope; the input controller and rebindable keys; Go tests on three operating systems.
- Second batch: T-193, T-194 and T-196 to T-209. Real-server tests, session and recovery, the store-asset operation, Move, import, listings and recents, the preferences lock, KDL preservation and the version policy, unsupported output, pasted images, and the synced-folder note.
- Each ticket carries regression cases for wrong-target folders, concurrent or failed writes, and stale previews.
