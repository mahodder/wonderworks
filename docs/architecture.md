# Architecture

See [How parts interact](interactions.md) for the part families, collision and power rules, worked examples and tests for future additions.
Keep editable parts serializable. Build a disposable Matter world on Play. Render in logical coordinates independent of pixel density.

## Source map

- registry.ts derives PartKey from the catalog. Capability lists are checked against those keys. Set sendsPower for wire sources, takesPower for destinations and labArtwork for the lab renderer. The legacy inputs and outputs aliases remain available. board.ts returns logical dimensions for a saved orientation.
- main.ts owns navigation, modal actions, keyboard dispatch, the frame clock and transitions between edit, running and paused states. pointer.ts handles gestures through shared editor state. editor.ts computes copy, stamp and delete results using subset. commitEdit records history and persists changes. builder.ts provides bounds, local coordinates, manipulation handles and history.
- world.ts builds bodies in order and removes bodies and constraints. physics.ts creates a Run with its own parts, bodies, constraints, collision listeners and interaction sets. levels.ts holds setup data, available stock and win predicates.
- art.ts draws local part illustrations and thumbnails. render.ts handles the screen transform, grid, ghost and selection overlays. icons.ts and style.css define controls. audio.ts synthesizes effects after user interaction.
- storage.ts stores version 1 JSON at wonderworks.v1 with settings, stars, drafts and named snapshots. Each design includes title, level, parts and an optional portrait flag. An absent flag means landscape. commitLibrary publishes proposed galleries and component lists only after a successful write. Quota retries discard the oldest extra draft first. An unsaved draft stays in memory with a visible warning until persistence succeeds. No schema migration is required.
- package.mjs inlines Vite scripts, styles and external stylesheet assets for file launch and generates a scoped service worker and two zip archives. Keep fonts and the menu cover below Vite's inline limit while emitting the ten 4K workshop WebPs as separate precached files in the web build. The worker preloads the static app and workshop scenes, versions caches by content and cleans earlier caches for its own scope on activation.

## Profiles and gallery

storage.ts reads and writes the original v1 keys through a storage interface. player() stages a new name, writes the list and then activates the target. An activation failure leaves the saved name selectable and the previous player active. Invalid indexes fall back to player zero on startup. Malformed name lists and occupied orphan slots block new names to preserve existing data. No migration runs.

gallery.ts applies actions to full-list indices. gallery-view.ts escapes titles and folder names and filters rows without reindexing. main.ts owns dialog transitions and commits valid candidates through commitLibrary.

## Sharing and remixing

inventions.ts builds a creative copy with subset(), keeping the board, physical pins, groups and internal links. It clears editor locks and leaves puzzle rules, challenge state and gallery fields on the original. Component insertion offsets the local endpoints once in stampBlock(). Reusing a project on a smaller board may scale it down. The project stays at version 1. Two optional fields are cover (a palette key and whole-board flag) and remixOf (the immediate source title, up to 50 characters). Missing or invalid choices use Lagoon and fit the parts. There is no image data, external resource, player identity or nested design history in these fields. Older readers may omit them. No migration runs.

invention-view.ts draws the thumbnail from editable parts, cables and board dimensions without starting a simulation. It decodes before showing import actions. Closing the preview leaves the gallery and draft untouched. Late file reads cannot replace a newer choice. Keep original & remix commits the received snapshot before opening the editable draft. If that write fails the preview remains available. Saving a named copy publishes the gallery and active draft together. The existing size and link limits still apply.

## Discovery Book

discoveries.ts defines thirty-seven stable page IDs, fresh starters and success tests. main.ts tracks the active page only during its session. Tests read the live run, including a bell first triggered by a wire or a recombined ray received at a white sensor. Discovery pages use normal gravity, leave the tray unrestricted and keep running after success. Rewind clears the on-screen message and preserves earned stamps.

The optional discoveries array in the v1 profile stores only earned keys. Missing or malformed lists default to empty. A failed write leaves the published list untouched and shows an unsaved notice. Drafts, saved designs and WW1 exports have no progress or goal data. Resuming a draft opens free play. No manual migration is needed.

## Chain reactions

The run owns broken crates, temporary wooden pieces, wet countdowns and pending relays. materials.ts creates wooden pieces under the shared debris limit. interactions.ts applies jet forces. actions.ts schedules each relay at a simulation tick. A paused copy keeps the surviving parts through subset() and starts with fresh timers. No new save fields are required.

## Content and editing

levels.ts combines initial, campaign and lab puzzles in stable order. Each Puzzle carries its hint. machines-examples.ts holds playable examples. examples.ts holds guide pairings. The registry exports opticalBounds for inspector sliders and portable import clamps.

workshop-help.ts supplies the shared How to play topics. main.ts puts the current goal or experiment first and shows the bell activity only in an empty free build. Puzzle help omits multi-selection and saving.

example-view.ts leads with Robot patrol and One-tap band at indices 31 and 32, followed by Milo at 25, Heavy lifting at 26, Candle rescue at 27 and Rainbow mystery at 28. Earlier examples keep their indices. example-prompts.ts maps the other machine titles to How to play prompts. Keep titles unique and update the prompt key when renaming a machine. Hide the prompt if the starting parts no longer match. main.ts tracks the experiment only for the current session. Drafts, saved copies and WW1 files carry the ordinary editable design. No migration is needed.

machine-hints.ts reads one suggestion from the live Run. Motor states reference their drive group. The air jet records the part shielding the wick, and the basket records a nearby downward miss. A seek reconstructs these observations with the simulation. hint-view.ts checks at intervals of 12 ticks during playback and on paused updates. Changing the run or cause closes the suggestion. render.ts draws its marker in board coordinates while the panel is open. The winch shortcut resets before opening ordinary Properties and is unavailable for paused copies, puzzles, challenges and protected parts.

pointer.ts captures an undo snapshot on the first editing movement beyond the drag threshold. Cancellation restores that snapshot. edit-geometry.ts computes grip positions in CSS pixels for both hit testing and drawing. edit-overlay.ts draws the starting outline and the measurement beside the touch loupe. Movement and rotation proposals use the original group pose. builder.ts checks fitsBoard without moving parts. graph.ts has no Matter dependency.

## Switched power

logic.ts keeps the mechanical state of a Toggle or Button in Circuit.closed. registry.ts classifies a wire by its sender. Power in electric.ts resolves source routes, computes demand upstream, then supplies terminal voltage and branch current downstream. Charging inputs and storage outputs use distinct nodes. The optical pass supplies light for the next tick. The renderer uses the resulting per-wire current flags. Only the Run owns charge. Seeking and cinematic replay reproduce it from the design and input ticks. Starting a new run, including a paused copy, restores the starting charge.

The battery uses delay for seconds at 10 W (default 20), initialCharge for the starting percentage (0–100, default 100) and currentLimit for maximum amps (0.1–10, default 5). The lab cell keeps its strength field. The v1 profile, WW1 format, part identifiers, import limits and subset mapping are unchanged. All designs follow the same rules. A signal-only wired bulb or motor needs an additional supply. The Connect parts repair in graph.ts reroutes the chosen direct feed. If exactly two loose controls have one output each to the same device, a second option connects both in series. Other links stay intact. Avoid rewiring saved or locked parts automatically.

wind.ts owns the Wind turbine’s collision geometry and per-run rotors. electric.ts samples their voltage, then the wind step accounts for delivered power and airflow. Animation and sound read the same motion. The stable windturbine key uses normal wire links and part settings. No new project fields or migration are required.

## Program board

The controller part stores only a program with a boolean loop flag and one to eight steps. Each step has an action (go, back or wait) and an until value (signal or 0.1–30 seconds in tenths). share.ts uses readProgram in program.ts to validate these fields and discard extras. A missing program gets a fresh starter. Existing version 1 projects and profiles need no migration. Opening a project with this new part requires a build that knows the controller key.

program-view.ts edits a private draft. Apply records one history change. Editing via the first live board’s step display restarts the run on Apply. The display is read-only in protected runs. Each board also shows its own step on the canvas. Circuit owns a ProgramRun per board with the step, elapsed ticks and high inputs. Direction and power use the same previous tick. Replaying inputs rebuilds this state. Paused copies start the steps again. All endpoints belong to ordinary wires, so subset() handles deletion, copying and component reuse.

## Advanced systems

- assembly.ts contains selection state, hit testing, compatibility prompts and guides. graph.ts handles graph remapping, rotations, translations and endpoint compatibility. connections.ts handles Matter constraints and drive transmission. Part.links stores directed references into the current parts array. Use subset to reindex surviving endpoints when copying or filtering.
- inspector.ts and guidance.ts supply conditional property controls, tips and the wiring lesson. advanced-art.ts draws the additional toys and cables. animation.ts uses simulation time for effects. sprites.ts caches up to 72 artwork variants. Sensors, lasers, splitters and receivers qualify at 24 parts, eligible balls and building pieces at 40. Receiver apertures draw live while moving. Beams and animated overlays stay live.
- Motion detectors share a list of movable, present parts for one logic tick. The editor reuses tray buttons while the category, collapsed state, selected tool, visible keys and stock stay unchanged.
- Run owns a Circuit, Fields and Machines. logic.ts samples the previous signal tick before physics. machines.ts constructs tracks and manages drops, grabs and autonomous toys. effects.ts handles volumes, transports and powered movement. replay.ts stores input transitions by tick. challenges.ts evaluates records separately from puzzle predicates.
- storage.ts reads the old default key with additive defaults. New players use wonderworks.v1.N with a separate names list and current index. Optional per-part attributes and links are absent in old designs. No destructive migration runs.
- share.ts exports version 1 JSON or base64 UTF-8 with WW1- prefix. The reader checks types, registry keys, dimensions, colors and endpoints before offering a preview. The player can open the original, remix it or reuse its parts. Files and codes are bounded at four million input characters and 5000 parts. Files also have a four million byte picker limit. Do not use imported text as HTML.

## Builder and solver polish

catalogue.ts builds the search and favorites dialog. adjust-strip.ts binds the temporary controls to selection.adjust. adjust.ts calculates board-space pivots, constrained translations and anchored sizes. Anchors refer to the part’s local axes. Turn can also use the mean of group centres. Explicit pivots reject moves through walls. The quick turn still fits the group together. History records the whole hold on release. No profile or project migration is needed.

placement.ts computes preview and drag alignment from raw coordinates and scales oversized reusable components to fit the destination board. integration.ts handles the Matter time subdivisions and immersion. motion.ts captures and restores motion and records bounded trails for up to 32 round parts.

The same wonderworks.v1 keys remain in use. Older records receive empty favorites, an empty older-drafts list and disabled trails. The previous field remains the latest recovery copy, and older holds up to four others. Storage quota pressure discards the oldest extra backups first. Optional motion on a part stores x and y velocity and spin. Shared files validate finite motion values and clamp extreme velocities on import.

## Action parts

actions.ts owns temporary Matter bodies, pulse edges, hatch state changes, rope removal, ray intersections and visual progress for each Run. connections.ts registers rope constraints by their cloned Link object. Removing a rope changes only the run graph. action-art.ts paints the common thumbnails and the live state. Render temporary bouncing toys separately so part indices stay stable.

Existing wonderworks.v1 profiles and WW1 files require no migration. Cage open is an optional boolean defaulting to false. Paused copies retain opened cages and exclude cut ropes. Pulse history, active strokes, temporary balls, launch state and countdowns are transient. Older releases cannot import unknown part kinds.

## Living machines

precision.ts owns endpoint geometry, rope display paths, arrangements and copied patterns. preview.ts runs a disposable preview world. chain.ts stores intermediate bodies by run-link identity. timeline.ts reconstructs a paused frame from the original design and a copy of recorded events. It yields during long seeks and discards obsolete results. clips.ts records a canvas stream without capturing the microphone or screen.

campaign.ts adds levels 14–50 after the existing stable indices. custom.ts validates puzzle metadata and builds win predicates locally. The reserved level -2 denotes active custom play. The editor stores the unlocked setup and locks a temporary copy when testing. Custom rules never include executable code.

The default profile and portable version remain unchanged. The new optional fields are puzzle on Design, favorite and folder on a named Save, and length and tension on rope or coil links. Unknown fields on imported rules are discarded. Stock is checked against registry keys, with 1–100 units per selected type. The part bonus is 1–100 and the time bonus 1–120 seconds. The new chain link requires an updated reader. Old builds may treat custom puzzles as free builds or reject unfamiliar keys. No user migration is required.

## Precision workshop

In Select multiple, pointer.ts waits for release before toggling a member or adding the centres inside a box. A drag uses the existing move transaction and the first selected member as the reference. Group scope is temporary. arrangement.ts uses the rotated bounds of each assembly for alignment, then translates its members by one shared offset. The preview checks each transformed copy against earlier sets and the original board. layout-preview.ts draws these copies and connection warnings without changing the editable graph. No new save fields are required.

layout-view.ts uses the same proposal for the thumbnail and the edit. It keeps the original indices, works on copies of the selected pieces and commits through one history entry. builder.ts supplies the same rotated half extents for board bounds, placement, arrangement and thumbnail outlines. builder.ts fitTogether checks the entire proposed footprint and applies one shared offset, or rejects a turn that would distort the group. Group scaling and component insertion use portableSize with the same part minima and round limits as import. Existing saves need no migration. precision.ts spaces clear gaps inside the selected span. It rejects negative gaps, protected moves and off-board results as a whole. Repeated sets use subset() and one distinct group per copy. Repeat limits complete sets to the existing 5,000-part import ceiling.

graph.ts pairOptions checks both connection directions through possible(). It starts a winding rope at the winch or pulley and suppresses duplicate links. assembly.ts labels the choices. Both the pair shortcut and socket controls use the existing connect operation. Keyboard selection extends by unlocked groups. Project keys and versions stay unchanged.

drives.ts builds signed gear and belt groups for both editor arrows and the simulation. New drive links store belt as open or crossed. Absent belt means direct 1∶1, including older v1 saves. Cranks use existing normalized rod from and end fields. A tap creates a 0.75 motor offset, while omitted offsets still mean centre. No migration is required.

sockets.ts defines normalized positions along a part's major axis, world anchors, hit snapping and group transforms. drafting.ts renders the blueprint and socket controls. materials.ts manages short-lived fragments, droplets, force samples and water-wheel contact. finish.ts draws gears, wheel paddles, surfaces and diagnostics. The chain solver also handles flexible rope. Level and example IDs are append-only.

Saves retain version 1 and existing profile keys. Design.scale defaults to 1 and accepts 1.5 or 2. Numeric entries in History undo board sizes alongside part snapshots. Part torque, accel and rolling, and Link from, end, damping and flex, are optional. Unspecified sockets retain the previous hinge midpoint or center attachment. Absent flex keeps the direct rope. Recent and blueprint use per-profile defaults. Thumbnails, motion previews, imports, puzzles and replays use the design's board scale. Older readers can lose larger coordinates or new attributes. No destructive migration runs.

## Cinematic replay

cinema.ts runs a separate Screening from the starting parts, gravity, board, recorded events and furthest tick. The Director samples the world every four ticks and eases the shot each tick. Slow highlights change the wall time per step. Physics still advances at 120 ticks per simulated second. theatre.ts owns controls, rendering and audio while main.ts suspends the editor loop. render.ts takes an optional shot and keeps the editor camera intact. Never invoke score, discovery, stock or save hooks in Screening.

clips.ts composites the local workshop and canvas. Only the theatre passes recordMix, which connects the game compressor to a temporary MediaStream destination. Release its tracks after recording. No project or profile migration is needed.

## Sound and illustration

The shared toy renderer delegates seven parts to toys.ts. Run holds temporary wheel travel and xylophone strike state. Animated parts bypass the static sprite cache. timbres.ts renders reusable mono waveforms at 24 kHz. audio.ts caches the buffers, pans machine events with the current viewport and routes machine, interface, music and ambience gains through a compressor. A short filtered reflection follows the workshop. Cooldowns and voice limits reserve capacity for instruments, which also lower the score temporarily. score.ts schedules three 16-bar pieces and independently timed incidental sounds. Keep the ten room entries in animation.ts environment order.

Run sound callbacks supply a key, power, optional world x and optional mass. A mass identifies a material contact so bumping a cannon cannot play its firing cue. motion-audio.ts reads contacts, active signals and transient animation levels about 15 times per second. The strongest source in each movement family controls one loop. Pausing, opening a dialog or resetting fades movement. Ambience uses its own loop even when a machine uses the same sample. Random variation lives in the audio renderer and never changes replay state.

accents.ts rotates five strike variations, tracks short chains across the board and supplies ten stereo responses to score.ts. The chain phrase uses the music channel and resets when playback stops. Character cues use transitions in living.ts. Motion layers use gear rotation, drum speed, load and rope movement. These cues and the preview buttons share the machine channel.

Profiles keep the wonderworks.v1 keys. On read, missing interfaceVolume inherits volume and a three-entry unmute array gains the original effects level as its fourth entry. Normal profile saves persist this additive change. WW1 files, draft designs, part keys and import limits are unchanged.

## Part reference

workshop.css and workshop-icons.ts style the main controls. catalogue.ts keeps filter buttons in place during search. shelf-preview.ts uses the isolated Properties sample scene for the focused or hovered card and stops on scroll, removal, timeout or reduced motion. editor-fx.ts compares geometry for Undo and Redo and keeps up to twelve paint-only copies for the short return animation. Camera easing ends after acquiring the Follow target. The profile, project and replay formats are unchanged.

guidance.ts and examples.ts supply each part’s tips and two pairings. part-selection.ts ranks extra ideas for the board and part-guide.ts. A second native dialog keeps the library or inspector mounted. Its history stores expanded sections, focus, scroll, experiment variant and tick. guide-scenes.ts owns the working examples. guide-demo.ts reconstructs only the visible experiment in a silent Run with its own clock, independent of goals, recording and saves.

main.ts supplies placement callbacks by entry point. guide-board.ts reads links and proposes a clear footprint for a full example. subset remaps internal links at the destination offset. The preview uses the proposed board and confirmation applies that group in one history entry. No save schema changes.

## Phase 7B

living.ts updates pose and sound cues from simulation ticks. creatures.ts draws the four animals. swirl.ts draws the balloon and black hole. The renderer shares these drawings with thumbnails and previews. black-hole.ts samples possible crossings after portal transfer, applies forces before integration and collects objects after the solver. Keep part indices stable by using Run.gone. Reuse world constraint cleanup for removed parts. The usual strength and diameter fields round-trip through WW1. No migration is needed for existing designs.

BlackHoles receives the current board dimensions from Run. It cancels ambient gravity on free holes before integration and bounds their positions before collection. The laser tracer in optics.ts compares field and core entry distances from black-hole.ts with solid intersections. Actions.beams stores the current world-space paths for drawBeams in art.ts. The board and preview use the same vertices as the physics tests. Only active lasers have paths. The lit set is cleared every tick and drives a highlight without triggering a capture sound. Existing saves require no migration.

## Phase 8

Each Run owns a Science instance. Set barrier masks after circuit evaluation, trace lasers during Actions, apply planetary forces before integration, then test swept wormhole crossings after black hole capture. BlackHoles delegates matched exits to Science.eject. Arrival tracking belongs to the run. No transport writes to the editable graph.

optics.ts traces bounded branches. Actions.rays supplies the renderer and target logic with the same vertices and band. Actions.beams retains the first segment for existing consumers. science-art.ts draws parts for the board, tray, guides and thumbnails.

Version 1 designs keep the existing storage namespace. Optional band values 0–2 represent RGB and 3 is white for lasers and colour sensors. New lasers explicitly store band 3. A missing band still means red for legacy machines and default sensors. Channel is an integer 1–8 with default 1. Planet assist defaults to true. Lens reuses reverse. Imports validate these settings in share.ts. Existing graph endpoints, puzzle numbers and example indices are unchanged.

## Board controls

board-controls.ts builds the header and timeline for every editor. main.ts supplies the current goal, stock rules and paused copy permissions and owns Play, seek, history and restart. board-controls.css uses fixed widths for the two primary actions. render.ts reports the unused vertical margin of the fitted scenery. Toolbar placement never changes world coordinates or zoom.

Reset ends a run and returns to the current construction, including an edited paused copy. Restore original exits the copy and restores its prior history. Start over asks before reopening the initial level or imported customStart. Opening More or Goal leaves the clock alone. Closing one with Escape consumes that key before reset handling. No changes to wonderworks.v1 or WW1 are needed.

## Fitted Creative boards

Version 1 designs optionally store frame, the width/height ratio of the usable editor surface with the tray open, bounded to 0.4–2.5. Missing or invalid values use the original portrait and scale rules. No migration runs on load. The frame determines dimensions before the size multiplier. History keeps shape and scale changes separately. Use miniView for both thumbnail and path transforms. The timelineHidden preference belongs to the local profile and defaults to false.

boardLayout in board.ts fits the camera to every world, including fixed puzzles, challenges, examples and legacy saves without a frame. The 4K artwork has a 3226 × 2000 interior centred between the rails. Pan limits use the same interior as rendering. The view may crop the outer cabinets or leave margins to preserve the world aspect ratio. Fitting changes only the view and keeps puzzle and challenge coordinates fixed. A ResizeObserver updates the shape only for a pristine new board with the tray open and no undo or redo entries. Opening a saved machine never changes its boundaries.

Science.prepare rebuilds the active wormhole routes after circuit evaluation. Optical and mechanical transfers share those routes and Science.outlet for white hole selection and heading. The laser tracer starts a separate segment at the outlet so there is no rendered line or collision across the jump. The blackhole key and version 1 saves are unchanged by the move to Science.

prism.ts defines base direction, matching and colour-specific deviations. optics.ts groups each white split as three siblings. Their next intersections are resolved together before deciding whether to emit a single white ray. This keeps independent sources separate and retains the shortest remaining travel budget. Existing designs load unchanged. Older optical machines may require a white source and target adjustments.

## Phase 9 labs

The registry exports labParts for illustration dispatch in lab-art.ts. light.ts provides optical geometry for optics.ts. beam-preview.ts caches a disposable run keyed by board geometry and part data. It advances three circuit samples and traces light without stepping the physical world. electric.ts updates Power after the digital circuit and before actions. Charge, meter values, fuse state and orbit counters belong to the run.

The v1 profile and WW1 format retain their existing keys. Optional intensity, beamWidth, split and polar values are validated on import. Missing values use registry defaults. The local beamPreview preference defaults on. Campaign additions in lab-levels.ts append to the existing 50 levels and preserve progress indices.

## Contact and motion update

Run samples prior contacts before logic. The moving plunger cap in actions.ts contributes to circuit pulses. interactions.ts handles powered contact, jets and magnetic pairs. water.ts computes displacement and temporary vessel mass. materials.ts computes impact speed, restitution and rolling losses. Direct ropes test extension before each solver pass. Axles return to their centres after each substep.

The v1 profile and WW1 format are unchanged. New spring parts explicitly store powered false. True and absent both select the earlier launch boost. Import preserves false. Older clients ignore the new setting and boost every trampoline. Water fill, cap position, adhesion and impact animation are transient. Paused copies restart those effects. Existing layouts can run differently under the updated physics. Replay is deterministic within the current engine.

The shared toy renderer calls workshop-art.ts for the plank, beam, marble, basketball, trampoline, conveyor, air jet, motor, toggle and light bulb. Fixed paths are reused. Long parts repeat their hardware along the surface. Animation reads the existing power, time and compression inputs. No save migration is needed.

palette.ts shares enamel, metal, fasteners and drawing primitives across the library. Only pass fixed path strings to its path cache. material-art.ts draws balls and building supplies, machine-art.ts draws mechanisms, and advanced-art.ts draws fields, utility parts, logic modules and cables. Animated mechanisms, animals, instruments and optics use the existing render inputs. The new artwork requires no profile or project migration.

## Part animation

title.ts mounts a decorative canvas over the original cover while the menu is visible. title-art.ts samples an eight-second loop in illustration coordinates. style.css selects one full-frame 4K WebP per environment. workshop-worlds.ts paints the animated details in animation.ts order using the frame dimensions before camera transforms. Each scene uses the current run tick or zero in Edit and reduced motion. scenery-art.ts holds shared drawing primitives. These layers have no bodies, input targets on the board or saved state. No project migration is required.

Run creates a PartAnimation instance for each playthrough. It samples contacts, power transitions, rotation and firing events at 120 Hz. part-animation.ts retains bounded water spray, impact timing and integrated belt and fan travel. The cat uses its existing living pose. The renderer reads these values for the board and run thumbnails. The editable design, collision geometry and saved motion format are unchanged. No save migration is needed. tests/part-animation.ts exercises impact direction, replay, power changes, spray lifetime and event timing.

The remaining parts use the same per-run animation map. Local contact points come from the collision manifold, and optical highlights use the actual ray endpoint and band. Circuit elapsed ticks, count changes, meter readings, joint travel and angular velocity drive the moving details. The renderer supplies these values to the artwork and draws short-lived accents in motion-details.ts. Removed parts can still leave a short burst through burst-art.ts. The state is rebuilt on replay and excluded from saved projects. Large boards transform cached ball illustrations during impacts and paint the contact details separately. Build parts with active contacts bypass the cache for 48 ticks so individual segments can move.

lighting.ts samples bulb heat, lit candles, exhaust, burst ages and traced ray paths. The board paints halos behind parts, reflections in part order and a faint tint before foreground cables and diagnostics. Returning beams share nearby spots. PartAnimation retains up to 24 distinct contact accents per part per tick. Light has no collision, sensor or save state. Tests in tests/lighting.ts and tests/part-animation.ts cover source lifetimes, placement and simultaneous contacts.

impact-art.ts keeps at most 32 world-space impacts for 56 ticks. Materials passes the contact point, normal and approach speed once per collision start. WaterArt uses the previous depth for entry and exit spray. burst-art.ts paints smoke, splinters and rings around existing burst events. Decorative particles never enter the solver. link-art.ts follows the actual wire curve, source activation tick and drive angle. Wire arrows show direction and receiver rays mark the actual rising edge. Neither changes signal timing.

Machines records the pursuit target and last toy jump during normal simulation. Living derives gaze, turns, water entry, calls and blocked movement from those events and body contacts. creatures.ts and toys.ts read the resulting poses. The board omits the animated accents in reduced motion. Replay rebuilds these temporary values. No profile or project migration is needed. See tests/interaction-effects.ts and tests/personality.ts.

## Motor stop settings

Motor stopMode is optional in v1 profiles and WW1 projects. Missing or unrecognised values use brake. Other options are coast and lock. No migration is required. Each Run owns its Motors readings and locked angles. The solver records mechanical causes, then motor.ts samples motion after integration. Reset and timeline reconstruction rebuild these readings.

## Winch projects

Each Run owns the drum angle, wound length, live rope references and status in winch.ts. The solver updates only the run’s link lengths. A fixed housing accepts incoming drive links without fixing the shaft. The optional winch fields spool (10–60), minRope and maxRope (1–3200) stay in v1 and WW1. Missing fields use 40, 1 and 3200 respectively. Reversed limits are sorted. No migration is required. Construction crane is appended at example index 24.

## Board presentation

depth.ts caches up to 96 small paint masks, with a single ellipse for round parts on dense boards. The renderer draws the shadows behind cables and artwork. atmosphere.ts derives workshop details from the run clock. PartAnimation owns WaterArt, which samples bodies, pellets and pump drops after integration. Each pool retains up to 20 local disturbances for 96 ticks. The rear water surface and foreground crests use the same wave records. These visual samples never feed back into the solver.

editor-fx.ts keeps up to 12 temporary marks separate from selection and history. The editor repaints while a mark is pending and clears marks on reset, cancellation and undo. No profile, import or project migration is required.

## Water Works

water-links.ts defines ports and curves for both the editor and run. Version 1 and WW1 keep directed tube, hose and overflow links in Part.links. Each inlet takes one line. Import checks fitting types, capacity and cycles. Tap reverse means start closed. Strength defaults to 1 for tap flow (0.1–1) and nozzle speed (0.1–2). Existing projects require no migration. Older readers need updating to open new parts and links.

Run owns Plumbing. Each tick it advances previous trips, catches drops and samples active pumps. Recording replays tap presses. Reset and paused copies restart the flow. subset handles all endpoints. water-workshop.ts appends puzzles 71–75 and examples 35–37 (zero-based example indices).

Run also owns Reservoirs. It accepts tube arrivals and collects free drops once, updates stored amounts, mass and tipping cycles, then supplies filled regions to buoyancy, swimmers and water-sensitive toys. The waterline calculation in water.ts is shared with reservoir-art.ts. water-storage.ts adds levels 76–80, example indices 38–41 and four Discovery Book pages.

Version 1 stores only the design. Optional initialWater is a percentage, open defaults to false and drainRate defaults to 15 drops per second (1–30). Each tank or basin allows one bottom connection and one overflow. Existing Water areas keep their fixed level and buckets start empty by default. No profile or save migration is needed. Reset and paused copies start from the configured water amount. A paused copy returns a tipping bucket to its resting angle. Replay reconstructs drain taps and spills.

## Water controls

Run owns WaterControls. After Circuit.tick, probes sample water and Auto-fill checks the direct destination and drops in flight. Power.tick gates the supply before balancing loads. WaterControls.record tracks starts and alarms for goals. Plumbing then advances the drops. Sensors use the same waterline as reservoir-art.ts. water-lab.ts appends levels 81–85, examples 42–45 (zero-based) and four stable Discovery IDs.

Version 1 and WW1 keep the existing wire, tube and hose endpoints. The new keys are watercontact and levelsensor. The sensor uses reverse for low-water mode. Optional pump fields autoFill, startAt and stopAt default to false, 35 and 75. Import keeps at least five percentage points between limits, with stopAt taking priority. Old pumps still run as before. No migration is needed. Wet timers, alarms and pump cycles are local to each Run and are rebuilt by replay.

## Hydraulics

Run owns Hydraulics. Plumbing carries the source height and pump pressure with each drop. On arrival a gauge records a reading and passes the drop on. A motor emits a free drop underneath. A fixed cylinder moves a separate Matter plate in world space. The base and its tube socket stay put. Hydraulics advances after plumbing and before the existing drive solver. hydraulic-art.ts draws the plate from its travel and the gauge from tenths of a pressure unit. hydraulic-lab.ts appends puzzles 86–90, example indices 46–49 and four Discovery pages.

The stable keys are gauge, ram, hydrolift and watermotor. V1 and WW1 keep tube, hose and drive endpoints. Pump strength is still the existing multiplier. Optional cylinder fields area (0.5–3) and stroke (40–320) default to 1 and 150 for pistons or 200 for lifts. Water motor reverse changes direction. Old Piston and Elevator designs need no migration. Live pressure, fluid in transit and moving plates restart on Reset or a paused copy. Replay reconstructs the original flow from the design and input log.

## Air Works

Run owns Air. The power pass feeds compressors. Air transfers between nodes before actions and shares mechanical plates and shafts with Hydraulics. Water links and air links use the same direction, cycle, socket and subset rules. Only water links enter Plumbing. The portable air link uses type `air`. V1 and WW1 keep existing keys and need no migration. Starting air uses initialAir (0–100, default 0). The launcher and pressure switch use threshold (10–90, default 60). Valve, motor and switch use reverse. Compressor speed uses strength. Reset and paused copies start with design settings. Recording replays valve and vent taps. air-lab.ts appends puzzles 91–100 and examples 50–57.

## Factory Works

Run owns Factory. The world supplies sensor bodies for reader, diverter, stamper and dispatch. Ordinary parcel parts participate in the editable graph. Feeders generate temporary bodies with run-only labels. Factory visits each station before physics, working in local coordinates. Circuit samples signals on the next tick. The existing wire graph and subset rules apply. Custom goal dispatch checks a positive delivery count at every original bin. factory-lab.ts appends puzzles 101–110 and examples 59–66.

V1 and WW1 keep the existing profile, keys and limits. Optional route selects red circle (0) or blue diamond (1). Value 2 means alternate on a feeder or either on a bin. Optional batchSize is 1–20, default 3. Feeder delay defaults to one second. Reverse selects Start right or Stop on signal. No existing design needs migration. Reset clears generated parcels, counters and pulses. Replay includes diverter taps. Paused copies keep editable parts and exclude temporary bodies.

## Interaction goals

All built-in, saved and imported puzzles use the current goal checks. No compatibility flag or data conversion is needed. The original wonderworks.v1 storage, WW1 version, part keys, stocks, stars and earned Discovery IDs stay intact. An existing solution may need more water, a real impact or a different signal route. Import previews warn about unsupported non-fluid connection directions without deleting them.

A Run records the input sources that first rang each bell, independent bin signals counted by a Batch counter, parcels scanned on their own route and deliveries of boxes actually changed by a press. The Air lift uses contact with the plate and displacement from a crate’s own start. Venting compares the balloon’s pressure just before the tap. Preview and Play sample controls, levels, pressure, doors and fields on separate runs. The preview does not move the construction.

Sky high measures the span of stacked, movable blocks. A lower block must support the next one for three seconds. A shelf provides support without adding height. Independent stacks have independent hold times.

The optional `heatVent` property is saved only for an inflatable balloon with the option on. Missing or invalid values leave it off. The heat timer, open portal order, steam limits and each travelling drop’s reserved turns belong to the running simulation. The same controls and events reproduce them during replay. Existing machines keep their part keys, example indices and storage format.

## Part selection

part-search.ts supplies category names, order and membership for the tray, Find, Part guides and puzzle supply picker. Match exact category names in tray order and rank other queries by name, aliases and collection keywords. Restrict results, counts and suggestions to the supplied keys. Opening Find uses the current tray category. Choosing a result updates the tray, while closing without choosing leaves the tray alone. No save changes are needed. catalogue.ts owns Find and quick-tray.ts handles paging. Keep search state, hit points and pending partner choices local to the editor. part-selection.ts supplies overlap and partner choices. Confirm links through the existing pair menu. supplies.ts filters the author’s stock rows without discarding hidden quantities.

## Connection editing

graph.ts checks directed and undirected duplicates, existing inlets, permitted sources and endpoint moves. A locked puzzle starter may still receive a legal link. Moving an endpoint tests a temporary graph with the original edge removed and commits once through the editor history. New ropes prefer the winding end. Saved tethers are never converted on load. The v1 format and stable part keys are unchanged.

assembly.ts owns the transient picker. connect-ui.ts ranks pair choices and supplies inspector controls. link-path.ts follows the visible paths for selection and highlighting. trace.ts walks incoming and outgoing paths separately with cycle protection. The live panel reads the current Run and rebuilds its references after seeking. Close Trace to return taps to the simulation.

## Properties

properties.ts keeps a draft while the editor is open. property-groups.ts arranges the controls from inspector.ts. property-draft.ts copies the selected group and applies changed fields. property-links.ts copies link owners as needed and checks edit permission at the source. Preview motion and Arrange use the same proposed parts. Applying a layout includes the draft in that edit.

property-preview.ts runs an isolated example or a disposable Run of the proposed board with the current dimensions and gravity. My machine starts paused above 120 parts. Manual steps and playback share the same physics. No scoring, profile writes, history or audio run in the preview. The stored project and wonderworks.v1 profile need no migration.
