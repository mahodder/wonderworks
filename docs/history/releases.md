# Release checks
Exercise drag, tap, handles, undo, saving, pause and reset. Run the sample machines and solve each puzzle. Check portrait and landscape, Safari, offline reload and file launch.

## Phase 1 verification

- 13 Node tests cover five three-star solutions and empty failures, bell triggers for all three examples, the domino chain, simulation isolation, registry construction, history, portrait floor, magnet filtering, air lift, pivot anchoring and balloon removal.
- Chrome checked standalone launch, tap and drag, rotation, duplicate, undo and redo, play controls, named save and reload, phone-size emulated touch and numeric resize. The production web build opened a puzzle after offline reload with an active worker.
- Desktop Safari 27.2 WebDriver smoke test opened the standalone file, launched an example, exercised play, pause, step and reset, and opened the first puzzle.
- Recheck both archives with unzip -t. Verify the web archive has index.html at root and the source excludes node_modules.

## Phase 1 limitations at release

Physical phones and tablets, installed PWA launch and sustained 60 FPS under heavy loads remain unverified. Landscape puzzles and examples appear smaller in portrait. Physics uses discrete collisions, so extreme velocities and overlapping pieces can cause missed collisions or sudden separation. Effects are synthesized. File storage depends on browser policy and available space. The game keeps one prior draft and named copies. Editing requires Reset.

## Advanced release checks

- npm test covers 42 cases, including all 13 three-star puzzle solutions, unsolved initial setups, seven example bell events, seven challenge scores, logic, mechanical links, water, claws, paint, reset safety, replay and transfer validation.
- Chrome automated checks exercise construction, pause editing, replay, a working wire, component insertion with endpoint remapping, share-code import, environment changes, profile isolation, the guided lesson, touch emulation and offline reload. Safari WebDriver checks the standalone file, a powered example, playback controls, challenge entry and puzzle navigation.
- A 150-ball smoke run at 1280 × 800 in headless Chrome measured 60.3 animation callbacks per second over three seconds after warm-up. It does not measure physical display presentation or guarantee sustained performance.
- Before shipping, run npm run build. Check both zips, ensure the standalone contains all assets, then run the browser tests against the generated files. Keep the original profile, verify old stars and saves after an upgrade, and round-trip a connected creation.

## Current known limits

Physical mobile devices, installed PWA behavior and long sessions on low-power hardware remain unverified. Wide puzzles appear smaller in portrait. Browser local storage is finite and file URL persistence varies. The simulation uses discrete collisions and simplified forces. Extreme velocities or overlaps can cause tunneling or separation. Water uses a buoyant region and capped droplets. Paused copies carry velocity and spin but restart transient logic and water emission. Replay reproduces manual inputs within the current simulation. Accessibility testing with assistive technology is still needed.

## Physics and builder polish verification

- All 50 Node tests passed. Eight additional tests cover high-speed rail impacts and clock isolation, force preservation, partial immersion, zero gravity, trampoline orientation, paused movement round trips, snapping and portrait component fitting.
- Desktop Safari exercised the standalone library, repeat controls, trails, simulation, replay, challenges and puzzle navigation. Chrome checked favorites, repeated placements, recovery history, target selection, paused copies, share codes and offline reload. Mobile emulation checked the library at 320 × 568, 390 × 844 and 844 × 390.
- The three-second headless Chrome benchmark at 1280 × 800 with 150 balls measured 60.1 animation callbacks per second. Physical mobile testing and installed PWA launch remain outstanding.

## Action release verification

- All 62 Node tests passed, including the eighth example machine and 11 tests in tests/actions.ts. Check rope targeting, cage release in both orientations, short taps and replay, wire timing, toy collisions, cleanup, beam blocking, steam, the mixer and portable saves.
- Chrome passed standalone, Action shelf, search alias, Balloon breakout, touch emulation, small screens and offline reload. Desktop Safari passed standalone navigation and playback including Balloon breakout. Chrome measured 60.1 animation callbacks per second over three seconds with 150 balls at 1280 × 800. Physical mobile hardware and installed PWA launch remain unverified.
- To check manually, play Balloon breakout and press the plunger. Watch for a rocket launch and a confetti burst. The scissors should cut before the hatch opens. Pause after the balloon rises, edit a copy, and confirm the hatch remains open and the rope is gone. Reset should restore both.

## Living machines release checks

- All 107 Node tests passed, including 50 campaign solutions within the stock, time and parts budgets, initial unsolved checks, nine example bell events and tests for chains, link geometry, repeats, magnetic polarity, impact signals, replay reconstruction and custom rules.
- Chrome passed tests/browser.mjs and tests/workshop.mjs on the generated release. These check cached offline reload, standalone launch, touch emulation, a 320-pixel paused layout, hints, settings, profiles, save recovery, trajectory and gallery previews, curved repetition, undo, creation and import of a puzzle, folders, stars, timeline stepping and clip download.
- Desktop Safari passed tests/safari.mjs including the Steam orchestra example, backward stepping and motion analysis. Headless Chrome measured 60.1 animation callbacks per second at 1280 × 800 with 150 balls over three seconds. These checks do not verify physical mobile hardware, installed PWA launch, sustained frame rates, all video codecs or every possible custom puzzle.
- Check the Properties warning by overlapping two moving balls. Watch the angled snap guide as two rail ends approach. Try a chain and a rope between otherwise identical endpoints. Compare a late frame with the same tick after rewinding, then Reset. Confirm an older v1 creation still opens, including its original links.

## Precision workshop release checks

- All 114 Node cases passed including 50 puzzle solutions, ten example bell runs, larger board formats, size history, socket attachment, spring metadata, resizing, pulley transfer, flexible rope contact and cutting, motor inertia, temporary glass and water-driven generation.
- Chrome passed tests/browser.mjs, tests/workshop.mjs and tests/studio.mjs. Verified standalone loading, cached offline reload, small-screen touch emulation, socket dragging, blueprint drawing, recent parts, history, puzzle sharing and video download. Desktop Safari passed tests/safari.mjs including the mill example, blueprint toggle and diagnostics.
- The 150-ball benchmark in headless Chrome at 1280 × 800 measured 60.3 animation callbacks per second over three seconds after warmup. Flexible assemblies have additional solver cost. Physical mobile devices and installed PWA launch still need testing.
- Check a saved beam with an end-mounted rope in a second browser via a WW1 code. Check overlapping items and spring damping. Recheck any sensitive older designs with motors because acceleration and reflected inertia can affect their timing.

## Toys and sound release

- All 118 Node tests passed, including all eleven example bell runs, the three rally instruments, deterministic wheel travel, mirrored notes and waveform bounds. TypeScript and production build passed.
- Desktop Safari passed the standalone smoke test including Boardwalk rally. Chrome passed browser, workshop, studio and showcase scripts including offline reload, touch emulation, a 375 × 667 sound panel, nonzero audio output and muting each mix channel. Headless Chrome at 1280 × 800 measured 60.3 animation callbacks per second with 150 balls.
- The meter checks generated audio before the speakers. Physical phone and tablet playback, installed mobile launch and listening on different speakers remain unverified. Wheel spin is illustrative and can continue during a jump. Existing designs retain their body shapes.

## Part guide release

- All 119 Node tests and the production build passed. tests/guides.ts checks every registry key for an instruction and two distinct, valid partner references.
- Chrome passed tests/guides.mjs, browser, workshop, studio, showcase and performance. Verified standalone and offline reload, 126 guide layouts at 320 CSS pixels, search persistence after Escape, linked examples, returning to Properties, placement from the building library and reference access without placement in a puzzle. The 150-ball benchmark measured 60.1 animation callbacks per second at 1280 × 800.
- Desktop Safari passed tests/safari.mjs including opening the skateboard guide from puzzle Help and following its Bell link. Mobile checks used emulation. Coverage checks do not simulate every suggested experiment.

## Phase 7B and black hole

- All 125 Node tests and the production build passed. Coverage includes different strengths, range, exemption of fixed and axle-mounted parts, signal control, removal of constrained bodies, temporary drops, high-speed crossings, replay, pose timing, new audio samples and Cosmic cleanup.
- Chrome passed living, browser, workshop, studio, guides, showcase and performance scripts. Tested the standalone file, offline reload, the strength slider at 375 × 667, all 127 guides at 320 pixels, audio output and Reset. The 150-ball benchmark recorded 60.3 animation callbacks per second in headless Chrome at 1280 × 800.
- Desktop Safari passed the smoke test including Cosmic cleanup. Phone checks used emulation. Physical phone playback and installed mobile PWA launch still need verification.

## Unpinned black holes and laser capture

All 128 Node tests and the build passed. Tests cover weightless drift, zero gravity, portrait bounds, switches, beam direction, size, near misses and solid blockers. The standalone Chrome test unchecks Fixed in place and verifies light beyond the switched hole using canvas samples. Desktop Safari and the Chrome suites passed, including cached offline reload, mobile emulation and 60.1 animation callbacks per second with 150 balls. The first concurrent Chrome launch exceeded its startup timeout. The same suite passed when run separately.

## Laser bending

All 132 Node tests passed, including the thirteenth example, strength and distance comparisons, mirrored beams, capture, switch-off and a balloon along a curved path. The production build passed. Chrome verified the visible beam beneath the example wall and its absence there when the hole was off. Living, browser, workshop, studio, guides, showcase and performance scripts passed, including offline reload and phone emulation. Desktop Safari passed the standalone smoke suite including Light around the bend. The 150-ball benchmark measured 60.3 animation callbacks per second.

## Phase 8 verification

All 147 Node tests passed and npm run build succeeded. tests/science.ts covers colour routing, split beams near a black hole, bounded mirror loops, lens reversal, switchable barriers, transport channels, preserved momentum, free sensors, a 20-second orbit and portable settings. All 17 example machines rang their bells without modifying the original construction.

Chrome passed science, living, browser, workshop, studio, guides, showcase and performance checks. Standalone examples, the Science filter, 320 × 568 channel editing, Reset and PWA offline reload were exercised. Desktop Safari passed the standalone smoke suite including Rainbow relay and Through the cosmos. Headless Chrome measured 60.1 animation callbacks per second at 1280 × 800 with 150 balls. Phone coverage used emulation. Physical mobile devices and dense optical networks still need profiling.

## Board and timeline verification

150 Node tests and the production build passed. Chrome checked a 1280 × 1010 viewport, placement in the former upper gap, a marble falling to the expanded floor, legacy fit with undo and redo, hidden timeline stepping and 320 × 568 phone emulation. Browser, studio, workshop and offline reload checks passed. Desktop Safari exercised the toggle, backward stepping and analysis. The 150-ball headless Chrome benchmark measured 60.1 animation callbacks per second. Unusually wide or tall windows can still show margins because fitted aspect ratios are bounded. Existing boards require explicit refitting to preserve prior physics.

## Editor frame alignment

151 Node tests and the production build passed. Chrome placed marbles alongside both rails with the tray open, checked the wood against the board aspect ratio in edit, collapsed and Play views, and verified refitting, undo, timeline, phone emulation and offline reload. Desktop Safari passed the smoke test including fit and tray toggling. Studio passed and the headless Chrome 150-ball benchmark recorded 60.3 callbacks per second. A saved creation retains its dimensions unless the player chooses Fit board to frame. When screen and world shapes differ, decorative space can remain outside the fitted frame.

## Laser transport

All 162 Node tests and the production build passed. Each prism colour reached its matching sensor through both wormhole and black-to-white routes. Tests also covered incorrect colours, channel mismatches, switches, blockers, reflections, loops and the two jumps in Rainbow wormholes. Chrome ran science, living, browser and performance scripts including phone emulation and offline reload. Desktop Safari launched the new example and passed the standalone smoke suite. Headless Chrome measured 60.3 animation callbacks per second for 150 balls. Inspected Rainbow wormholes for gaps between entry and exit beams and correct channel numbers.

## Prism experiments

169 Node tests and the production build passed. The suite covers repeated single-colour refraction, blue isolation, matched inversion by rotation or flip, mismatched Strength, blocking a ray, incomplete coverage and white sensor imports. All 20 example machines rang their bells. Chrome passed Science, phone emulation, browser and offline checks. Desktop Safari passed both new example launches. Inspected the two new experiments and both retuned rainbow machines in Chrome. Headless Chrome measured 60.3 animation callbacks per second with 150 balls. Physical mobile hardware remains untested.

## White laser default

170 Node tests and the production build passed. A new laser splits immediately in a prism. Imported colours and older unmarked red lasers retain their behaviour. Chrome verified White in Properties, the saved draft, phone controls and offline reload. Desktop Safari passed the standalone smoke suite.

## Phase 9A, 9B and 9F

207 Node tests passed and the production build succeeded. Coverage includes 70 puzzle solutions, 24 example machines, guide coverage, optical routing, storage, magnetic forces, conductors and meters. Chrome passed lab, science, guides, browser and workshop checks including offline reload and 320 × 568 layouts. Seeing red and Double voltage were completed through the UI. Desktop Safari passed standalone smoke checks including the new examples. Headless Chrome measured 60.1 animation callbacks per second with 150 balls at 1280 × 800.

Recheck old designs that send beams through water or glass. The aiming preview samples initial power only. Physical phones and installed PWA launch remain unverified.

## Contact and motion regression checklist

Run npm test and node --experimental-strip-types tests/pairs.mjs. The sweep uses one orientation and 120 ticks per unordered pair, including identical parts. Review any extreme speed or escaped centre. Follow the experiments in docs/interactions.md. Verify a resting crate depresses the plunger once, lifting it releases the lamp, rotating the cap changes the active face and a hit on the base has no effect. Check new and imported trampoline settings, the Up and away solution, Marble symphony, Boardwalk rally and Cosmic cleanup. Repeat the standalone, small-screen, offline, Safari and benchmark checks after building.

225 Node tests passed, including all 70 campaign solutions, all 24 example machines, the interaction guide coverage check and 17 new physics cases. The 12,720-pair sweep stayed inside the board with a peak reported speed of 26.74. This checks one starting arrangement per pair and does not cover every orientation, wire network or multi-part machine.

Chrome passed browser, guides, workshop, studio, showcase, living, science, frame, lab and contact scripts. Checks included standalone launch, cached offline reload, a falling crate depressing the plunger and the Powered trampoline setting at 320 pixels. Desktop Safari passed the standalone smoke suite. The 150-ball benchmark in headless Chrome at 1280 × 800 measured 60.2 animation callbacks per second over three seconds after warm-up. Physical mobile devices and installed PWA launch remain unverified.

## Soundscape release

All 234 Node tests passed, including the advanced suite, all 70 campaign solutions and eight sound tests. The production build passed. Chrome passed tests/showcase.mjs and tests/browser.mjs on the standalone and cached web builds. Desktop Safari passed the standalone smoke test. Headless Chrome measured 60.3 animation callbacks per second with 150 balls at 1280 × 800 over three seconds after warm-up.

The showcase checks left and right output, a high-pass mono meter, four separate volume controls, mute tails, all ten workshop backgrounds with ambience, sound panel widths at 320 and 375 pixels, and restoration of a muted three-channel profile. Boardwalk rally was auditioned in stereo and filtered mono. Physical phones, tablets, headphones and installed mobile playback remain unverified.

For listening checks, compare the rolling toys in Boardwalk rally with the impacts in Domino express. Try the instrument previews with music enabled, then listen for its return. Pause, reset and reopen Settings during sustained motor sounds. Check the retry cue on an unfinished puzzle, one note per earned star and the extra fanfare when the last unsolved puzzle in a chapter is completed.

### Part animation review

Run a ball into an angled rail and watch for a local contact accent. Pause during a chime strike, then step and reset. Check a switch feeding a meter and a laser illuminating a curved mirror. The digits should update before the needle settles and the light contact should disappear when power drops. Repeat with reduced motion and with at least 40 parts to exercise the sprite cache. Verify the design and its saved copy are unchanged.

## Architecture and storage verification

The combined check passed with 241 Node tests, source and test type checks and a production build. Chrome passed browser, workshop, studio, frame, guides, storage and showcase checks. These include standalone and offline launch, phone layouts, graph edits, the ten workshops, simulated quota failures and a successful preference save followed by reload. Desktop Safari passed its smoke test. All 159 original registry definitions, their order, wire membership, tap targets and lab artwork keys matched the pre-refactor values. No save migration is needed.

The 150-ball headless Chrome smoke check measured 60.3 callbacks per second over three seconds at 1280 × 800. The new dense benchmark exercised sensors, chains and laser dragging. Its initial run overlapped other browser checks, so use a fresh isolated run for comparative timings. Physical phones and tablets remain unverified.

## Second architecture implementation

The Chrome checks covered profile write failures, retry and reload, gallery rollback, gesture cancellation, undo, workshop filters, components, blueprint, board framing, standalone launch, offline reload, labs and guides. Safari passed the desktop smoke test. The 70 puzzle records and hints, chapter headings and 24 example machines matched the prior data. The default profile and WW1 format require no migration.

Headless Chrome 159 at 1280 × 800 measured 60.1 animation callbacks per second for 150 balls over three seconds. Sensor, chain and laser frame intervals had respective medians of 49.9, 16.7 and 33.4 ms and p95 values of 100, 16.7 and 66.7 ms. On the laser board, synthetic pointer-down dispatch took 16.4 ms median and 21.4 ms p95. Drag to the next callback took 16.6 ms median and 17.6 ms p95. These local samples measure browser callbacks and synthetic events. Profile sensor and optical workloads before increasing scene density.
