# WonderWorks architecture review

## Second review after the editor and storage changes

**First fix failed profile changes. Then make individual functions and part records easier to find.** The editor, pointer and world extractions give future work better starting points. The remaining cost comes from following one feature through several files and distinguishing current rules from release history.

### 1. Finish profile recovery

[storage.ts](../../src/storage.ts) pushes a new name into the live profiles array before saving the names list. If that write fails, the in-memory list retains a player who disappears on reload. If the subsequent player-index write fails, the name can persist without a successful switch. In [main.ts](../../src/main.ts), the player action still resets the design and calls unlock() after reporting failure. These are findings from source inspection. The [browser storage test](../../tests/storage.mjs) exercises gallery failures and draft recovery only.

Use the injectable store for profile reads and writes. Stage the name list, validate the target index and return early from the caller on failure. Keep the original profile active until the switch succeeds. Because the two keys can fail independently, define recovery explicitly. If creation succeeds but activation fails, show the saved player once and allow a retry by selecting it. Avoid duplicate players on retry. Preserve the default key and existing numbered profiles.

**Verify** by failing each write separately, switching to an existing player with writes blocked, retrying and reloading. Check names, active player, draft, stars and settings. Also test malformed profile metadata without overwriting recoverable data.

### 2. Reduce source reading per task

The fixed starting material is 468 words in [AGENTS.md](../../AGENTS.md) and the [task index](../tasks.md). The full review path still covers 21,961 words across README, QA and the top-level guides before this update. The scoped rule already helps. The next savings are in source discovery.

| Investigation | All named source files | Selected definitions | First read |
|---|---:|---:|---|
| Clipboard and undo | 84,367 bytes | 3,261 bytes | editor.ts plus subset, commitEdit and History |
| Laser defaults and guide text | 65,002 bytes | 1,205 bytes | registry.ts laser and part(), guidance.ts laser entry, examples.ts laser entry |
| Player switching | 73,264 bytes | 1,197 bytes | storage.ts read and player, main.ts addplayer and player cases |

These are UTF-8 byte counts from the current source. The smaller figures use TypeScript syntax nodes and include the whole editor module in the first row. They measure an initial lookup. Imports, callers, relevant guides and tests still need inspection. No end-to-end token saving has been measured.

**First experiment, low effort.** Add symbol names and focused tests for profiles, gallery, puzzles, audio and optics to the task index. Split “change a saved field” into local preference, portable part and puzzle rule routes. Link to the relevant heading or matching part row. Keep the index short by moving detailed commands to contributing.md. For example, a gallery rename needs gallery(), the rename case, commitLibrary() and tests/storage.mjs. It rarely needs the portable decoder.

**Second experiment, if repeated searches remain expensive.** Use the existing TypeScript dependency for a local, read-only lookup command. Given a symbol, action or part key, print matching file names, enclosing definitions, line ranges and relevant test names. Default to an outline and expand requested matches only. Report ambiguity and missing keys. Exclude generated output and avoid a second hand-maintained part catalog. Include the tool in package.mjs if adopted.

Compare the three tasks above in fresh sessions using the same instructions and model. Track actual input tokens, files opened, retries and missed checks. Retain the simpler index if the command adds little. For cross-system work, move dated verification narratives into a linked history subdirectory after extracting current limitations and release checks. Keep the existing full-review rule.

### 3. Give gallery actions one owner

[main.ts](../../src/main.ts) still has 2,108 lines. Its 899-line act() contains 99 case labels. Gallery behavior spans list(), manage and mutation cases, the shelfFilter change handler and gallery(). The dispatcher interprets every argument as both text and a number. A gallery change requires following all these paths.

Start with a pure gallery operation that receives a save list and a typed action and returns a candidate list. Validate the index once, pass an ID into duplication and handle an invalid selection without writing. Keep commitLibrary() as the write boundary. Move gallery markup and filtering into a separate view once operations have tests. Keep dialog transitions and opening a design in the application controller. Preserve escaping of titles and folder names.

**Done when** rename, duplicate, favorite, move and delete can be tested without DOM setup. Run the existing storage and workshop browser checks, including a filtered list and a failed write. Use this pattern for other action groups only after it proves useful.

### 4. Make additions local to their feature

| Priority | Evidence | Smallest useful change and acceptance check |
|---|---|---|
| High | [levels.ts](../../src/levels.ts) mixes puzzles and example machines. hintFor() in main.ts uses a separate list and a hard-coded offset of 50. [lab-levels.ts](../../src/lab-levels.ts) already receives hints when defining levels. | Put each hint beside its puzzle, assemble the ordered campaign once and keep example machines separate from part pairing text in examples.ts. Compare all 70 titles, hints, chapter boundaries and 24 example positions. Retain solution and star indices. |
| High | [registry.ts](../../src/registry.ts) exports PartKey, but tips, pairings and partner references still use string keys. [inspector.ts](../../src/inspector.ts) and [share.ts](../../src/share.ts) repeat optical ranges. | Check guide tables with Record<PartKey, …> and type the partner key. Share bounds for intensity, beamWidth, polar and split. Keep creation defaults distinct from missing legacy values. Verify boundary values, old files and all guide partners. |
| Medium | [connections.ts](../../src/connections.ts) combines graph operations with Matter constraints. editor.ts imports it directly and placement.ts reaches it through precision.ts. | Move subset, possible and transforms to a small graph module. Update both import paths. Keep a single remapping implementation. Verify the editor import tree no longer loads Matter and rerun endpoint, component and paused-copy tests. |
| Medium | [pointer.ts](../../src/pointer.ts) serializes the board before distinguishing a run tap, pan, tray action or edit. Board resize and fit also repeat bounds checks in main.ts. | Capture one snapshot immediately before the first mutating movement. Skip snapshots for taps and pans. Share the board-fit predicate. Verify cancel, blur, second touch, one-step undo and edge rejection. Measure pointer-down time separately from the existing drag benchmark. |

### Delivery and scope

Make profile recovery and task routing independent changes. Then extract gallery actions. Schedule puzzle, part and graph changes with work in those areas. Keep the existing Node, browser, offline and rendering checks. This second pass is a static review. The measurements describe this checkout. The verification below belongs to the earlier implementation.

## Earlier implementation and compatibility checks

### 1. Reduce the reading required for a small change

At review time, [AGENTS.md](../../AGENTS.md) required README, QA and every top-level guide in docs. That was **21,811 words across 11 files** before this revision, including this review. Moving release history to another top-level guide would still load it. A task index alone only speeds up navigation.

The [task index](../tasks.md) now routes scoped changes. Compare required words and actual input tokens on a part addition, clipboard fix and saved field change. Track missed checks alongside savings. Keep historical notes outside routine reading.

### 2. Make failed saves predictable

[commitLibrary](../../src/storage.ts) now writes candidate gallery and component lists before publishing them. Quota retries use a temporary recovery list. Failed drafts remain editable with an unsaved indicator. See [storage tests](../../tests/storage.mjs) and [unit coverage](../../tests/architecture.ts).

**Acceptance.** Force a failed clone, rename and delete, then save an unrelated setting and reload. The gallery should match the last successful commit. Verify profile isolation, old volume defaults and recovery copies. Keep local profile normalization separate from portable import validation. Preserve `wonderworks.v1`, WW1, the 5,000-part limit, four million input characters and the four million byte file picker limit. Document defaults and any migration.

### 3. Extract the editor in small steps

[editor.ts](../../src/editor.ts) computes graph edits without browser access. [pointer.ts](../../src/pointer.ts) owns gestures and explicit placement resets. [main.ts](../../src/main.ts) still coordinates transitions, history, playback, dialogs and controls. Future extractions should follow a feature boundary, such as the gallery dialog, when it changes next.

**Acceptance.** Copy a group with internal and external links, paste at a nonzero offset, delete an earlier part, undo and redo. Check reusable components and paused copies too. Reset must restore the original design and history. Verify puzzle stock, keyboard input and fixed touch scale at 320 pixels. Editor operations should be testable without a browser.

### 4. Make part registration independent of order

[registry.ts](../../src/registry.ts) now checks explicit sendsPower, takesPower and labArtwork memberships against catalog keys. The original definitions, display order and memberships were compared during extraction. The [part checklist](../interactions.md#adding-a-part) covers new additions.

**Acceptance.** Compare all 159 existing keys, defaults, tray order, artwork membership and wire directions before switching consumers. Include the plunger, which sends and receives. Test legacy missing fields separately from new defaults. An unmarked laser is red and an unmarked trampoline retains its boost. New ones start white and passive respectively. Keep campaign and example indices append-only.

### 5. Protect simulation order and measure scale

Keep [Run.step](../../src/physics.ts) as the readable sequence of operations. Sample prior contacts and inputs, evaluate circuits and power, prepare routes, apply actions and forces, integrate, collect and transfer, then synchronize parts and animation. Body creation and cleanup live in world.ts. Preserve one logic tick per 120 Hz step across adaptive substeps. Check replay, seeking, removed constraints and unchanged editable state against existing fixtures.

The [150-ball benchmark](../../tests/performance.mjs) measures animation callbacks. It cannot establish a playable maximum for linked or optical scenes. Use [dense.mjs](../../tests/dense.mjs) to compare a sensor-heavy board, flexible chains and a laser board during dragging. Measure tick duration, frame time and edit latency at the median and 95th percentile on the same device. Investigate full-board serialization in History and previewLight if profiling shows stalls. The import limit is a file compatibility rule.

### Release checks and scope

Run `npm test` and `npm run build`. Check standalone launch, small screens and offline reload. Rendering changes also require Safari and the large-scene benchmark. Preserve all ten environments in both distributions. The combined npm run check command type-checks tests and source, runs the suite and builds both distributions. Keep source archive inputs in package.mjs aligned with new tooling. See QA.md for verification and remaining device limitations.
