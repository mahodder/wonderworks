# WonderWorks architecture review

**Keep one offline application. Start with the reading rules and failed saves, then extract one editor operation at a time.** The disposable Matter world, fixed clock, shared graph remapping and campaign tests give the project good boundaries to build on. The main cost of adding features is tracking which modules must change together.

## 1. Reduce the reading required for a small change

At review time, [AGENTS.md](../AGENTS.md) required README, QA and every top-level guide in docs. That was **21,811 words across 11 files** before this revision, including this review. Moving release history to another top-level guide would still load it. A task index alone only speeds up navigation.

The [task index](tasks.md) now routes scoped changes. Compare required words and actual input tokens on a part addition, clipboard fix and saved field change. Track missed checks alongside savings. Keep historical notes outside routine reading.

## 2. Make failed saves predictable

[commitLibrary](../src/storage.ts) now writes candidate gallery and component lists before publishing them. Quota retries use a temporary recovery list. Failed drafts remain editable with an unsaved indicator. See [storage tests](../tests/storage.mjs) and [unit coverage](../tests/architecture.ts).

**Acceptance.** Force a failed clone, rename and delete, then save an unrelated setting and reload. The gallery should match the last successful commit. Verify profile isolation, old volume defaults and recovery copies. Keep local profile normalization separate from portable import validation. Preserve `wonderworks.v1`, WW1, the 5,000-part limit, four million input characters and the four million byte file picker limit. Document defaults and any migration.

## 3. Extract the editor in small steps

[editor.ts](../src/editor.ts) computes graph edits without browser access. [pointer.ts](../src/pointer.ts) owns gestures and explicit placement resets. [main.ts](../src/main.ts) still coordinates transitions, history, playback, dialogs and controls. Future extractions should follow a feature boundary, such as the gallery dialog, when it changes next.

**Acceptance.** Copy a group with internal and external links, paste at a nonzero offset, delete an earlier part, undo and redo. Check reusable components and paused copies too. Reset must restore the original design and history. Verify puzzle stock, keyboard input and fixed touch scale at 320 pixels. Editor operations should be testable without a browser.

## 4. Make part registration independent of order

[registry.ts](../src/registry.ts) now checks explicit sendsPower, takesPower and labArtwork memberships against catalog keys. The original definitions, display order and memberships were compared during extraction. The [part checklist](interactions.md#adding-a-part) covers new additions.

**Acceptance.** Compare all 159 existing keys, defaults, tray order, artwork membership and wire directions before switching consumers. Include the plunger, which sends and receives. Test legacy missing fields separately from new defaults. An unmarked laser is red and an unmarked trampoline retains its boost. New ones start white and passive respectively. Keep campaign and example indices append-only.

## 5. Protect simulation order and measure scale

Keep [Run.step](../src/physics.ts) as the readable sequence of operations. Sample prior contacts and inputs, evaluate circuits and power, prepare routes, apply actions and forces, integrate, collect and transfer, then synchronize parts and animation. Body creation and cleanup live in world.ts. Preserve one logic tick per 120 Hz step across adaptive substeps. Check replay, seeking, removed constraints and unchanged editable state against existing fixtures.

The [150-ball benchmark](../tests/performance.mjs) measures animation callbacks. It cannot establish a playable maximum for linked or optical scenes. Use [dense.mjs](../tests/dense.mjs) to compare a sensor-heavy board, flexible chains and a laser board during dragging. Measure tick duration, frame time and edit latency at the median and 95th percentile on the same device. Investigate full-board serialization in History and previewLight if profiling shows stalls. The import limit is a file compatibility rule.

## Release checks and scope

Run `npm test` and `npm run build`. Check standalone launch, small screens and offline reload. Rendering changes also require Safari and the large-scene benchmark. Preserve all ten environments in both distributions. The combined npm run check command type-checks tests and source, runs the suite and builds both distributions. Keep source archive inputs in package.mjs aligned with new tooling. See QA.md for verification and remaining device limitations.
