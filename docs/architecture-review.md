# Architecture review follow-up

The [original review](history/architecture-review.md) preserves the measurements and reasoning before implementation. Use the [task index](tasks.md) for current entry points.

| Area | Implemented change | Verification |
|---|---|---|
| Profiles | Commit names and activation separately. Keep the current player on failure and allow selection of an already-created player. | profiles.ts and storage.mjs |
| AI navigation | Read-only TypeScript lookup for symbols, actions and part keys. Dated QA and review notes are linked from current guides. | Compare lookup results with the source and run the navigation checks. |
| Gallery | Typed list edits in gallery.ts, rendering and filters in gallery-view.ts. | architecture.ts, storage.mjs and workshop.mjs |
| Content | Campaign hints live with puzzles. Example machines have their own module. Part tips and pairings use PartKey. | game.ts, guides.ts and lab.ts |
| Editor | graph.ts owns graph edits independently of Matter. Pointer snapshots start on the first editing movement. Board sizing and fitting share fitsBoard. | advanced.ts, frame.ts, gestures.mjs and dense.mjs |

Track actual model input tokens separately from documentation words and lookup output bytes. Compare equivalent clipboard, laser and profile tasks in fresh sessions with the same model. Include retries and missed checks. Physical device measurements and end-to-end token savings remain open.
