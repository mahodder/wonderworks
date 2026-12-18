# Task index

Paths below are relative to src and tests. These checks help during development. Run npm run check for type checks, Node tests and packaging. Run node tests/browser.mjs for standalone, touch and offline checks. See AGENTS.md for rendering checks.

| Task | Start with | Read | Focused checks |
|---|---|---|---|
| Add a part | registry.ts, guidance.ts, examples.ts, art.ts and the behavior owner | [Adding a part](interactions.md#adding-a-part), [Object library](object-library.md) | guides.ts, interactions.ts, guides.mjs |
| Change copy, delete or undo | editor.ts, pointer.ts → end, main.ts → commitEdit, connections.ts → subset, builder.ts → History | [Architecture](architecture.md#advanced-systems), [Design](design-ux.md) | architecture.ts, advanced.ts, browser.mjs, studio.mjs |
| Change a saved field | registry.ts, storage.ts → read and commitLibrary, share.ts → decode, inspector.ts | [Architecture](architecture.md) sections for the affected field | architecture.ts, advanced.ts, storage.mjs and the feature suite |
| Change tick order or replay | physics.ts → Run.step, logic.ts, replay.ts, timeline.ts → reconstruct | [Physics](physics.md), [Interaction rules](interactions.md#rules-shared-across-families) | advanced.ts, phase4.ts, game.ts, lab.ts |
| Change board layout | board.ts → boardLayout, render.ts → draw and point, main.ts → editorFrame | [Design](design-ux.md) | frame.ts, frame.mjs, browser.mjs |
| Change packaging | package.mjs, vite.config.js, main.ts worker registration | [Distribution](../README.md#distribution), [Contributing](contributing.md) | browser.mjs and both archive checks |

## Source map

- main.ts composes the application. editor.ts handles graph edits, pointer.ts handles gestures, builder.ts owns undo. Keep graph indices consistent with subset().
- registry.ts defines parts. levels.ts assembles campaign and example content. Preserve append order.
- physics.ts owns the disposable Run and tick order. world.ts builds bodies and cleans up removals. Never write simulation state into the design.
- render.ts, art.ts and audio.ts present the run. board.ts owns coordinate transforms.
- storage.ts manages profiles and drafts. share.ts validates portable designs independently. Document missing-field defaults.
- For audio see docs/architecture.md under Sound and illustration and tests/sound.ts and showcase.mjs. For optics see docs/physics.md under Science and Optical paths and tests/science.ts, prism.ts and lab.ts.
