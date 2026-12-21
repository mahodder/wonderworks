# Task index

For project priorities and the next experiment, start with the [roadmap](roadmap.md). See [features](features.md) for what already works.

Start with `npm run -s find -- symbol subset`, `action rename` or `part laser` using the same command prefix. Add `--show` for definitions or `--file=src/graph.ts` to narrow results. [Commands and limits](contributing.md#source-lookup).

Files below are relative to src and tests. Follow the relevant guide section. Run npm run check and node tests/browser.mjs, plus the required rendering checks in AGENTS.md.

| Task | Entry points | Guide | Focused tests |
|---|---|---|---|
| Factory sorting and batches | factory.ts, factory-art.ts, factory-lab.ts, logic.ts | [Factory Works](physics.md#factory-works) | factory.ts, factory.mjs |
| Pneumatic machines and controls | air.ts, air-art.ts, air-lab.ts, water-links.ts | [Air Works](physics.md#air-works) | air.ts, air.mjs |
| Hydraulic pistons, lifts, gauges and water motors | hydraulics.ts, hydraulic-art.ts, hydraulic-lab.ts, plumbing.ts, drives.ts | [Hydraulics](physics.md#hydraulics) | hydraulics.ts, hydraulics.mjs, drives.mjs |
| Water contacts, level sensors and automatic pumps | water-controls.ts, electric.ts, physics.ts, water-lab.ts | [Water and wires](physics.md#water-and-wires) | water-controls.ts, water-controls.mjs, electric.ts |
| Water tubes, levels, overflow and tipping | water-links.ts, plumbing.ts, reservoirs.ts, water.ts, reservoir-art.ts, water-storage.ts | [Water Works](physics.md#water-works) | plumbing.ts, reservoirs.ts, plumbing.mjs, reservoirs.mjs |
| Interactions across parts | interactions.ts, actions.ts, effects.ts, plumbing.ts, air.ts, living.ts, interaction-examples.ts | [Rules](physics.md#shared-interactions), [trials](interactions.md) | interaction-improvements.ts, interaction-improvements.mjs, game.ts, pairs.mjs |
| Part | registry.ts, guidance.ts, examples.ts, art.ts and behavior owner | [Checklist](interactions.md#adding-a-part), matching [library row](object-library.md) | guides.ts, interactions.ts, guides.mjs |
| Smart Connect, inspector and Trace | graph.ts, assembly.ts, connect-ui.ts, link-path.ts, trace.ts, pointer.ts, drafting.ts, main.ts | [Connection editing](architecture.md#connection-editing) | smart-connect.ts, connections.mjs, construction.mjs |
| Part guides | part-guide.ts, guide-scenes.ts, guide-demo.ts, guide-board.ts, guide.css, part-selection.ts | [Using guides](object-library.md#how-to-use-the-guides) | guides.ts, guides.mjs, board-controls.mjs |
| Find and Quick tray | part-search.ts, catalogue.ts, quick-tray.ts, supplies.ts, main.ts, workshop.css, quick-tray.css | [Part selection](architecture.md#part-selection) | part-search.ts, quick-tray.mjs, interface.mjs, guides.mjs, board-controls.mjs |
| Construction tools | arrangement.ts, layout-preview.ts, layout.css, layout-view.ts, precision.ts, builder.ts, sockets.ts, graph.ts pairOptions, assembly.ts, main.ts | [Precision workshop](architecture.md#precision-workshop) | arrangement.ts, arrangement.mjs, construction.ts, construction.mjs, workshop.mjs, studio.mjs |
| Board manipulation | adjust.ts, adjust-strip.ts, adjust.css, edit-geometry.ts, edit-overlay.ts, pointer.ts, builder.ts, graph.ts, render.ts, sockets.ts | [Precision workshop](architecture.md#precision-workshop) | adjust.ts, adjust.mjs, manipulation.ts, manipulation.mjs, gestures.mjs, board-controls.mjs |
| Clipboard or gestures | editor.ts, graph.ts subset, pointer.ts end, main.ts commitEdit, builder.ts History | [Editing](architecture.md#content-and-editing) | architecture.ts, advanced.ts, gestures.mjs, studio.mjs |
| Profiles | storage.ts profileIndex, player | [Profiles](architecture.md#profiles-and-gallery) | profiles.ts, storage.mjs |
| Sharing and remixing | inventions.ts, invention-view.ts, share.ts, gallery-view.ts, main.ts | [Sharing](architecture.md#sharing-and-remixing) | inventions.ts, inventions.mjs, advanced.ts, storage.mjs, workshop.mjs |
| Gallery | gallery.ts editGallery, gallery-view.ts, main.ts gallery, storage.ts commitLibrary | [Gallery](architecture.md#profiles-and-gallery) | architecture.ts, storage.mjs, workshop.mjs |
| Local preference | storage.ts defaults and read, main.ts config | [Storage](architecture.md#source-map) | browser.mjs, storage.mjs |
| Split Properties editor | properties.ts, property-draft.ts, property-groups.ts, property-links.ts, property-preview.ts, properties.css | [Properties](architecture.md#properties) | properties.ts, properties.mjs, properties-ux.mjs, drives.mjs |
| Portable part field | registry.ts part, inspector.ts controls, share.ts decode | [Import](architecture.md#advanced-systems) | advanced.ts, architecture.ts |
| Custom rule | custom.ts rules and custom, main.ts savePuzzle | [Puzzles](architecture.md#living-machines) | phase4.ts, workshop.mjs |
| Campaign or example | levels.ts, campaign.ts, lab-levels.ts, machines-examples.ts, example-view.ts | [Content](architecture.md#content-and-editing) | game.ts, lab.ts, lab.mjs, play.mjs, experiments.ts, discovery.mjs |
| Discovery Book | discoveries.ts, discovery-view.ts, logic.ts, optics.ts, storage.ts, main.ts | [Discovery Book](architecture.md#discovery-book) | discoveries.ts, book.mjs, storage.mjs |
| Live hints | machine-hints.ts, hint-view.ts, main.ts, render.ts, finish.ts | [Design](design-ux.md#who-plays), [Content](architecture.md#content-and-editing) | machine-hints.ts, play.mjs, winch.mjs |
| Chain reactions | actions.ts, materials.ts, interactions.ts, physics.ts | [Chain reactions](physics.md#chain-reactions) | cascades.ts, discovery.mjs, pairs.mjs |
| Robotics and automation | program.ts, program-view.ts, logic.ts, interactions.ts, machines-examples.ts, share.ts | [Program board](architecture.md#program-board) | robotics.ts, robotics.mjs, play.mjs |
| Simulation | physics.ts Run.step, world.ts, logic.ts Circuit.tick, timeline.ts reconstruct | [Physics](physics.md) | advanced.ts, phase4.ts, game.ts |
| Optics | optics.ts, light.ts, beam-preview.ts previewLight | [Optics](physics.md#optical-paths) | science.ts, prism.ts, lab.ts |
| Wind turbine | wind.ts, wind-art.ts, electric.ts, machine-art.ts | [Wind turbine](physics.md#wind-turbine) | wind.ts, wind.mjs |
| Electrical power | logic.ts, electric.ts, registry.ts, graph.ts, actions.ts, connections.ts, machine-hints.ts | [Power](physics.md#electrical-model), [Saves](architecture.md#switched-power) | electric.ts, electric.mjs, lab.ts, construction.mjs |

| Cinematic replay | cinema.ts, theatre.ts, render.ts draw, clips.ts | [Cinematic replay](architecture.md#cinematic-replay) | cinema.ts, cinema.mjs |
| Sound | audio.ts sound, accents.ts, motion-audio.ts, score.ts, timbres.ts | [Audio](architecture.md#sound-and-illustration) | sound.ts, showcase.mjs |
| Board controls | board-controls.ts, board-controls.css, main.ts, render.ts | [Controls](design-ux.md#board-controls) | board-controls.mjs, frame.mjs, browser.mjs, cinema.mjs |
| Layout | board.ts boardLayout, render.ts draw and point, builder.ts fitsBoard | [Design](design-ux.md) | frame.ts, frame.mjs |
| Packaging | package.mjs, vite.config.js, main.ts worker | [Distribution](../README.md#distribution) | browser.mjs, worlds.mjs, both ZIPs |
