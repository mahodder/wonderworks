# Release checks

See [contributing](docs/contributing.md) for commands and [release history](docs/history/releases.md) for previous results and detailed manual scenarios.

1. Run npm run check with Node 24. Verify all campaign solutions, example launches, challenges, guide coverage, portable round trips, replay and graph operations. Use the pair sweep after interaction changes.
2. Run node tests/browser.mjs against the build. Verify standalone launch, offline reload, tablet touch in portrait and landscape, Chromebook keyboard and trackpad input, PC mouse and keyboard input, drag, placement, handles, undo, save, pause and reset. Rotate a fresh Creative board, then repeat with parts and after Undo. Verify the rails follow the machine and Redo restores the original placements. Use tests/gestures.mjs for cancellation, blur, second touch and one undo per drag.
3. Run tests/storage.mjs and tests/workshop.mjs with Node for old saves, profile switching, failed writes, gallery filters, custom puzzles and clips. Check the original player's stars, settings, saved machines, components and draft after switching back. Exercise failed name creation, failed activation, retry and reload.
4. For rendering changes run Safari, performance and relevant feature scripts. Check chapter jumps, the goal banner, star targets and a new challenge best. Replay a completed puzzle with fewer stars and confirm the higher score survives. Check all ten environments in both builds. Measure dense scenes separately from other browser tests. See the [dense benchmark comparison](docs/history/dense-performance.md) for timings and test conditions.
5. Run unzip -t on both ZIPs. Verify index.html at web root, standalone assets and credits, and source inclusion of navigate.mjs and both TypeScript configurations. Exclude node_modules. Test an installation after the first online load where supported.

## Wind turbine

Play **Catch the breeze**. Check that the lamp lights, then hold the button to charge the battery. The rotor should slow and the bulb dim. Release to restore brightness. Use a jet aimed at the hub and add a wall between them. Check the coast to rest and the hint. Try a flipped Air nozzle with a full tank and watch the blades slow as the tank empties. Run `node tests/wind.mjs` and recheck Wind farm and Harvest the wind.

## Electrical controls and charge

Check **Under pressure** and **Two keys** with the battery alone, then complete the required signal path. In Creative wire a timer alone to a bulb, confirm the missing power hint and add a battery. The bulb should blink. Repeat in a custom lamp puzzle. Check a meter with zero, one and two bulbs for 0, 1 and 2 A. A 1.5 A fuse should open only with both bulbs. Check that a separate branch stays on. Test a dim beam on a solar motor and watch a capacitor discharge into one bulb, then two. Repeat with reduced motion.

Run `node tests/electric.mjs`. Try Battery → Toggle → Button → Light bulb. Check that both controls must be closed. Remove the supply wire and check that the controls move but the bulb stays dark. Reset and try a battery, toggle and button each wired directly to one bulb. Use Connect parts on the toggle to route the battery through both controls. Test Undo. Compare one bulb with two. In Solar recharge check the empty hint, recharge while holding the button and try a replay. Verify that Reset starts full and the lab cell still starts empty.

## Cinematic replay and Sound Design 2.0

Run `node tests/cinema.mjs` and `node tests/showcase.mjs` after building. Watch Crate cascade through More → Cinematic replay. Toggle the camera and slow motion independently, hide and restore the controls, then exit. Check the original tick and the puzzle result. Save a short clip and check the background, game mix and absence of controls. Verify that the timeline clip remains silent.

Compare an empty and loaded winch, a cat waking to a bell and repeated landings. Try the 24 previews with Machine sounds muted and enabled. Check that the marimba phrase follows Music, workshop replies follow Ambience and tool clicks follow Interface sounds.

## Robotics and automation

Run `node tests/robotics.mjs`. At 1× gravity, watch **Robot patrol** turn at both lights, then change step 2 to 3 seconds from the live display. Check Cancel, Apply & restart, Reset, Undo, shared code and a paused copy. Try the shortest and longest times, a single pass, repeated runs and an eighth step on a tablet. In **One-tap band**, hold the button through two beats and tap again after releasing. Add Wait and Go for three beats. Check missing input and output hints on a new board. Reopen the patrol offline and in Safari.

## Current known limits

Physical tablets and Chromebooks, installed PWA behavior and long sessions on low-power hardware remain unverified. Wide puzzles appear smaller in portrait. Browser local storage is finite and file URL persistence varies. The simulation uses discrete collisions and simplified forces. Extreme velocities or overlaps can cause tunneling or separation. Water uses a buoyant region and capped droplets. Paused copies carry velocity and spin but restart transient logic and water emission. Replay reproduces manual inputs within the current simulation. Accessibility testing with assistive technology is still needed.

Keep the original version 1 profile and import limits. Beam previews use initial power and older optical layouts can behave differently with refraction. Test timing-sensitive designs when changing physics. Check codec support, speaker output and headphones on real hardware where available.

## Interaction checks

Try **Heavy lifting** at normal gravity with two local players. Share a named machine with a custom thumbnail. Preview the file and code separately, cancel once and verify the draft. Try Keep original & remix with storage blocked, then retry. Fix the right spool on the copy and share it back. Verify both bells ring while the original still has a size-50 spool. Check a custom puzzle still has its supplies after remixing. Import a two-part selection as a component and undo its insertion. Check the name, picture, source title and folder controls on a portrait tablet.

In Distant chime select the bell before the toggle. Check **Connect pair** still offers the wire from toggle to bell and cannot repeat it. Trigger the bell, reset and select three different pieces. Compare the bottom edges, equal gaps and centre spacing. Preview a quarter turn and an invalid size. Close without applying, then repeat a connected pair. Verify one Undo restores the originals. Try Shift with a bracket key after an offline reload.

Open the Discovery Book on a v1 profile. Try Find the missing colour, wait for the blocked red beam and tap the upper toggle. Check that a stamp appears only after the beam returns. Repeat, reload, switch players and return. Verify a single stamp on the original profile. Check a resumed draft opens as a free build.

Run tests/cascades.ts with npm test. Try Crate cascade at half speed, then interrupt it with a wall. Check the four-second cleanup and replay. In Splash or pop? compare the default stream with the jet turned off early. Check that the countdown stops until Reset and the original design remains unchanged.

Check Candle rescue with the wall moved and with the pump over the wick. In Rainbow mystery, interrupt each colour and then restore the white beam. Check the wire arrow, rope, spring and motor cues with reduced motion on and off.

At 1× gravity open Heavy lifting. The left crate should rise while the right winch shows Overload. With sound muted and reduced motion on, open Hint. Check the gold pointer marks the right winch, close with Escape and reopen. Try Reset & edit winch, set Spool diameter to 20 and Apply. Both bells should ring and both bulbs should glow on Play. Check Reset, Undo, replay and seeking before the stall. Repeat on a portrait tablet and after an offline reload. Verify a windbreak in Milo’s experiment gives no suggestion to move it.

Run npm test and node --experimental-strip-types tests/pairs.mjs. The sweep uses one orientation and 120 ticks per unordered pair, including identical parts. Review any extreme speed or escaped centre. Follow the experiments in docs/interactions.md. Verify a resting crate depresses the plunger once, lifting it releases the lamp, rotating the cap changes the active face and a hit on the base has no effect. Check new and imported trampoline settings, the Up and away solution, Marble symphony, Boardwalk rally and Cosmic cleanup. Repeat the standalone, tablet, offline, Safari and benchmark checks after building.

## Listening and animation checks

Check the menu in both tablet orientations. Follow the marble down each ramp and watch the robot wave. Tap its face for a flash from the antenna. Enable reduced motion and check that the cover is still. Use Settings → Workshop in each distribution, then Play, Pause and Reset. Inspect the side cabinets at full size, especially the Toy Factory figures and Science Laboratory flasks. Check all ten scenes for stable landmarks during Pause and a clear building area. In Blueprint check that the extra scenery disappears.

For listening checks, compare the rolling toys in Boardwalk rally with the impacts in Domino express. Try the instrument previews with music enabled, then listen for its return. Pause, reset and reopen Settings during sustained motor sounds. Check the retry cue on an unfinished puzzle, one note per earned star and the extra fanfare when the last unsolved puzzle in a chapter is completed.

Run a ball into an angled rail and watch for a local contact accent. Pause during a chime strike, then step and reset. Check a switch feeding a meter and a laser illuminating a curved mirror. The digits should update before the needle settles and the light contact should disappear when power drops. Repeat with reduced motion and with at least 40 parts to exercise the sprite cache. Verify the design and its saved copy are unchanged.

Run `node tests/interface.mjs`. Check the library with Recent and Favorites on both tablet orientations and desktop. Hover over a motor, type a different search, then place a part. Drag a connection between sockets and check the highlighted endpoint. Duplicate, delete, undo, play, pause and reset. Repeat with reduced motion and confirm the board and touch targets stay aligned.

### Board presentation

Compare hard and gentle landings on metal, wood and ice. Check a pair of meshed gears, crossed belts, a hanging chain and a tight rope. Follow a timer to two bulbs. Look for entry spray, an exit splash and a raft wake, then step through Crate cascade. Verify that the overlays freeze on Pause, clear on Reset and stay quiet with reduced motion.

Mute the game. Check Milo listening and batting yarn, the mouse approaching cheese, the duck calling, the fish changing direction, the bot greeting and pushing against a stop, the jumping toy and the train whistle. Replay the same ticks and compare reactions.

Aim two different laser colours through a glass block at a mirror. Check both contacts, disable one beam and check that only its colour disappears. Run a timer and bulb over water, pause, step and replay. Check that a rocket lights the rail beside it and that blast light fades after the explosive disappears. Repeat with reduced motion for steady reflections and no burst lighting.

Compare shadows under a crate, open track and moving wheel in a small machine and a dense scene. Switch through all ten workshops in Play and check the ambient details stop on pause. Drop a steel ball into Water and send a raft along the surface. Seek back to the entry and check that the same splash appears. Try a pump above the pool. With Snap on, place, select, align, rotate and delete a plank, then undo once. Check reduced motion and Blueprint for clean guides without animated marks.

## Water Works

Run node tests/plumbing.mjs. Play Twin waterfalls and close either tap. Check the opposite stream continues. Pause, seek and replay the tap. In Catch and carry move the nozzle above the funnel and check Hint. Restore the lower outlet and check the candle goes out. Save, share and reload a machine with both kinds of water link. Check the Water Works chapter and three new stamps.

Run node tests/reservoirs.mjs. In Duck elevator, let the duck rise and tap the pool to lower it. Reset and confirm the water starts empty. In The splash staircase, watch both tanks fill before the orange bucket tips twice. Share and reopen the machine and check the two overflow lines. Try Pour left and move the catch bucket. Compare the two streams in Drain race. Check Lift with drops and the five Fill and spill puzzles.

Run node tests/water-controls.mjs. In Rain light, move the pump off the pads and check the lamp stays dark. In Rising notes, lower the top marker to change the order. In Refill station, watch two starts, pause, seek and replay. Try changing both pump limits and reloading. In Duck on duty, remove the gold wire and check the hint. Solve the Water and wires chapter and all four new Discovery pages.

Run node tests/hydraulics.mjs. In Freight elevator, close the tap and watch the crate return after the last drop. Check replay and Reset. Replace the crate with steel and try a larger piston area. In Parcel pusher, check the crate moves along the track. In One tank ride, wait for the tank to empty. Check the needle falls and the platform returns. In Water power station, remove the belt and compare the bulb. Check all five Hydraulic workshop puzzles and four Discovery pages.

## Air Works

Run node tests/air.mjs. Open Last breath and tap the valve twice. Check that the motor coasts and restarts. Watch the battery-powered compressor cycle in Automatic air station. Tap the balloon in Balloon duet and listen for the whistle. Verify Reset restores the small size. Compare launcher heights at two trigger settings and replay the vent tap. Confirm that water inlets cannot take an Air hose.

## Factory Works

Run node tests/factory.mjs. Check Six parcel sorter delivers three matching parcels to each bin. Tap the arrow to swap paths. Test a blocked feeder and a bin with the wrong label. Try Stop at three with a faster drop interval. Check the bell, the count and any boxes still in flight. Reset and confirm all counters clear. Reopen a custom delivery puzzle, deliver to every original bin and check the stock limits.

## Interaction improvements

Run tests/interaction-improvements.ts through npm test. Compare two bins feeding one counter with one bin receiving two boxes. Try the same parcel on a plate by hand and from a feeder. Turn a loose plank upright. Test return wires on one and two generators, then add a coasting motor to a separate powered drive. Compare a stored air supply with a live compressor.

Test Fill the bucket and Through the grate to the rim. Import a v1 bucket puzzle. Stop one drop short, then finish. Repeat with a submerged candle and a rotated pool. Try a separate battery on the bell in A silent scanner, a disconnected low-pressure signal in Pressure alarm and manual steering in Run the factory. Check valid solutions, reset and seek. Verify unsupported wires show a warning before import. Compare two elevated platforms with a connected tower in Sky high.

Run node tests/interaction-improvements.mjs on the packaged file. In Sips and gulps compare both receiving tanks after one second, then after both lines empty. Close both taps mid-trip, then reopen them. Swap a shelf for mesh and try a mirrored teapot. In Beam breather turn off the optional vent, undo and replay. Check Milo’s ears with sound muted and try both baskets in Portal detour.

## Board controls

Run node tests/board-controls.mjs. Compare Reset and Pause on both tablets in both orientations, Chromebook and PC. Hide the timeline, step from More, then restore the slider. Check that a second keyboard step reaches the same control. Try More and Goal with Escape before resetting a run. Watch the header for tips, then rotate the tablet and check that the tools use the free margins.

In a campaign and imported puzzle, add one part. Reset must preserve it. Cancel Start over and check stock. Confirm Start over to recover the original inventory. Try Discovery Book, an example, a saved machine and a challenge. Check that the score stays readable and puzzles and challenges cannot branch. Save a paused copy, run it and reset it before restoring the original.

## Quick tray and selection

Open Find from Water Works and check the 21 parts. Search for air tank and try the Air Works suggestion. Choose the tank and check that the tray follows. Change the tray category, reopen Find and check the search is clear. Search All for “battrey” and accept Battery. Compare each collection’s results with the tray and Part guides. Verify that restricted puzzle searches never offer unavailable parts and that clearing supply filters preserves quantities.

Check portrait and landscape tablets, Chromebook and desktop. Search Machines for pump, recover to All and choose Water tank by keyboard. Toggle Details and reopen Find. Swipe while selecting two pieces and while starting a wire. Pick a marble under a crate without moving it. Try Water pump with Water tank, connect a tube and undo. Filter puzzle supplies by category, add stock and review Selected. Open a large imported kit and verify that Find respects stock, including after the last copy is placed.

## Smart Connect and Trace

Run node tests/connections.mjs. Connect a bulb starting from either end. Check duplicate names, keyboard preview, overlapping targets and an occupied inlet. Tap a line, cancel a move, reroute it and undo. Try a loaded winch with a reverse tether and check its winding repair. Verify locked sources cannot be edited through their receivers. Open More → Trace connections during Play, select a bulb, pause and inspect its feed. Close Trace before tapping controls. Repeat in tablet portrait and landscape, Chromebook and desktop layouts.

## Split Properties

- Open a marble in portrait and landscape. Increase Bounce, compare both drops, then try Weight on the seesaw. Hide and show the portrait preview. Check keyboard focus and field visibility with the tablet keyboard open.
- Clear Diameter, try Apply and restore the field. Open Preview motion, Arrange and the guide. Check that returning keeps the draft. Check Escape, Cancel, unchanged Apply, Undo and Redo.
- Trace two belts and change only the second from its receiver. Check that a locked source stays read-only. Compare Example and My machine with reduced motion. Step a paused copy with starting motion.
- Try an editable supply and a protected starter in a puzzle, a custom import, a challenge, Discovery Book, an example and a reopened save. Check goals, stock, gravity and board size before and after preview.

## Board manipulation

- Select a plank and a crate. Drag the crate, cancel, then drag again. Verify both move and one Undo restores both. Add a third part by drawing a box around its centre. Check tap removal, group scope and a dense stack’s chooser.
- Line up bottoms and equal gaps in one Apply. Try multiple groups and confirm each keeps its shape. Preview a repeating plank at X 300 and crate at X 560. The horizontal spacing should start at 395 with default sizes. Enter 198 and check for a warning. Aim set 2 by dragging across the preview while warnings appear and disappear. Check internal links, external links, bends, walls and Undo.

- In Adjust, hold an arrow and undo once. Lock a row horizontally, try Skip snap, then close Adjust and check that normal snapping returns. Hide the grid with Snap on. Verify that the magnet stays lit.
- Pin the left end of a ramp. Change its thickness, set the width and turn 15°. Check the mint pin stays put. Try a group pivot by a wall, a circle diameter and a locked aspect ratio. Check a rejected value leaves the whole group unchanged.

- Drag a plank to the top wall in portrait and landscape. Reach the turn handle without moving the plank first. Check that a short turn starts smoothly. Resize a tilted plank along its arrow and then perpendicular to it. Only motion along the arrow changes the width.
- On touch, check the starting outline, working edge and measurement. Tap Cancel drag with another finger. On desktop press Escape. Verify that Cancel leaves Redo available and one Undo reverses an entire completed drag.
- Group two crates 800 units apart on a 1000 × 600 board and press R six times. The first two turns fit. Further 15° turns should leave the crates 800 units apart at 30°. Undo once to get 15°.
- Scale a stock water tank and a crate to 40% in Arrange. Check the minimum size message, try 50%, and round-trip the result through sharing. Verify that components too small to keep their dimensions stay out of the board.

## Part guides

Open a Pressure plate guide. Drop the crate with and without a battery. Follow a related guide and return to the same paused frame with the build steps open. Check Step and Reset with reduced motion. Try the pump drain and laser colour. In Creative, cancel a full preview, then add one and Undo. Check blocked placement on a crowded board. Select an existing pump and add just a tank through Try with. Confirm Help and Properties preserve drafts and puzzle supplies. Run tests/guides.mjs and tests/board-controls.mjs across the shared tablet and keyboard sizes.
