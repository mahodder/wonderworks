# Design

## Sharing an invention

Let the child see the name and picture that will travel with the project. Default to a close view of the parts and offer a whole-board view. Show a star on the selected colour. Draw from the editable design so playback cannot change the picture. Preview an incoming design before switching boards. Make it clear which action plays a puzzle and which creates an editable copy. Keep the original title visible on a remix. A component can be collected without leaving the current draft.

## Building together

In Select multiple, keep the count and Done visible. Tapping toggles a member. Dragging a selected part moves the whole selection. Draw a box only in this mode. In Repeat, keep the preview steady while steering the second copy. Number the sets from one, show intentional overlaps without blocking them and distinguish inside-wall counts from link warnings.

When two parts are selected, offer **Connect pair** with named endpoints and show the direction of a wire or drive belt. Keep the original single-part socket controls. Show the whole board in **Arrange & repeat** with mint outlines around the selection. Let children switch tools without changing their machine. Explain how to fix an impossible layout before they press Apply. Space the edges or the centres independently. Show the preview beside the controls on short landscape screens.

## Discovery pages

Offer every page immediately. Give puzzle cards readable goals, accessible star counts and direct access to every chapter. Keep progress visible as cards scroll. On success, show which targets were met even when the player has reduced motion enabled. Give each one a concrete goal and an optional clue in How to play. A stamp explains what happened while the machine keeps running. Mark earned pages with words, colour and a star. Keep the book accessible from Home and Invention Challenges.

In Invention Challenges, ask a short question about what the player can change or measure. Explain what counts towards the score in How to play. Keep the first experiment behind Show me a hint so players can try their own ideas first.

## Who plays

WonderWorks is for gifted children aged 8–14 using tablets, Chromebooks or PCs. Keep touch, trackpad, mouse and keyboard paths available. Let players try a working toy right away, change one thing, observe the result and undo it. Keep accurate terminology alongside everyday language. Make precise controls available without requiring them for a first experiment. Never gate tools by age.

Lead Example Machines with Robot patrol and One-tap band. Show the step number and action on the Program board. Pair each sensor with a lamp and a different sound so the turning point is visible with sound off. The running step display opens the program without losing the run on cancel. Keep the action, duration and Repeat controls in view before Advanced. Let the rows scroll between the title and Apply on short screens.

Give every Example Machine a short observation or change to try in How to play. For the six featured machines, keep Show me a hint closed until requested. Repeat the question in the idle editor and clear it during selection, placement and Play. The lamp signals that Milo woke even with sound muted. Matching hoists let players compare a working lift with a stalled one on the first run. Each has a bell and a bulb.

During Play, offer one optional hint when the simulation shows a likely obstacle. Let the player decide what counts as success. A windbreak is a good solution for Milo, and a sensor may be waiting for a crate. Keep the machine running and the board at the same scale when the hint opens. Use a steady gold pointer and outline, plain language and a concrete next try. A shortcut can open Properties, leaving the choice of value to the player.

Properties keeps Example or My machine beside a scrolling settings column. In portrait, hide the preview above the settings to make room. The header and footer stay in place. Reduced motion starts paused. Choose a named connection to trace it on the draft machine. A curved arrow restores the opening value. Reset part settings prepares defaults and keeps position, rotation, connections and group. Cancel discards the draft. Escape asks before discarding edits. Apply validates the entire draft and records one edit only if settings changed.

Show cause and effect in place. The laser’s arrows point toward the lens, including when mirrored. Keep the chosen beam colour visible with power off and show a white lens core when firing, even with reduced motion. The powered wire arrow moves from source to target, a taut rope brightens, a compressed spring widens and lines mark a motor under strain. Keep directional arrows still with reduced motion. In Rainbow mystery the live hint names the missing colour and points at its toggle.

Warm wood and brass frame a teal work surface. Let the painted frame mark the walls without adding a tint or outline over the board. Use shared illustrations for tray, ghosts and world. Large controls, direct manipulation and forgiving reset. Never use touch zoom.

Keep the rolling marble, robot gaze and wave aligned with the cover crop. A tap on the face lights the antenna. Use the edges of each workshop for local movement and keep the centre free for building. Scenery stays still in Edit and follows the machine in Play. Blueprint hides the added landmarks. With reduced motion the original menu and still workshop landmarks remain available.

The main menu uses original robot artwork, Fredoka lettering and Nunito body text. Preserve contrast on the shaded side. Maintain clear focus indicators and reduced-motion support. Avoid external font requests.

Fit the visible frame automatically in every gameplay mode. Only an untouched new board follows changes to the editor shape with the tray open. Label the manual boundary change “Resize walls to fit” so children know it can change where a ball lands. Older builds use 600 × 1000 or 1000 × 600 at standard size. Keep render and input scales uniform. The paused timeline overlays the board. Its close button leaves a clock in the header for reopening. Resizing the window fits the existing world without rearranging parts. Keep puzzles in landscape coordinates for consistent goals. Wheel zoom is limited to 1–3×. Panning is clamped to available overflow. Two-finger motion changes translation only.

Use the curved handle for 5° increments, the toolbar for 15° steps and Properties for explicit values. Keep 44-pixel touch targets separate from each other and rope controls. Swap sides near the edge before the drag starts. Freeze the chosen side during the drag. Keep the ↔ arrow aligned with the part. Show the starting outline, a measurement and a magnified working edge on touch. Leave room for Cancel drag. Hide editing controls while physics runs.

Smart Connect accepts either endpoint. Keep the source-first route available for choosing a specific wire and dragging sockets. Number repeated names consistently, use the same connection rules for previews and commits, and keep the compact panel movable. Make blocked routes and existing connections legible before offering mechanical alternatives. Highlight compatible endpoints with green dots and signal wires with blue dashes. Show power wires in gold and use moving arrows only where current flows. Indicate power at receiving controls with lights or motion. Keep group selection separate from physical attachment. Brackets cycle through parts and arrow keys move a selection. Respect reduced-motion preferences for decorative particles. Use the same art functions for thumbnails and live pieces.

Each workshop has its own 3840 × 2160 WebP in src. In environment order these are board, tree, clock, space, toy, laboratory, underwater, candy, jungle and airship. Keep the CSS scene numbers and workshop-worlds.ts in that order. The detailed cabinets occupy the outer 7% on each side. Anchor glows to the painted lights and keep the play area free of prominent decoration. Verify text wrapping, tray access and the top and bottom toolbars in narrow layouts.

Keep the Quick tray compact. Preserve each group’s position and show whole cards at page stops. Swiping must preserve the current selection and any unfinished connection. Offer a named list when several parts share a hit point. Use Find for illustrated search and Details for optional descriptions. Keep the search count and illustrated categories visible above the scrolling cards. Group illustrated filters into Quick access, Collections and Part types. Show a live match count on each button. Keep all three rows above the scrolling cards in portrait and landscape. If nothing matches, offer a specific category, a likely spelling or a way to clear the search. Keep suggestions inside the puzzle’s available supplies. Keep touch placement immediate and use one silent preview at a time. The All tray prioritizes favorites, then a starter selection. Repeat is opt-in for the current part. Display manipulation measurements away from the pointer, and show the Targets list as an alternative to hitting small or overlapping endpoints. Motion trails default off.

The Action shelf also lists the existing balloon. A dashed ring marks the scissors' reach. It turns solid green when a rope crosses it. Keep the preview and the simulation on the same segment test. Directional Action parts follow mirror and flip settings. The cage hatch uses Flip to switch between top and bottom.

Arrange & repeat previews the whole board before committing a single undoable operation. Fit only complete copies. Highlight switch activity, receiver illumination and musical impacts. A touch detail circle follows placement and the contact point during editing while the board scale stays fixed. The timeline is visible only on pause. Respect the player's framing when following a part. The campaign uses chapter headings and optional hints. The custom stock picker scrolls independently of its dialog.

The blueprint uses a 25-unit blue grid with stronger 100-unit divisions. Selected measurements use amber. Drag from gold to green sockets. Keep tap-to-connect and the Targets list available. Orange force arrows and green velocity arrows indicate different quantities. Board choice controls world dimensions without enabling pinch zoom. Ambient light and idle animation respect reduced-motion preferences.

Keep the plunger cap aligned with its moving contact surface, including during replay and reduced motion. Mark powered trampolines with a lightning bolt. Hide decorative rebound compression in reduced motion. A translucent water level shows a flooded vessel’s extra load.

Keep wheel centres and contact points legible at tray size. Use a shared steel, brass and enamel palette with dark edges and cream highlights. Keep circular rims round when the deck is resized. Use the same artwork on Settings sound buttons. Preserve visual feedback for muted players and separate machine, interface, music and ambience preferences. Keep previews on the machine channel. Reveal earned stars at 0.60, 0.83 and 1.06 seconds with their notes. Show them immediately when reduced motion is enabled.

Use enamel controls, brass details and warm paper consistently. Keep a dragged part centred on the pointer and use shadow and scale for lift. Light the socket that will receive the connection. Confirm both ends when it succeeds. Placement, history and reset effects must leave hit areas and saved geometry unchanged. Skip decorative motion for reduced motion users.

Write Part guides as an invitation to experiment. Address the builder directly. Lead with one action or an observation that also works as a short Find description. Use a second sentence to show the effect. For example, “Aim two beams side by side at the hollow face. They meet at a point called the focus.” Keep the science term when the child can see what it means. Prefer short sentences, familiar verbs, British spelling and the exact names in Properties. Use Tap for touch and Press Play to start a run. Give a specific thing to change if the experiment stalls. Keep extra controls in Advanced.

In Puzzle Workshop, put the result on the card and the first thing to try in the optional hint. Use names from the tray, including the type of wire or hose when it matters. Check that every suggested part is available and that the hint leaves starting parts locked. Explain what to watch for during Play. Keep the goal separate from the two independent bonus stars.

Use the same voice in the Discovery Book. Give each page a distinct title and a short goal players can check. Keep the next action in the optional hint. Name the part and the control, including Advanced when needed. Say when to press Play or Reset. Use the stamp to explain the cause of the result in everyday words. Invite another test when it helps, and leave room for other solutions.

Give each library tile separate placement, Info and favorite controls. Keep the player’s search, category, scroll and inspector edits intact while they follow examples. Put the selected part’s picture and instructions before the example buttons. Keep text wrapping on narrow displays. A guide opened through Help or Properties must never arm a new part. Keep the name, close button and placement actions visible while instructions scroll. Start experiments still and restore them paused. Separate reading, partner placement and full example confirmation. Label signal and power by purpose as well as colour.

Use a dotted circle to distinguish black hole reach from the bright central ring. A dim hole signals an inactive input. Animate captures briefly without changing the stored size of parts. Tie walking and waking to simulation state. Freeze decorative movement when reduced motion is requested and retain the functional position of moving mechanisms.

A laser hitting the active core brightens its rim. The dotted pull boundary marks the start of gradual beam bending. Draw the beam along the traced collision path so an eye gets power only when light reaches it.

## Science

Keep the optical surface aligned with the visible glass. Preserve the beam colour through reflections and use the sensor centre to show illumination. Wire controls remain separate from transport channels. Number the white hole and wormhole faces and show the launch direction on the exit. Show planetary range while selected. Keep dropdowns and checkboxes reachable by scrolling Properties on a tablet in either orientation.

Show Black hole, White hole and Wormhole together under Science. Keep the black hole channel number upright and clear of the core. Separate laser segments at each jump so the invisible route never crosses the board visually.

Prism Properties names the vertical flip Invert prism. Show a spectrum on the idle illustration and let the actual rays show through the glass during Play. Use the same four colour choices on lasers and colour sensors.

## Aiming and feedback

Show dashed beam previews in the editor and solid beams during play. Suppress the preview in Blueprint and respect Settings → Preview beams. Keep the board free of extra toolbars. The preview shows initial paths and cannot predict motion or later timed changes. Use the same enamel and brass illustrations in the tray and on the board. Meter needles and numeric readouts, charge bars, fuse breaks and moving wire highlights communicate power state.

## Workshop materials

Use the oak plank and steel beam as references for timber grain, flanges and recessed brass fasteners. The ruby marble has an internal ribbon and the basketball has matte pebbled leather. Keep the trampoline stitching on the contact face and the lightning badge on powered versions only. Conveyor treads and air jet fans move under power. Preserve the toggle's position and O/I markings, the motor's central drive socket and the bulb's visible filament at small sizes.

The remaining library uses the same illustrated materials. The water wheel has wooden paddles and the gear has exposed teeth. A bearing marks the spinner, a hinge marks the trapdoor and an upward arrow marks the elevator. Read the pressure plate at its tread, the counter at its digit windows and the xylophone at its C–B note labels. Keep force diagrams translucent and preserve the open sides of the bucket, pipe and basket. Fit individual tray images to the rotated part bounds so angled ramps and optics remain visible.

## Board controls

On an empty Creative board, start How to play with a marble and a bell. Keep shared instructions in short topics that players can open one at a time. Lead with the current task in other modes. Keep free building and sharing instructions out of puzzles. Use the names printed on the controls, and give one change to try when a machine stalls.

Keep Reset immediately beside Pause or Resume at the top right. Changes to the title, tip, goal, visible tools or timeline must leave both targets in place. Label these buttons in both tablet orientations. The separate Start over eraser asks before removing additions to a puzzle. Keep the safe choice first.

Name a control on the board in the Play tip. Keep the flow and sorting tips in guided machines and leave the other experiments free of extra prompts. Use header space for short tips and the wood outside a wide board for tools when space permits. Keep Duplicate, Properties and Connect parts labeled wherever allowed. The optional Goal panel shows the task without giving away hints. Puzzle goals also show both bonus targets.

While paused show the Paused label and both step directions beside the time slider. Keep the strip clear of active program controls, scores and hints. When hidden, expose the timeline and step controls in More. Keep the same play area when opening and closing controls.

## Watching a run

Keep the normal Replay button and manual camera available. Offer cinematic replay in More during a run and Watch replay on the result card. Start with the full board, ease into movement and hold briefly on the effect. Let children turn off tracking and slow motion separately. Start with both off for reduced motion. Keep pause, restart and exit within reach. Tap the board to restore hidden controls or press Escape.

Use sound to make causes audible. A faster winch clicks faster and a strained rope creaks. Vary repeated impacts without changing musical notes. Keep the four-note chain response on the optional music slider and room replies on ambience. Preserve visible cues when muted.

## Power feedback

Show a control’s physical position separately from whether it has power. Gold wires trace live outputs. A battery has charge bars and a percentage with a direction arrow while filling or draining. Keep the reading upright and visible with reduced motion. Give a concrete next step for a signal without power, an open fuse, a wire around a switch or an empty battery. A timer and a battery can both feed the same lamp. Offer a reversible route through an editable control when both wires lead to the same device.

The Wind turbine keeps its tower still while its three striped blades accelerate or coast. A lightning bolt lights up and five bars on the foot show relative output. Reduced motion retains the actual rotor angle and removes decorative streaks. A stalled turbine suggests aiming wind at the hub.

## Motion and feedback

The bouncy ball compresses along the contact normal. Trampoline feet stay fixed while the bed dips near the hit. The brass conveyor link and fan blades coast briefly after power is removed. The motor housing stays fixed while its shaft follows the axle. Bell waves and cannon smoke mark individual strikes and shots. Wet paddles carry highlights away from water impacts. Milo breathes, twitches and stretches. The bulb warms and fades. These visual effects do not delay circuit events or change contact timing. Reduced motion keeps the functional shaft position and uses immediate power states without decorative transients.

Across the library, use motion to explain a physical event. Soft parts compress. Rigid parts keep their shape and show the impact locally. Chimes swing from individual hangers, a drum settles after the strike, and a meter needle eases toward the exact digital reading. Optical glints follow traced beam contacts. Field particles follow the force direction. On a paused board these effects stay on the displayed simulation tick. With reduced motion, retain essential indicators and mechanical positions and suppress decorative transients.

## Mechanical previews

With Snap on, a single moving gear or compatible wheel can join at any angle. Select or place a part to see the connected train. Mint arrows assume motor power. Dashed gold arrows assume a clockwise turn of the selected passive axle. Coral crosses warn about inconsistent ratios, fixed members, opposing motor directions or a blocked ratchet. The preview omits circuit timing and scene collisions. Brass pins keep crank attachments visible over the motor during play.

## Motor feedback

A blue ring and Coasting label follow a freewheeling motor. Gold labels indicate braking, a short Braked confirmation or a lock. A powered motor that cannot turn shows a coral ring and a cause label with an exclamation mark. Reduced motion keeps the ring steady. A low hum uses the machine sound channel. Warnings clear when motion resumes or power switches off.

## Winch controls

With separately wired coasting motors, dashed arrows preview the selected motor driving alone. The spool and rope coils track simulated turns. A gold label marks a hold or travel limit. Red Overload and the motor hum warn about excess lifting demand. Construction crane uses the upper toggle for direction and the lower toggle to hold or release the load.

## Depth and feedback

Keep Adjust in the selected part’s tools. Replace the row with Move, Size and Turn while the player is working. Keep Done visible, leave the board interactive and put the controls opposite the selected part. Show the pin in mint. A hold makes one Undo step. Use plain directions and name the snap match without promising a connection.

Keep shadows behind the artwork and clear of transparent zones. A raised placement preview has corner marks. Mint diamonds identify alignment guides, and the rotate handle has a tick scale during rotation. A brief outline confirms a selection or placement. Deleted parts shrink away without delaying the edit. Blueprint and reduced motion omit these transient marks. Keep the handles and touch targets at the existing scale.

Show where a reaction began. Leave scattered chips at the strike point as a ball rebounds. Keep gear arrows aligned with rotation and show tension marks on straight, tight ropes. Use the wire arrows for direction and the receiving flash for timing. Keep splash crowns and smoke brief enough to see what moves next.

Give each character a readable response even when muted. Show a note for listening or whistling, a heart for nearby cheese, and a raised wing for a quack. A bot leaning into a wall gives the player a reason to move the obstacle. Keep these cues separate from puzzle success and hints.

Keep coloured spill close to the beam and its contact points so children can trace separate paths. Let nearby metal, glass and water catch the light. Freeze reflections with Pause. Reduced motion keeps steady light and skips flicker, exhaust glow and burst flashes. Leave blueprint drawings clear.

In Play, each workshop has its own ambient detail, from Treehouse leaves to Airship steam. Moving objects make wakes and falling objects kick up spray at the waterline. Pump droplets stretch in flight. Pause freezes workshop motion, and reduced motion retains still drops and the water fill indicator.

Water tube and Flexible hose use a blue starting socket and green inlets. A ribbed edge distinguishes a hose. Arrows show direction and moving bubbles mark travelling drops. Reduced motion keeps the arrow and blue flow indicator. The tap handle lines up with the pipe when open and crosses it when closed.

## Fill and spill

Start with Duck elevator. A child can tap the pool to reverse the duck’s movement. The red bar and green arrow distinguish closed and open even without colour. A percentage and tick marks show how full the container is. Starting water and Start drain open are in Properties. Keep drain speed, overflow side and the tipping bucket’s Pour left option under Advanced. If water runs straight out, close the drain. If a tube stalls, lower its destination.

## Water and wires

Show a blue centre when wet and a green bar when active. The level marker points up for high water and down for low. A contact has copper pads and a drop symbol. Keep the contact experiment in the game. Let children slide a marker inside a tank to change timing. Use Properties for low-water mode or Auto-fill. Show thresholds when Auto-fill is on. Keep the sliders five percentage points apart. Hint should distinguish dry pads, a misplaced marker, missing power and an unconnected automatic pump.

## Hydraulic workshop

Start with Freight elevator. Follow the blue stream, gauge needle and striped plate. A gauge pairs the needle with a numeric reading. A piston starts facing right and a lift starts facing up. Give a stuck builder a concrete choice between more pressure, a larger piston area and a lighter load. Keep Travel and Reverse rotation in Properties, with Piston area under Advanced. The default lift should raise a wooden crate with a nearby pump.

Violet hoses carry air from the arrow tail to a green inlet. Moving marks indicate flow. Reduced motion keeps fixed marks. Read the percentage on tanks and pressure switches. Show starting air, trigger and compressor rate first. Keep piston area in Advanced.

Factory labels pair red with a circle and blue with a diamond. The arrow shows the diverter direction. Leave label choice, order size and drop count visible. Show drop timing first and keep Stop on signal under Advanced. A rejected box falls through the bin so the builder can trace the mistake.

## Reading a running machine

A stopped portal shows a bar. Follow the next swirling portal in placement order. Steam stops where the shelf blocks the spout, and Hint points at the obstruction. The inflatable balloon shows its pressure and a downward mark as it vents. Try the optional flame and beam control in Properties after learning to tap the balloon.
