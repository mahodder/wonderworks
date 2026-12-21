# WonderWorks

WonderWorks is an offline physics sandbox where you build imaginative machines, create chain reactions, experiment with electricity and light, and solve mechanical puzzles. Built with TypeScript, HTML5 Canvas, and Matter.js.

Explore the [current features](docs/features.md) or read the [roadmap](docs/roadmap.md) for the next play experiment and development priorities.

With Node 24 installed, run `npm ci` and then `npm run dev` to start Vite. Run `npm test` and `npm run build` to check the game and create the release files. Open the generated `WonderWorks.html` directly or serve the unpacked web archive over HTTPS and install from the browser after first load.

## Factory Works

Open **Example Machines → Six parcel sorter** and press Play. The scanner spots a blue diamond, turns the arrow to the right and then lets it spring back for the next red circle. Try changing the scanner label. Where do the boxes go?

Start small in Creative. Search for **factory**. Place a **Parcel** above a **Delivery bin**. Both start with red circles. Change one **Parcel label** to a blue diamond. A wrong label falls through. Can you fix the delivery with a **Label press**?

For automatic orders, place a **Parcel feeder** above a bin. Connect a Signal wire from the bin to a **Batch counter**, then another from the counter to a bell. Set the feeder to ten parcels and leave Order size at three. Wire the counter back to the feeder and check **Advanced → Stop on signal** on the feeder. Watch **Stop at three** for a working version. Slow the feeder down if another parcel has already left before the last one arrives.

Play puzzles 101–110 in **Factory Works** and **Batch orders**, or explore eight new Discovery Book pages. To share a delivery challenge, add bins and choose **Save → Create a puzzle**. Choose the delivery goal and give the player suitable parts. Each bin needs a matching parcel.

## Air Works

Try **Example Machines → Air cargo**. Press Play. Air flows through the violet hoses and lifts the crate. Tap the valve to close it. How far does the plate move before it starts coming down?

In Creative, place an Air compressor and an Inflatable balloon. Select the compressor, choose **Connections → Air hose** and tap the balloon. Press Play. Tap the balloon once to vent it and again to refill it. Try an Air splitter to share the supply with an Air whistle.

In **Last breath**, change Starting air in Properties. Time the motor at 50% and 100%. In **Automatic air station**, follow the signal wire back to the compressor. What turns the motor when the compressor stops?

Puzzles 91–100 and eight Discovery Book pages explore air storage, jets, lifting, foam balls and pressure signals. Try **Rapid fire** to investigate how the launch pressure affects each shot.

## Water Works

Open **Example Machines → Freight elevator** and press Play. Watch the pressure needle move before the lift rises. Tap the red handle to stop the flow. What happens to the crate once the last drops arrive?

Build a lift in Creative. Choose a **Water pump** and **Pressure gauge** in Effects. Connect the pump to the gauge, then connect the gauge to a **Hydraulic lift** in Machines. Place a crate on top. To lift steel, try moving the pump higher or raising **Pressure ×** in Properties. A larger **Piston area** under Advanced lifts more weight but needs more water to move the same distance.

Try **Parcel pusher** for a horizontal Hydraulic piston. In **Water power station**, follow the tube to the Water motor, the belt to the generator and the wire to the bulb. In **One tank ride**, watch the pressure fall as the tank empties. Can you make the lift stay up longer?

Find puzzles 86–90 in **Hydraulic workshop**. In the Discovery Book, try **Higher means stronger**, **Big push, small push**, **A push through a pipe** and **Make a power station**.

Open **Example Machines → Refill station** and press Play. Watch the tank fill, ring the bell and drain. Can you predict when the pump will restart? Tap the tank to close the drain. Try a higher stop level under **Pump → Properties → Auto-fill**.

Build your own with a **Water pump** and **Water tank** from Effects. Connect the pump straight to the tank with a tube or hose. Turn on **Auto-fill** in the pump’s Properties. By default it starts at 35% or below and stops near 75%. Drops already in the hose finish the job. Try a Fillable pool instead.

Find two new parts under **Power**. Keep water and electricity experiments inside WonderWorks.

- **Water contact** passes battery power while wet. In **Rain light**, move the pump away from the pads and see what changes.
- **Water level sensor** sends a blue signal when the water reaches its centre. In **Rising notes**, swap the heights of two sensors. Which instrument sounds first? In **Duck on duty**, the down arrow means the sensor calls for water below its marker. The pump also has a gold wire from a battery.

Try puzzles 81–85 in **Water and wires** or earn **A drop of light**, **Mark the tide**, **Stop at three quarters** and **Thirsty duck** in the Discovery Book.

Open **Example Machines → Duck elevator** and press Play. Watch the duck rise. Tap the pool to open the drain. Can you keep the duck halfway up? Reset and try matching **Properties → Advanced → Drain speed** to the pump’s ten drops per second.

Find **Water tank**, **Fillable pool**, **Tipping bucket** and **Drain** in Effects. Aim falling drops into the top or connect a tube. A red stop holds water in. Tap the tank or pool during Play to see a green arrow and let water out. A tube or hose carries water from the bottom. **Overflow tube** takes only the extra drops when full. Put its destination below the waterline. The original Water area stays at a fixed level.

Watch **The splash staircase** pour from tank to tank. Try a wider tipping bucket. Will it tip sooner or later? In **Water wins a tug of war**, collected water makes a hanging bucket heavier. **Drain race** starts two equal tanks with different drain speeds.

Try puzzles 76–80 in **Fill and spill**. Earn four Discovery Book stamps in **Down the drain**, **Save the spill**, **Splash rhythm** and **Lift with drops**.

Open **Example Machines → Twin waterfalls** and press Play. Tap one red handle. Which drops still reach the bucket? Reset, choose the tap and set **Properties → Flow ×** to 0.5. Watch both streams at quarter speed.

In Creative, find **Water pump** and **Water nozzle** under Effects. Select the pump and choose **Connect parts → Water tube** or **Flexible hose**. Tap the nozzle, drag from blue to green or use Targets. Rotate the nozzle to aim. To change a line, remove it at its starting part. Try an Elbow joint to turn a corner or a T-junction to share one stream. Connect the left outlet first.

Try **Catch and carry** to send falling drops through a funnel to a lower nozzle. Move the nozzle above the funnel and check Hint. In **River of sparks**, move the jet to the opposite side of the wheel. What happens to the generator? Find five puzzles in **Puzzle Workshop → Water Works** and three stamps in **Discovery Book** under **Up the hill**, **Borrow a waterfall** and **Take turns**.

## Example Machines

Choose any of the 74 **Example Machines** and open **How to play** for a short experiment. The first six machines also have a **Show me a hint** option. Press **Reset** to change one thing and try again. Your saved copy opens as a free build.

## Robotics and automation

Open **Example Machines → Robot patrol** and press **Play**. Watch the right bulb when the bot reaches it. Tap the step display at the bottom, change the second step’s **Wait** to **3 s** and choose **Apply & restart**. Can you make the bot turn sooner, too? Reset and move the right sensor towards the middle of the platform.

In **One-tap band**, press **Play** and tap the red button once. Two beats flash the bulb. Open the step display and tap **Add step** twice to add a Wait and a Go. Try your new rhythm.

To build your own machine, wire **Power → Program board** to a Wind-up bot on a platform. The starter walks both ways. Select the board and tap **Program** to choose up to eight steps. Go and Back send power. Back reverses a directly wired bot, car or train. Wait switches power off and the bot may coast. Turn off **Repeat** to finish after one pass. Open **Advanced** to change the order or set times in tenths of a second.

For **Until signal**, wire a sensor into the board or use Battery → Button → Program board. If the board keeps waiting, release the button and tap again, or move the sensor so the bot can leave its view and come back. The steps travel with saved and shared machines.

## Play and discovery

Open **Example Machines → Quack & Roll Remix** and press **Play**. Watch the first foam ball. What flips the toggle? Press **Reset** and slide the air jet one key to the right. Listen for a different first note.

Try [Quack & Roll](docs/machines/Quack-and-Roll.wonderworks.json) from the source package. Open **My Creations → Import file or code**, choose the file and press **Play**. A rubber duck starts the band. What keeps it playing? Try dragging the xylophone near the floor after Reset. You can take the machine apart or use any of its pieces in your own build.

Open the **Discovery Book** on the home screen. Choose any of thirty-seven experiments. **Take turns** shares water between two paths. **Sort six parcels** uses a scanner to sort circles and diamonds. **Distant chime** asks you to ring a bell with a wire. Try the toggle or let a crate land on the pressure plate. Use **How to play → Hint** for a clue. Tap a stamp to choose another page. Each player keeps their own stamps on this device. Use Save to keep a machine too.

In **Example Machines → Crate cascade**, follow a bowling ball through a loose crate to the red plunger. Try putting a wall between two bursts. In **Splash or pop?**, tap the left toggle to stop the air. Can you land a drop on the countdown toy before the confetti flies?

Try **Example Machines → Milo’s wake-up call** with the sound off. Look for a note when Milo hears the bell. Move the bell farther away and see when he stops listening. For a second experiment, drop three steel balls from the same height onto a steel beam, a plank and an ice slide. Pause and step just after they land.

Try shining two lasers of different colours at different spots on a glass block. Press **Play** and follow both colours through the glass. If the beams overlap, move one laser up a little.

Try **Example Machines → Candle rescue**. A falling crate starts an air jet and a water pump. Can you put out the flame by moving just one part? Try a second solution using the other machine.

In **Rainbow mystery**, follow the colours between the prisms. Press Play and tap either toggle. Predict what will happen to the bulb before you tap it again.

**Can you lift the big crate with the same motor?** Open **Example Machines → Heavy lifting** and press **Play** at 1× gravity. Watch the two crates. Which bell rings first? Tap **Hint** for a clue about the stalled winch. **Reset & edit winch** opens its settings. Change one thing, choose **Apply** and play again. Can you light both bulbs?

**Can you wake Milo and keep the candle lit?** Open **Example Machines → Milo’s wake-up call**. Press Play. Watch the lamp on the left and the candle on the right. Try 0.25× speed to catch what happens when the marble hits the bell. Press Reset, change one thing and play again. For a clue, open **How to play → Show me a hint**. Reset keeps your changes. Undo takes back the last edit.

WonderWorks is designed for gifted children aged 8–14. Select a toy and open **Properties**. Try changing a ball’s bounce or a motor’s speed. In **Example**, compare the original marble on the left with your changes on the right. Try **Seesaw** to test weight. Choose **My machine** to try the whole board with your connections. Use **Replay**, **Play** or **Step**. Open **Advanced** for friction or torque. The curved arrow restores one setting. **Reset part settings** keeps placement, angle and connections. Choose **Apply** to keep the changes or **Cancel** to discard them.

## Operate the construction crane

Open **Example Machines → Construction crane → Play**. The crate rises until the sensor rings the bell and lights the bulb near the top. The upper toggle on the left switches between raising and lowering. Turn the lower toggle off to hold the crate and back on to resume.

To build your own, connect a **Drive belt** from a Motor to a Winch. Start a **Rope** at the Winch and tap a movable load below. In Winch Properties set **Spool diameter**, **Shortest rope** and **Longest rope**. A wider spool lifts faster. If you see **Overload**, shrink the spool, increase motor torque or use a reduction gear. Reverse the motor or cross the belt to lower the load.

Wire a battery through a toggle to the motor to compare Brake, Coast and Lock. Coast allows a suspended load to pull rope back out. A second toggle fed by the same battery and wired to the winch can hold the entire drive. Without a belt, the winch uses its built-in drive.

## Try the motor

- Turn on **Snap** and drag a Gear near a Motor at any angle. Mint arrows show which way the connected parts would turn under power. Dashed arrows show relative direction without a motor. A red cross warns of a conflict. Hold Alt to bypass snapping.
- Select the Motor, choose **Connect parts → Rigid rod** and tap a loose block. The pin starts at 75% of the radius. Drag from a gold socket instead to choose the centre or either side. In the source part’s **Properties**, try −75%, 0% and 100%. Guide the block between two parallel rails for a piston.
- Connect a **Drive belt** from a Motor to a distant Flywheel. Set the motor diameter to 100 and the wheel to 50 for twice the speed. Choose **Crossed** in the source’s Properties to reverse the wheel. **Direct** keeps the original 1∶1 speed. An open belt between already meshing gears jams them.

### Stop a motor

Wire Battery → Toggle → Motor and connect a Drive belt to a Flywheel. Open the Motor’s **Properties → Power off**. Press Play and tap the toggle twice, allowing time for the wheel to spin up between taps.

- **Coast** lets the flywheel keep spinning or another motor turn the shaft.
- **Brake** slows the drive using motor torque. Try a low torque with a large flywheel for a longer stop. This is the default.
- **Lock** holds the connected axles immediately until power returns.

Blue means coasting and gold shows braking or a lock. A red warning with a low hum means a powered motor cannot turn. For **Jammed**, remove a conflicting belt or check for a closed loop of three gears. For **Ratchet**, reverse the motor or cross the belt. For **Stalled**, check the load and look for opposing motors.

## Try the new physics

In My Creations choose Import file or code and open [Bounce and press](WonderWorks-Bounce-and-press.json) from the source package. Press Play to compare the two pads and see the plunger count a single hit.

Drop a tennis ball on a trampoline. Each bounce gets smaller until the ball rests. To keep launching it, open Properties and enable **Powered trampoline**. A lightning bolt marks powered pads. Older saved trampolines, Air circus and the Up and away puzzle keep the boost. Turn it off in an older creation to try passive bounces.

Wire a **Plunger** and a battery separately to a light bulb. Drop a crate or ball on the red handle to push it down. The lamp stays on under load. The handle rises when the load leaves. Taps and wires still work.

Try slack rope on a winch, a heavy weight on a lift, a car on ice or a bucket dipped into water. A stalled spinner needs clearance. Older saves still open, but check timing-sensitive machines after the change. Paused copies restart the water fill and moving controls.

[How parts interact](docs/interactions.md) covers every part family, shared rules and how to test new items. The [interaction audit](docs/interaction-audit.md) records a question and an experiment for each part.

## Catch the breeze

Open **Example Machines → Catch the breeze** and press Play. The wind spins the three blades and lights the bulb. Hold the red button to charge the battery. What happens to the blades and the light while the battery fills?

To build your own, place a **Wind tunnel** from Effects. Put the round hub of a **Wind turbine** from Machines inside it. Select the turbine and use **Connect parts → Power wire** to reach a bulb, motor or battery. Its generator is built in. You can also aim an **Air jet** at the hub. Try moving the jet closer or putting a wall in the way. For a short burst, connect a full **Air tank** to an **Air nozzle** and point the nozzle at the hub.

The original **Windmill** still turns a drive belt. Try **Wind farm** or **Harvest the wind** to build with a separate generator.

## Switch a bulb and recharge a battery

Choose **Example Machines → Solar recharge → Play**. The bulb uses up the battery in five seconds. Hold the red button to connect the solar panel. Watch the percentage rise and the bulb come back on. Flip the green toggle off while charging. Does the battery fill faster?

In Creative, place a Battery, a Toggle and a Light bulb. Use **Connect parts → Power wire** twice. Start the first wire at the battery and end it at the toggle. Start the second at the toggle and end it at the bulb. Press Play and tap the toggle. Try a Button in place of the Toggle for power only while you press it.

A direct battery wire to the bulb keeps it on even when the switch is open. If the switch and battery both go to the bulb, select the switch and use **Connect parts → Route Battery → Toggle → Light bulb**. If a loose toggle and button both lead to the bulb, you can also choose **Route Battery → Toggle → Button → Light bulb**. Turn the toggle on and hold the button to light it. Undo restores the old wires.

A full battery runs one bulb for about 20 seconds. Two bulbs use the charge twice as fast. In **Properties**, change the starting charge or runtime with one bulb. Open **Advanced** to change maximum current. Try limiting the battery to 1 A with two bulbs connected. What happens to their brightness? Reset restores the starting charge. A spinning generator, turbine or lit solar panel can recharge a battery. The smaller rechargeable cell starts empty.

**Gold wires supply power. Blue wires send signals.** Connect a battery and a timer separately to the same bulb. The battery supplies the energy and the timer makes the bulb blink. Disconnect the battery. The timer keeps ticking, but the bulb stays dark. The same rule applies to sensors, gates and the Program board. To control a motor with a toggle, keep the toggle between the battery and motor.

**Try a meter.** Wire Battery → Ammeter → Bulb. Read 1 A. Wire a second bulb to the same ammeter and look for 2 A. Try a 1.5 A fuse before both bulbs, then add a resistor and reset. A voltmeter can read the voltage anywhere along the path without using up the battery.

## Try the light and power labs

Open Example Machines and play Colour orchestra. Switch off one colour at a time and watch the mixed beam change. Try Light in a loop for optical fibre and polarisation. The charging bench shows how stored power changes over time. Lightning lift sends power across a gap.

Find Laser under Action and the new optics under Science. Select a source and open Properties to adjust intensity and width. Use Settings → Preview beams to hide or restore the dashed aiming paths. For circuits, select a source, choose Connect parts → Wire and tap the receiving part. Find the new meters and magnets under Power.

Puzzle Workshop levels 51–70 each have an optional hint. Earlier saves still open. Check old laser routes through Glass panel and Water because both now refract light.

## Experiment with two prisms

Open **Example Machines → Newton’s single colour**. Red and green end at sensors. Only blue reaches the second prism. Watch it bend again and stay blue.

In **Back to white**, an inverted prism catches all three colours and powers a white sensor. Reset and move the second prism up until blue misses. Press Play to see which colours remain.

New lasers shine white by default. Use **Properties → Light colour** to choose red, green or blue. Place a prism in the beam. Duplicate it, check **Invert prism**, and place it downstream across all three rays. Keep both Strength settings equal. Move the second prism closer if the fan is too wide.

Older saves load with their existing parts and colours. Lasers without a saved colour are red. If a machine depended on a coloured beam splitting, change the laser to White and realign its targets. The simulation uses three ideal colours. It omits slight spreading within a colour band.

## Route a laser through holes

Open **Example Machines → Rainbow wormholes** and press Play. The prism sends green and blue straight to their targets. Red travels through two wormholes on channel 1, enters a black hole and emerges from the white hole on channel 2. All three sensors must agree to ring the bell. Reset and rotate the white hole to see how the last beam changes.

In **Science**, place two wormholes with matching channel numbers. Aim a laser at the centre of one. Light keeps its colour and travel direction through the jump. For a turn, pair a black hole and a white hole on the same channel. Rotate the white hole to point its arrow at the target. Each prism branch can take a different path.

## Workshop space and timeline

Tap the robot on the main menu to light its antenna. In a build, choose **Settings → Workshop** to change the scenery. Press **Play** and see if you can spot a clockwork firefly, a passing satellite or a tiny airship. Press **Pause** for a closer look.

Every gameplay mode automatically fits the view when you open a machine or puzzle, rotate a tablet, resize the window or hide the tray. A new blank board can change shape with the tray open until you start building. After that, the walls, floor and parts stay in place. A wide machine on a tall screen can leave space above and below it. To change the actual boundaries in Creative, choose **Settings → Resize walls to fit**. Move any parts that would fall outside the new walls first. Undo restores the previous boundaries.

**Reset** sits beside **Pause** and **Resume**. It takes you back to editing the machine you just tested. In Puzzle Workshop, choose **Goal** while the machine runs or pauses to check the task and bonus stars. **Start over** in the editor asks before it removes the parts you added. Choose **Keep building** to go back without losing anything.

**Pause** to see the timeline. Tap the arrows on either side to go back or forward one step. Choose **×** to hide it and **More → Show timeline** to bring it back. While it’s hidden, both step buttons are under **More**. Each local player keeps their preference.

Select a part to find **Duplicate**, **Properties** and **Connect parts** when available. Quick tips appear by the Home button. On a tall tablet the tools use the space above and below a wide machine.

## Phase 8 · Science Workshop

Choose **Example Machines → Rainbow relay → Play**. A prism lights three colour sensors. Reset, change one sensor's Light colour in Properties, and see what happens to the bell. Try these three machines next.

- **Solar switchyard** uses one laser to power two solar panels. Slide the lens up and down to tune the beam and watch the force field.
- **Through the cosmos** sends balls from a black hole through a white hole and paired wormholes. Change the white hole's rotation or Strength to aim.
- **Orbital chimes** lets three satellites circle a gravity planet. Try disabling Start in orbit before pressing Play.

Find all 21 Science parts together, including Black hole. Laser is under Action. Set Channel in Properties to pair transport parts. Black holes still swallow objects when no white hole matches. Old creations open without conversion.

## Try the black hole

Open **Example Machines → Cosmic cleanup** and press Play. The train rings a bell to start a conveyor, a pump and the black hole. Tap the cannon to send a foam ball after the cargo. Reset restores the original machine.

In Creative Workshop choose **Science → Black hole**. Select the hole and open **Properties → Strength ×** to change the pull from 0.1× to 4×. Drag the size handle or change Diameter to adjust the dotted circle showing its reach. Press Apply after editing Properties. The hole starts on Play unless you wire a control to it. Try a battery feeding a Toggle for manual control. Loose parts vanish when their centers reach the core. Fixed scenery, mounted wheels and effect zones stay in place.

Uncheck **Fixed in place** to let the black hole drift. It ignores ordinary gravity and stops at the board edges. Try blowing it sideways with a wind tunnel.

For a light trap, line up a laser, an unpaired black hole and a laser eye. Wire Battery → Toggle → Black hole. When you switch it on, the core absorbs the beam and the eye goes dark. Switch it off and the beam passes through again.

### Bend a laser

Choose **Example Machines → Light around the bend → Play**. The hole starts at 2× Strength. The beam curves under the wall and hits the eye. Tap the toggle to send the beam straight into the wall instead. Watch the bulb to see whether the eye is receiving light. Press Reset and try 1× or 3× in the black hole’s Properties to see how the aim changes.

For your own machine, aim past the core but inside the dotted circle. A closer pass or higher Strength produces a tighter curve. A beam entering the core leaves through the first matching white hole. Without one, it is absorbed.

## Watch your machine like a movie

Try **Example Machines → Crate cascade → Play**. After the bell rings, choose **More → Cinematic replay**. You can also choose **Watch replay** after solving a puzzle. The movie starts at the beginning and plays to the farthest point you reached, including the switches you pressed.

Turn off **Auto camera** to see the whole board or **Slow highlights** to watch at normal speed. Both start off if your device requests reduced motion. Tap the board to hide or show the controls. **Exit** takes you back to the paused machine or your puzzle result. Watching again keeps your score and parts intact.

In supported browsers, **Save clip** records up to six seconds from the current movie position with the workshop and game mix. Pause to finish early. The clip leaves out the controls and never uses a microphone.

## Hear the workshop

Choose **Example Machines → Boardwalk rally → Play**. Watch the skateboard, racer and locomotive roll into a bell, drum and chimes. Try moving the bell farther up the track to change the rhythm. Try headphones to follow the rolling toys across the board. Open **Settings → Try the sounds** to sample 24 parts, including the cat, mouse, gear and winch. Audio starts after an interaction and works offline.

**Machine sounds** controls movement, collisions, instruments, previews and victory music. **Interface sounds** controls tools, placement and buttons. Turn on **Ambience** and switch workshops to compare the Clockwork Tower with the Underwater Laboratory. Turn on **Music** to hear three rotating pieces. Play adds percussion and picks up the pace. The backing music quiets down when your instruments play.

Listen for the ratchet and the creak of a loaded rope in **Construction crane**. Compare repeated bounces on different surfaces. Turn up **Music** and run **Crate cascade** to hear a four-note reply when three strong hits travel across the board. With **Ambience** on, listen for a sound on one side of the workshop answering the other.

Each player keeps all four levels. The main menu speaker mutes and restores the mix. Existing players start with their old effects level on both machine and interface sliders, including a saved mute. No project conversion is needed.

## Learn a part

Use the Quick tray to switch between Favorites, Recent, themes such as Water Works and the regular categories. Swipe to browse without dropping your selection. Tap **Find** or press **/** in Creative Workshop. Try “slope” or “make a sound”. Use ↑ and ↓ to change the highlighted part and Enter to pick it. Search for “water tube” to learn how to connect parts. **Details** opens a drawer with short descriptions. Find opens on your tray category. Pick a part from another collection to switch the tray to it. Changing the tray category clears the old search.

Try typing **Factory Works** to see the full collection or **factory belt** to narrow it down. The numbers beside the filters count matching parts. A part can appear in several collections. If you search Water Works for “air tank”, tap **Try Air Works** or **Search all**. Part guides and the puzzle supply picker use the same collections. In puzzles, Find only searches the supplies for that puzzle.

Try placing a Water pump. Select it, choose **Try with** and place a Water tank. Choose **Connect pair** and select **Water tube**. If two parts overlap, tap the overlap and choose **2 here** to pick one by name without moving the other.

When making a puzzle, filter supplies by name or category, adjust quantities with − and +, then choose **Selected** to review the kit. Players can only place the parts you supply.

Open **Find** again and choose **Info** under Pressure plate. Predict what will happen, then choose **Drop crate**. Remove the battery and try again. Does the bulb light? Try the water pump and laser guides too. Each experiment runs separately from your machine. **Read about** opens a related guide. Back takes you to the same step.

In Creative, **Place** picks up one part. **Preview full example** shows where the complete starting setup will fit. Choose **Add example** to put it on your board. Undo removes it in one go. Already have a pump? Tap its name on the board and choose **Try with Water tank** to place just the missing tank.

For a part already on the board, select it and open **Properties → How to use & examples**. In a puzzle, open **How to play → Part guides** to look up any part without changing the puzzle inventory.

## First machine

In **Creative Workshop**, open **How to play** on an empty board. Choose **Find** and search for a bell. Place it on the board, put a ruby marble above it and press **Play**. Can you make the marble ring the bell from the other side of the board? Open a help topic to try connections, change a part or save your build.

Choose Example Machines → Domino express → Play. Press Reset, move the bowling ball and run it again. For a blank build choose Creative Workshop. Drag a plank onto the board, rotate it with the curved arrow, then put a marble above the high end. A gold pin means the piece stays put. Tap the pin to release it.

Click or tap a part in the tray, then the board, as an alternative to dragging. Swipe across the tray or change category for more parts. Select a placed part to duplicate it, change dimensions and rotation, or remove it. Use the speed menu for slow motion. Step pauses and advances one tick. Press Reset to edit again.

Space toggles play and pause. Escape closes an open board panel first, then resets a run or deselects a part. Arrow keys nudge a selection and Shift increases the distance. R turns by 15°. Delete removes. Use Command or Control with C, V, D, Z and Shift-Z for copy, paste, duplicate, undo and redo.

## Connecting parts

Place a battery and a light bulb. Select either one, choose **Connect parts**, then tap its partner on the board or in the list. Check the arrow and confirm **Power Wire**. Press Play. To blink the bulb, add a Timer and connect its Signal Wire too. The signal tells the bulb when to shine and the battery provides the power.

For a precise attachment, select the source, choose a link type, then drag to a highlighted socket. You can also tap a part or open **Targets**. Use ↑ and ↓ to preview a target and Enter to choose. If two parts overlap, choose by name. Use the circular arrows to move a panel to the other side.

Tap an exposed line or open **Already connected** on either editable part. **Trace** follows the path. **Move start** or **Move end** keeps the original until you choose a valid replacement. **Disconnect** removes one link. Undo restores it. Under **Advanced** you can set attachment points, length, tension, damping or belt type where applicable.

Try a winch and a crate. Starting from either end now gives a winding rope. For a deliberate tie, choose **Other connections → Plain tether** on the pair. Older ropes remain unchanged. If a rope runs from a load to the winch, select its line and choose **Use winding end**.

During Play or Pause, choose **More → Trace connections** and tap a part or line to follow power, signals, water, air or mechanical links. Try a bulb that stays dark. Follow its power wire and check the toggle. Close Trace to operate switches again. Reset to change the build.

## Faster building

Try **Discovery Book → Distant chime**. Tap the bell, tap **Select multiple** (layers), then tap the toggle. Choose **Connect pair → Wire**. The arrow shows which way the signal goes. Press Play and tap the toggle. Can you make the falling crate ring the bell instead?

Choose **Select multiple** (layers). Tap parts to add or remove them, or drag a box around their centres to add several. Drag any selected part to move the set. **Done** clears the selection. **Group** keeps the parts together for later. On a group, choose **Edit one part** to move a single piece, **Move together** to return to the group, or **Ungroup** to separate them.

Try three different sizes of part. Open **Arrange**, choose **Bottom**, then choose **Equal gaps** under **Then space**. Tap **Apply** once. Compare the clear space with **Equal centre steps**. The first part sets the centre line. Groups keep their shape unless you check **Line up individual parts**. **Turn & size** turns the set as one piece.

Choose **Repeat** on a board part or inside Arrange. Drag across the preview to aim the second set and change the spacing. The numbers include the original. Check the orange outlines before placing copies. Overlaps are allowed. Links inside the set travel with it. Links to other parts stay with the original. Close the preview to cancel or use Undo once after applying a change.

- Press / or tap the magnifying glass for the illustrated parts library. Choose an illustrated category or type a name. Try hovering over the motor or using Tab to focus it for a silent preview. Tap **Info** to see what a part does. Star a part to put it first in the All tray for your player.
- Choose a tray part, tap Repeat and place a row of dominoes. R rotates the preview. Use Done or Escape to stop placing. The tray also supports one-off dragging.
- With Snap enabled, nearby edges and centers take priority over the grid. Hold Alt or Option while moving to bypass snapping. Dragging, rotating and resizing show coordinates, angle or width and height.
- For small or overlapping connections, use Targets after choosing the type. You can select by name and coordinates with the keyboard.
- Turn on Motion trails in Settings or choose **More → Show motion trails** while playing. The dots show the last 1.5 simulated seconds of rolling and bouncing objects. Pause to study them.

## Keeping machines

Creative work automatically saves locally. If a draft cannot be saved, keep the window open and export a file before leaving. A failed gallery or component change leaves the previous list intact. Use the disk button to keep a named snapshot before experimenting. My Creations includes the current draft and up to five earlier builds. Opening another creation, clearing the board or deleting the last piece preserves the previous nonempty design, subject to storage space. Saves stay in the same browser and origin. Private browsing, clearing data, moving the standalone file or switching between the web and file builds can make them unavailable.

## Distribution

- WonderWorks.html contains scripts, styles, fonts, pictures and credits. Double-click for offline play.
- Extract WonderWorks-web.zip to a static HTTPS site. Keep the directory structure intact. Open the site online once and let it finish caching. Use the browser's install or Add to Dock command where supported. No game backend is needed.
- Extract WonderWorks-source.zip to develop. The build uses the zip executable. See docs/contributing.md and QA.md.

Original workshop paintings were generated for this project. Canvas renders the parts. Matter.js, Lucide, Fredoka and Nunito license notices are included in the built files.

## Advanced inventions

Open Example Machines → Clockwork carnival to see a timer drive a motor, release a marble and switch on lights. For a hands-on lesson, open the question mark on the main menu and choose Try the wiring lesson.

- Select a part and tap its cable icon. Choose Power wire, Signal wire, Rope, Chain, Spring, Hinge, Rigid rod or Drive belt. Tap a green endpoint. Reopen the source menu to remove a link. Gold wires brighten when live. Moving arrows show where current flows.
- To make a swinging weight, pin a plank above a steel ball. Select the plank and add a rope to the ball. To make a pulley, start two ropes on the pulley and connect each to a different movable load.
- To make a circuit, wire Battery → Toggle → Motor. Press Play and tap the toggle. Put gears against the motor rim to turn them. Buttons pass incoming power while held or briefly when struck.
- Select Layers or Shift-click to select multiple parts. Tap more parts to change the selection. Group to move, rotate or duplicate them together. To reuse an assembly, press the disk in multi-select mode, name it, then open the tray's library button. Internal links come along.
- Select a part and open Properties for numeric angles, dimensions, weight, friction, bounce, paint, lock and additional machine settings. The square bracket keys cycle through editable parts. Hold Shift with a bracket to add the next or previous part to the selection. Activating a tray button from the keyboard places the part in the center.
- During a run, **More → Replay** plays back your recorded button and toggle presses. In Creative Workshop, pause and choose **More → Edit a paused copy**. Test the copy and press **Reset** to keep editing it. Save the copy if you want to keep it, then choose **Restore original** to return to your first machine. Play from the copy preserves the captured linear and angular velocities. Select Start at rest in Properties to remove motion for a part. Circuit state, elapsed timers and emitted droplets restart.
- Open Settings to switch environments or enable music and ambience. On the main menu, Settings also lets you add and switch local players. Each has separate drafts, saves, components, records and preferences. The original player keeps existing Phase 1 data. If a new player is saved but switching fails, select that name again when storage is available.

## Invention Challenges

Choose one of seven challenges and see if you can beat your best score. Open **How to play** to see what counts. Choose **Show me a hint** for something to try. Press **Reset** to change your design and try again. You keep your best score.

In **Going up**, put an elevator under the crate. In **Ferris wheel**, place a crate beside the motor. Select the crate and choose **Connect parts → Hinge**. Tap the motor and press Play. How many full turns can the crate make?

In **Sky high**, stack a brick on a stone block and press Play. Once the tower settles, watch the timer count up to three seconds to earn your height score. If the blocks are pinned, press Reset, select each fixed block and tap its pin to make it movable.

## Sharing

Try passing a machine back and forth. Open **Example Machines → Heavy lifting**. Tap **Save**, name it and pick a picture colour. **Fit the parts** zooms in on your invention. **Whole board** shows where it sits. Choose **Share file or code**, then **Save file** or **Copy code**. The name and picture you chose travel with the creation, even if you haven't saved it yet.

In **My Creations → Import file or code**, choose the JSON file or paste a WW1 code. Check the picture, name and number of parts. Closing this preview leaves your draft alone.

- **Open creation** starts a free build. **Play puzzle** keeps the puzzle rules.
- **Keep original & remix** saves the original in My Creations and opens an editable copy. Can you make both crates rise? Save your version with a new name and share it back. Use **Show → Remixes** to find saved copies.
- **Add to components** keeps the parts in the tray's library without changing your board. Tap the component in a free build to add the group. Undo removes it in one step.

To pass on just one working section, use **Select multiple → Save component → Share selection**. Connections between the chosen parts travel with them. Saved components also have a Share button. Under **My Creations**, use the gear on any saved machine or puzzle to change its picture, remix it, share it or add it to components.

WonderWorks works locally. You choose how to pass on the file or code. A remix includes the original creation's title under **Based on**. Keep personal details out of titles. Player profiles, records, stamps, stars and folders stay on this device. Older files and codes still open.

## Try the Action parts

Open **Example Machines → Balloon breakout** and press Play. One timer cuts the rope, the other opens the cage and the balloon rings the bell. Tap the star plunger during Play to launch the rocket and scatter confetti. Reset restores the whole machine.

In Creative Workshop, open **Find** and choose **Action**. Connect a balloon by rope to a fixed part below it. Move the scissors until the ring turns green, then tap them during Play or wire Battery → Toggle → Scissors. Flip a cage to release a load through its floor.

Tap the boxing glove, toy cannon or popgun during Play, or send them wire pulses. The glove retracts automatically. The cannon and popgun make temporary bouncing toys. Search for “revolver” to find the popgun. Dynamite has a countdown in Properties. Remote TNT pops at Play unless you wire it. Connect a plunger to make it wait for a signal. A nearby burst can also set it off. Both produce a confetti burst.

Try firing a foam ball over a wall. Place an upward air jet a little below the ball’s path, between the cannon and the wall. If the ball falls short, slide the jet closer to the cannon and clear any blocks above the nozzle. Swap in a popgun to see how much farther the cork bends.

The candle and laser pop bubbles and balloons, the mixer spins its paddle and the teapot lifts things in its steam. They run automatically until wired. A wired star rocket waits for its first signal.

## Living machines

Try **Example Machines → Steam orchestra**. Watch the steam turn a turbine and a drive belt turn a generator. The generator triggers a relay that tells the battery-powered laser when to shine. Block the beam with a wall and try again.

- For a curved domino run, place one domino and open **Properties → Build a domino run**. Set the total, spacing, direction and turn per copy. Review the preview and place the copies. One Undo removes the run. Other parts have **Arrange or repeat**. The grid button in Layers aligns and distributes selected pieces.
- Turn Snap on to join angled rail ends. In Properties, check for overlaps or preview the first three seconds of a moving part. Gold dots show its path. Touch dragging shows a magnified detail at a fixed board scale.
- Add a rope or spring and reopen Properties on the source. Leave Length blank for automatic sizing. Shorten a spring to pull a load, add slack to a rope, or reduce tension for a softer connection. Try running a rope from a winch. A Chain is a separate connection with moving weighted links.
- Pause a machine and drag the timeline. Release to jump to a tick. The arrows beside the slider step back and forward. Seeking rebuilds the simulation from the beginning, so longer runs take longer. Playback follows recorded inputs until it catches up.
- While paused choose **More → Motion analysis** for velocity arrows, camera following when zoomed in, a comparison ghost that survives Reset, or a silent video clip of up to six seconds in supported browsers. Pause to finish early. These clips include the workshop background. Use **Cinematic replay** to include sound.
- Puzzle Workshop has 110 levels. Choose **Jump to chapter** to find a puzzle. The gold stars show your best run. Solve the puzzle for one star. Earn a second for staying within the parts target and another for finishing in time. You can earn either bonus on its own. Choose **Try again** to keep working on the same design or **Next puzzle** to move ahead. Open **How to play → Show me a hint** for a clue. The first 13 levels keep their original numbering.

## Make a puzzle

Place a bell and a ball in Creative Workshop. Choose **Save → Create a puzzle**. Choose the goal, how many parts players can add for a star and how many seconds they have for the time star. Then choose their supplies. A new puzzle starts with three planks in stock. **Save and test** locks the setup and opens the puzzle. Test that it can be solved before you share. You can also target bulbs, balloons, glass, cats, buckets or baskets.

In **My Creations**, open a saved item's settings to star it, move it to a named folder, preview it or share a code or file. Choose **Remix a copy** to revise a saved puzzle. Save the revised setup as a new puzzle. Custom puzzle results are shown after success and stay separate from campaign stars.

## Precision workshop

Start with **Example Machines → Millpond music**. Water falling on one side of the wheel spins a generator. A latch remembers the first pulse so the lights and music stay on. Try moving the pump to the opposite side, then pause and open **Motion analysis → Show physics readings**.

- The pencil in the build toolbar toggles Blueprint. Settings also offers Blueprint on smaller screens. Select a part to read dimensions and rotation. Play returns to the painted view.
- In Creative Workshop use Settings → Board size to pick Standard, Large or Extra large. These sizes give you 100%, 150% or 200% of each starting dimension. Existing parts keep their coordinates. Move any outlying pieces inward before shrinking. Undo and redo include size changes.
- Choose a part, open Connect parts and select a connection. Drag from a gold socket to a green one, or tap a destination to keep the standard attachment. For a rope, spring, chain, rigid rod or hinge, open the source's Properties and expand Sockets to fine-tune the position on either part. Values run from −100 to 100 along the longest axis. Clear both fields to restore the defaults.
- Select the source of a rope and drag its gold double arrow down to lengthen it or up to shorten it. Enable Flexible rope in Properties for swinging segments that can rest against scenery. Pulley and winch ropes use the length-controlled model. Use the damping control on springs to reduce oscillation.
- Connect two pulleys with a rope and hang one movable load from each. Use a heavier load on one side. Try attaching a flywheel to a motor and changing torque and acceleration.
- Use Layers → Arrange for group scale and rotation about the selection center. Snap suggests repeated spacing for matching parts. An overlap warning appears during placement. The up arrow collapses the parts tray for more workspace. Recent lists your last 18 distinct parts. Use the library stars to customize Favorites.
- A paused simulation can display rotation rates, kinetic energy in game units, orange applied-force arrows and rope spans. These readings are for comparing designs. They are not calibrated engineering measurements.

## Board details

Select a part and drag **↔** along its length to resize it. Drag **↻** to turn it. The handles can switch sides near a wall. On a tablet, watch the magnified edge and its measurement. The dashed outline marks where you started. Press Escape during a drag or tap **Cancel drag** with a second finger to put it back. A finished drag takes one Undo.

For a finer change, select a part and tap **Adjust**.

- **Move** with the arrows or enter X and Y and tap **Set**. Tap **1 unit** to switch to steps of 10. Hold an arrow to keep going. Choose **Horizontal** to keep a row straight. With Snap on, tap **Skip snap** to drag between grid lines. **Done** restores normal dragging.
- **Size** a plank by choosing **Left end** under **Keep**. Pull the other end or enter a width. Try the second handle to change thickness. **Keep proportions** changes both dimensions together. A ball has one diameter.
- **Turn** around the mint pin. Choose the centre or an end, try **+15°**, then **Level**. A group can turn around the selected part or the group centre. If a wall is in the way, move the machine inward or choose a different pivot.

A snap label like **Ends meet** tells you where parts touch. Use **Connect parts** to create a wire, rope or belt.

Try grouping two crates and turning them near a wall. The crates stay the same distance apart. If a turn won’t fit, try a smaller angle in **Properties → Advanced**. In **Arrange → Turn & size**, check the smallest size for the set before shrinking it.

Turn on Snap to see mint diamonds where parts line up. Drag the rotation handle to reveal angle marks. In Play, try a pump above Water or drop a ball beside a raft to see ripples, spray and wakes. Choose a different workshop in Settings to change the background and its ambient motion. The system reduced-motion preference keeps the alignment guides and hides decorative effects.

## How a puzzle counts a success

Older and newer puzzles follow the same rules. For **Fill the bucket** and **Through the grate**, keep the stream aimed at the centre until the water reaches the rim. For **Wake up every cat**, ring a bell nearby or give each cat a gentle bump. To pop balloons or break glass, make an actual pop or crack. A black hole simply removes the toy.

For **Run the factory**, put a Blue diamond scanner just above the arrow and wire it to the diverter. Let the scanner do the work. If the light goes out too soon, slide it closer. Use Chimes for a sound each time. For **Pressure alarm**, connect the air supply and wait for the pressure to rise. In **Sky high**, place one loose block on another and keep the tower still for three seconds. The height starts at the bottom of the stack.

## Seven machines to try

Find these in **Example Machines** and press Play.

- **Sips and gulps** has two full tanks. Guess which lower tank fills first. Set both taps to half flow in Properties and try again.
- **Steam shield** has two turbines. Move the solid shelf to one side to light the second bulb.
- **Milo’s whistle** wakes the cat even with the sound off. Close the valve, wait for Milo to settle, then open it.
- **Portal detour** sends the marble to the far basket. Tap the toggle before the marble reaches the first portal. A bar marks a closed exit.
- **Beam breather** plays a chime as the balloon grows into the beam, shrinks and lets light through again. Turn the laser off to let the balloon fill. For a new balloon, enable **Vent near a flame or light beam** in **Properties**.
- **Parcel pickup** paints one box and catches another with a claw. Tap the toggle to drop the second box into the bin.
- **Raft riders** lets a duck ride above a fish. Predict where the cork and steel balls will settle.
