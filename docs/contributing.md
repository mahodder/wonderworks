# Contributing

Test on tablets, Chromebooks and PCs. Use the shared sizes in `tests/viewports.mjs` for browser checks. Tap and drag on 768 × 1024 and 820 × 1180 tablets and rotate them to landscape. Check the offline keyboard path at 1366 × 768 for Chromebooks and mouse editing at 1280 × 800 on PCs. Record physical device tests separately from browser emulation.

Run `node tests/worlds.mjs` after building to check the menu crop sizes, reduced motion and ten distinct 3840 × 2160 backgrounds in both the standalone and web builds. tests/worlds.ts checks cover placement and marble travel.

Run `node tests/robotics.mjs` after building for live editing, cancel, history, import, step limits, tablet layouts and wiring hints. An optional argument prefixes screenshot paths. tests/robotics.ts covers sensor timing, signal edges, one-shot sequences, the three-beat remix, replay, graph remapping and imports. Keep examples 31 and 32 stable for offline and Safari checks.

Run node tests/inventions.mjs after building to check naming, picture choices, sharing a selection, project download, invalid files, import previews, storage failure, puzzle remixes and a two-player Heavy lifting exchange. An optional path prefix saves screenshots. tests/inventions.ts covers metadata, graph remapping, picture framing and legacy imports. Run tests/storage.mjs and tests/workshop.mjs too.

Run `node tests/adjust.mjs`, `node tests/manipulation.mjs` and `node tests/gestures.mjs` after building. Cover wall grips, group turns, touch cancellation, Escape, unchanged Redo and vessel sizing. Run `node tests/arrangement.mjs` for set dragging, box selection, group scope, combined spacing, overlap warnings and aiming copies. Run node tests/construction.mjs after building. It opens the standalone file, wires a bell from a reversed selection, checks a stamp and exercises previews, touch, cancellation, alignment, turns, linked copies and Undo. Pass an optional screenshot path prefix. tests/construction.ts covers geometry, graph direction, history and portable copies. The offline browser and Safari checks include keyboard selection.

Run `node tests/awards.mjs` after building to check chapter navigation, tablet card layouts, a three-star win, saved progress, challenge records and all seven challenge goals, scoring notes and optional hints. An optional path prefix saves screenshots. tests/awards.ts checks puzzle titles, short instructions, wiring chains against available parts, scoring thresholds, chapter completion and custom puzzles. Compare hints with the starter and the solutions in tests/game.ts and tests/lab-answers.ts. Check puzzle cards at all six shared sizes.

Run node tests/book.mjs for the thirty-seven pages at all six shared sizes, touch interaction, a solved page, repeat attempts, reload and player isolation. Follow the Part guide voice in goals, optional hints and stamp explanations. Keep titles unique and preserve each page ID when editing text. tests/discoveries.ts checks that starters wait for a change and that the outcome matches the displayed goal.

Run `node tests/discovery.mjs` after building for the air solution and the red and blue switches on desktop and tablet. An optional argument gives the screenshot path prefix. tests/experiments.ts checks portable copies, water, air, replay and restoring white light.

See [How parts interact](interactions.md) for the part families, collision and power rules, worked examples and tests for future additions.
Start with AGENTS.md and [the task index](tasks.md). Run npm run check to type-check both source and TypeScript fixtures, run all Node tests and package the app. Run node tests/storage.mjs to simulate quota failures in a temporary Chrome profile. Extend the registry, artwork and physics together. Include deterministic tests for new objectives, then run the release checks in QA.md.

Use Node 24 and npm ci. Run npm run dev for iteration. Use npx prettier --write on changed TypeScript files. Run npm test and npm run build before browser tests. The packaging script replaces the three release files in the project root.

Run `node tests/interface.mjs` on the packaged game to check the library with Recent visible, animation and reduced motion, filtering, touch, keyboard placement and reset. tests/scene-art.ts covers the editor feedback lifetime and history.

Run `node tests/board-controls.mjs` after building. It checks control positions on the six supported layouts, keyboard stepping, More, Goal, starting over, paused copies and shared puzzles. Run tests/frame.mjs, tests/play.mjs and tests/cinema.mjs for view fitting, live hints and returning from a movie.

Run node tests/browser.mjs with Google Chrome installed and port 4198 free. The script starts Vite preview, checks the standalone and cached builds, exercises touch emulation and writes temporary screenshots under /private/tmp on macOS. For Safari on macOS allow remote automation and start safaridriver -p 4567, then run node tests/safari.mjs. Close the driver when finished.

Run `node tests/dense-art.mjs` to check receiver power changes, beams and tray reuse. For sensor, chain and laser timings run node tests/dense.mjs after building on Node 24 with Chrome installed. It reports median and p95 for solver ticks, browser frame intervals and a synthetic laser edit through the next animation callback. Run it separately from other browser loads. Use `node tests/dense.mjs --ticks-only` for repeated simulation timings without launching Chrome. For a performance smoke check run node tests/performance.mjs with Chrome installed. It imports a 150-ball scene and measures animation callbacks for three seconds after warm-up. Report the environment and duration when comparing results. Refresh docs/object-library.md from registry.ts when part defaults change. Keep the tests for old save compatibility, graphs, logic, all three-star solutions and every challenge when adding parts.

Run tests/polish.ts through npm test. Check that fast impacts do not advance logic twice, the same three-star puzzle solutions still work, and paused copies restore motion without changing their original design. Test the part search on both tablet sizes, with the emulated keyboard dismissed for the layout comparison.

Run node tests/workshop.mjs for pattern preview, puzzle editing, gallery filters, custom sharing, seeking, browser video download and compact controls. Keep tests/game.ts solution arrays in level order. Run tests/phase4.ts through npm test to cover chain dynamics, pattern endpoints, optical and mechanical interactions, rule validation and deterministic seeking.

Run node tests/studio.mjs against the packaged standalone file for blueprint mode, changing board size, history, socket dragging, recent parts and diagnostics. Include tests/phase5.ts through npm test. Recheck the first 50 puzzle solutions when changing motors, gravity, collisions or contact thresholds.

After building, run `node tests/cinema.mjs` for replay, touch, reduced motion, unchanged positions, scores and saved data across modes, including imported puzzles. Pass an optional output path to inspect a recorded clip. tests/cinema.ts checks tick accuracy and framing. tests/sound.ts covers waveform samples, load, characters, variations, stereo responses and chain timing.

After npm run build, run node tests/showcase.mjs in Chrome. Inspect the enlarged parts, moving rally and tablet sound panel screenshots. The test meters the game's Web Audio master output without microphone access. Check stereo balance in Boardwalk rally, filtered mono output, each mix channel, quiet tails after muting, the ten backgrounds and restoration of old muted profiles. Listen on physical speakers and headphones when available. Keep tests/sound.ts in the Node suite to catch invalid samples, incorrect bar assignment and wheel replay drift.

When adding a part, add its instruction in guidance.ts and two examples with distinct existing partner keys in examples.ts. Use moreTips in guidance.ts for extra experiments in Advanced. Follow the [guide voice](design-ux.md) and check the first sentence in Find. Include the battery for buttons and toggles. In a wiring chain, use the exact part names separated by → so tests/guides.ts can check every connection against possible(). Verify wire and drive directions against the simulation. Run npm test for guide coverage and node tests/guides.mjs after building to check placement, keyboard dismissal, related links, tablet layout and puzzle restrictions. For working examples, exercise both variants in tests/guides.ts and verify links after insertion on a nonempty board. Run tests/board-controls.mjs for mode restrictions.

Run tests/living.ts through npm test for capture, wire control, cleanup, replay, sounds and animal state. Run node tests/living.mjs against the packaged HTML for enlarged artwork, Cosmic cleanup, the guide, the tablet strength slider and Reset. Keep the appended Cosmic cleanup example at index 11.

The living browser test unpins the hole via Properties and samples the beam beyond a switched hole in the standalone build. Keep laser intersection and physical capture on the same core radius when changing artwork or physics.

Light around the bend is example 12 (zero-based). Run tests/living.ts through npm test for laser strength, mirrored and offset paths, absorption and targets. Run node tests/living.mjs to confirm the rendered line passes under the wall only while the hole is powered.

Use node tests/science.mjs after building to exercise the Science category, seven example launches and tablet Properties. Include tests/science.ts in the normal npm test run. When changing optics, compare the visible branches to actual target hits and check the branch budget with opposing mirrors.

Run node tests/board-controls.mjs to check Creative Workshop help, expanding topics at all six screen sizes and the empty Saved components instructions. tests/advanced.ts checks the bell activity, sentence length and puzzle help.

Run node tests/frame.mjs on the packaged standalone build for blank board resizing, automatic fitting after rotation, preserved draft and redo coordinates, rail alignment in Edit and Play, legacy examples, intentional resizing, undo and the paused timeline. Check fixed puzzle levels, challenges and Discovery Book boards through Edit, Play, Pause and Reset with the same test.

Run tests/prism.ts through npm test. Verify successive monochromatic bends, full and incomplete recombination, both vertical flip and 180° rotation, and the white sensor import round trip.

## Lab regression checks

Run npm test for tests/lab.ts and the campaign solutions in tests/lab-answers.ts. Keep the stock, hint, par and time checks aligned with lab-levels.ts. After npm run build, run node tests/lab.mjs to exercise the new examples, preview toggle, puzzle placement and wiring, hints and tablet layouts. Include tests/science.mjs, tests/guides.mjs and the standard browser and Safari checks.

Run `node tests/wind.mjs` after building to check the offline Wind turbine example, touch placement, library guide, reduced motion and tablet layouts. Pass an optional path prefix for screenshots. tests/wind.ts covers airflow, charging, load, replay and portable puzzles.

## Electrical checks

Run `node --experimental-strip-types --test tests/electric.ts tests/game.ts tests/lab.ts` for a focused electrical and puzzle check. Run `node tests/electric.mjs` after building. An optional argument prefixes screenshot paths. Check the Solar recharge example, a direct wire around a switch, Undo and Redo, capacity and offline reload. tests/electric.ts covers charging sources, series and parallel branches, custom goals, portable copies, seeking and replay. Run construction.mjs and lab.mjs too.

## Motor checks

Run `node tests/drives.mjs` after building to check gear snap, crank editing, live belt ratios, tablet Properties and Reset. The Node suite includes tests/drives.ts for rotation previews, loads, speed ratios and sharing. tests/motor.ts covers stopping, restart, stall detection, hum and saved settings. tests/drives.mjs also checks the stop selector and a live jam warning.

## Interaction changes

Add each stable registry key to exactly one row in interactions.md and describe exceptions to the shared rules. tests/interactions.ts enforces coverage and exercises isolated contacts, fields, loads, replay and legacy launches. Run node --experimental-strip-types tests/pairs.mjs for the longer smoke sweep. Keep positive and negative behavioural tests in npm test. After building, run node tests/contact.mjs to import the Bounce and press fixture in Chrome, verify the crate position from a paused copy and check the Powered trampoline control on a tablet.

## Source lookup

Run from the project root with dependencies installed. The tool parses source and tests locally without executing game code or writing an index.

- `npm run -s find -- symbol Run.step` locates a method. Use an unqualified name to see ambiguous matches.
- `npm run -s find -- action rename --show` prints a dispatcher branch.
- `npm run -s find -- part laser --file=src/registry.ts --show` selects the catalog entry and lists literal references in that file.

Line ranges are inclusive. Test suggestions use text matches and can miss indirect coverage. Follow the task index for regression requirements. Unknown names exit with status 1. Use node tests/gestures.mjs for pointer cancellation. The dense benchmark measures initial pointer dispatch separately from dragging. Keep the source lookup script in the source archive.

## Winch checks

Run tests/winch.ts through npm test, then node tests/winch.mjs after packaging. Check the two crane toggles, travel stops, overload feedback and tablet Properties. Keep the standalone winch solution and the earlier example order intact.

## Play and discovery

Run tests/properties.ts with npm test and run `node tests/properties.mjs` and `node tests/properties-ux.mjs` after building. Check a tablet, cancel, undo, reduced motion and retained connections. Check that changing a preview never starts the board.

Run `node tests/play.mjs` after building to check featured and ordinary example help, Milo and Heavy lifting, optional hints, keyboard and touch, original example IDs, seeking, the winch shortcut, Undo and draft isolation. Pass a Milo screenshot path as an optional argument. tests/experiments.ts checks that each machine has a short prompt and that removing the setup hides it. tests/interactions.ts checks both ways to shelter the candle. tests/machine-hints.ts checks the feedback, including when it should stay quiet, and solves Heavy lifting with one spool edit. Keep the discovery questions in [the interaction audit](interaction-audit.md) in sync with part changes.

Run node tests/plumbing.mjs after packaging for hose dragging, the Discovery stamp, a locked puzzle, tap input, tablet views and challenge search. tests/plumbing.ts covers replay, flow, import, custom stock and graph edits. See water-links.ts, plumbing.ts, plumbing-art.ts and water-workshop.ts.

Run node tests/reservoirs.mjs after packaging to check both tablet orientations, overflow connections, drain controls, puzzle stars, Discovery stamps, example machines and the challenge library. tests/reservoirs.ts covers volume, mass, replay, tilted waterlines, imported puzzles and endpoint remapping.

Run node tests/water-controls.mjs on the standalone build for tablet stamps, threshold controls, a wired puzzle, examples and challenge search. Run tests/water-controls.ts through npm test for automatic stops, power, sensor placement, custom puzzles, replay and sharing.

Run node tests/hydraulics.mjs after packaging for tablet controls, the locked lift puzzle, stamps, example machines and challenge search. Run node tests/drives.mjs for belt editing. tests/hydraulics.ts checks load and flow limits, replay, a tank emptying, motor direction, blocked travel, import, copies and a custom bulb puzzle.

Run node tests/air.mjs after building for air hoses, touch, saved settings and pressure controls. tests/air.ts covers portable networks, power cycling and replay.

Run node tests/factory.mjs after building. tests/factory.ts checks simultaneous arrivals, blocked outlets, live labels, replay, graph edits and custom orders.

Run `node tests/interaction-improvements.mjs` after building. Check the two early fill puzzles, the seven interaction machines, Play, Pause, Reset and the balloon setting. Run `node --experimental-strip-types tests/pairs.mjs` for the separate smoke sweep of all part pairs.

## Tray checks

Run npm run check, then node tests/quick-tray.mjs against the packaged game. tests/part-search.ts checks exact names, aliases, category order, spelling suggestions and stock restrictions. Verify that Find, Part guides and the supply picker share the tray collections. Run the interface, guides, gestures and board-controls browser scripts when changing selection or placement.

## Connection checks

After npm run check, run node tests/connections.mjs, node tests/construction.mjs and node tests/studio.mjs. Exercise the matching electrical, drive, air and water browser scripts after editing compatibility rules. tests/smart-connect.ts covers direction, repair, occupied ports, curved hit areas, endpoint moves and trace traversal.
