# Physics
Use a fixed timestep for reproducibility. Never write simulation transforms back into construction data.

Run advances at 120 ticks per simulated second, using nine position and seven velocity iterations. The frame accumulator caps wall-clock catch-up at 80 ms. Stars use simulated ticks. The four perimeter walls are static. Puzzle gravity always uses the default value.

[How parts interact](interactions.md) is the cross-reference for all 194 keys, tuning rules, experiments and future additions. Density and geometry set mass and inertia. Air drag varies with size and Weight. Axle centres remain fixed. Vehicles require support. Conveyors use top-face contact. Magnetic force tapers with distance and free bodies receive reaction forces. Air jets reach 260 units and check fixed blockers.

Contact events use closing speed at the point of impact, including spin. Glass uses a mass-weighted threshold. Balloon and bubble skins use half-speed thresholds of 2.5 and 0.6 respectively. Removed parts remain in the design. Basket capture checks a body's centre in local coordinates. A goal latches on first success.

Live hints use observations from this run. The basket checks for a descending ball passing just outside a fixed rim with an earlier trail sample above the opening. A catch suppresses the miss. The candle records a fixed blocker only when a working jet is aimed at the wick and the flame stays lit. A balloon hint needs a taut rope to movable cargo and enough lift for the balloon alone. A dark bulb can suggest a missing input, an off toggle or a blown fuse. Waiting for a sensor or timer is normal. None of these observations change forces, goals or recorded inputs.

## Chain reactions

A loose crate breaks on a bowling or steel ball hit at striker speed 6 or higher and mass-weighted severity 6 or higher. Pinned, locked, frozen and linked crates stay intact. Up to six wooden slats share the temporary shard pool with glass and expire after 480 ticks. Jets can blow these slats and pump drops.

Each confetti burst can pop balloons and bubbles, ring bells and start a waiting Remote TNT within 155 units and a clear line of sight. The first incoming burst schedules the next for 30 ticks later. Direct power can trigger it earlier. Water touching the top of a countdown toy cancels its timer until Reset. These are run events. Old designs keep their fields and may show new reactions when played.

## Connections and power

A rope limits separation, a rod keeps its two rotating anchors a fixed distance apart and a spring seeks its initial length with damping. A hinge joins midpoint anchors. Two ropes from one pulley share a length budget adjusted by load and velocity. Spinners, mixers and motors accelerate under torque limits. Drive belts transmit motion in both directions. Open and crossed belts use the source-to-target diameter ratio (width for non-round parts), with a negative sign for crossed belts. Direct belts have ratio +1. These ideal ratios apply before individual air drag and contacts. Neighboring gears within 12 units of rim contact transmit inverse diameter ratios and reverse rotation. These are game models with simplified energy transfer.

Digital signals use one tick per edge. Power branches resolve together. Standard batteries start full by default, buttons and toggles conduct while closed, timers alternate half-periods, sensors and plates inspect local bounds, and counters latch on the requested number of rising edges. AND requires two or more high sources, OR accepts any and NOT inverts. Free motors run automatically. Adding a wire to a motor makes it depend on a wired supply. Unwired trapdoors open after a delay. Powered doors disable collision filtering until closed.

A Program board starts at step one. Each tick it checks the previous state of every incoming wire. Until signal advances once when any input turns on, even if another input stays on. A held input must go off before it can trigger again. Timed steps count simulation ticks at 120 Hz and ignore pulses. Go and Back send signals. Wait and the end of a single run leave the output off. Back flips the target speed of directly wired ground vehicles relative to their Reverse setting. An intervening gate loses the direction command. The vehicle still needs traction and may coast when power stops.

Pools use local buoyancy and drag. Pumps emit Matter circles every 12 ticks with 64 retained per world. Pipes use two walls, curved tracks use 16 segments, and buckets use three walls. Portals advance in placement order with a 60-tick cooldown. Dynamic toys use assisted movement. A claw attaches a temporary spring-like constraint until power drops, capacity is exceeded or the load slips out of reach.

Replay re-simulates from the construction and a tick-indexed input log. A paused copy retains remaining parts, transforms and linear and angular velocity. Emitted water, transient grips, pulses and elapsed time restart. Reset returns to the original design and its editing history.

## Fast movement and contacts

integration.ts splits the Matter solve into up to ten substeps based on predicted linear and rotational travel and part thickness. External forces persist through the substeps. Clocks, signals, input events, scores and the Step control still advance once per 120 Hz tick. Impact speeds are normalized to the original tick duration. Extremely fast or overlapping objects can still tunnel.

New trampolines have passive faces. The Powered trampoline setting restores the launch boost. Pool forces use submerged area and apply buoyancy through the estimated centre of displacement. Overlapping pools use the greatest immersion. Overlapping zero gravity zones and planet fields remove ambient gravity only once. Pulley load bias follows the rope directions.

## Action interactions

Each active air jet pushes a foam ball or popgun cork while its centre crosses the clear stream. The same width, 260-unit reach, fixed blockers, strength, direction and distance falloff apply as for loose parts. The shot’s diameter and mass set its response. A cork accelerates more than a foam ball. A rebound can carry either toy through the jet again. Older designs load without migration and shots crossing a working jet can take new paths.

The circuit buffers a quick tap for one logic tick. Falling loads depress the plunger cap and hold its output until released. Impacts on the housing are ignored. A new signal closes the scissors once, cutting ropes within 35% of the shorter tool dimension from the pivot. Rods, wires and springs remain intact. A cut pulley stops transferring length. Balloon lift depends on volume and the carried load. Standard balloons rise even at high workshop gravity. Cage collisions spare balloons, while hard impacts elsewhere still pop them. Opening a cage removes the hatch from the compound body.

The boxing glove moves a temporary contact surface out and back over 42 ticks. Foam balls and corks live for five seconds with a shared limit of 64. The mixer is a pinned motor paddle. Rockets wait when wired, then accelerate for up to 100 ticks. Confetti gives nearby toys one distance- and mass-dependent impulse. Fixed obstacles shield them. Steam lifts objects above the spout. The laser stops at the first solid polygon and can pop balloons or bubbles. The candle pops them close to the flame.

## Living machines

Rope and coil lengths default to initial separation. Explicit lengths are 1–3200 board units. Tension scales stiffness from 5% to 100%. Slack rope uses a sampled visual curve shared with the scissors test. It does not collide along its length. Chains use up to 64 constrained spans and weighted bodies with scenery collisions. Winches update rope length each tick. The ratchet limits transmitted angular velocity to clockwise rotation.

A steam plume turns a turbine and air spins a windmill. A generator or turbine supplies voltage according to speed. A receiver reports a direct laser hit. An impact flips a toggle or closes a button for one tick. Both need incoming power. An instrument can send its own pulse. Water drops pass mesh and extinguish candle flames, as does immersion. Matching magnet settings repel and opposite settings attract when a magnet can move. A cat pursues a mouse within 320 units, otherwise it chases visible loose yarn within 240 and bats it on contact at most once per 90 ticks. Bells, struck keys and percussion within 240 units wake the cat for 180 ticks even when muted. This drives wires without registering a physical hit. The metal bot responds to magnetic fields. A powered forward jet reaching a lit wick extinguishes it until Reset. The jet shares the same 260-unit range and fixed obstacles as airflow on loose toys. Zero gravity cancels world acceleration in its region. The whirlpool, repulsor and gravity well apply tangential, outward and inward forces.

Relay waits for continuous power. Latch holds the first signal. Flip-flop changes state at each rising edge and Pulse stretches a rising edge to its configured interval. XOR checks for exactly one high input. Instruments can pass their strike to another wire and show a brief ring. Timeline playback regenerates contacts and logic at the original 120 Hz.

## Precision physics

The default rope uses an end-to-end constraint with rendered sag. For the flexible option, each rope has 2–64 segments, and scissors test the live path. Link particles collide with ordinary scenery. They ignore one another and the bodies that serve as segmented endpoints to avoid trapping links inside their own anchors. Segment spacing can exceed the thickness of a small obstacle, especially on extra-large boards. Removing an endpoint cleans up its segments. The solver uses five constraint iterations for segmented scenes and higher contact iteration counts for assemblies with many moving rectangles.

For segmented chains and flexible ropes, chain-solver.ts temporarily dispatches Matter 0.20.0 joint solves during synchronous integration. Only joints between adjacent beads qualify. Both attachment points stay centred on dynamic bodies, so they produce no torque. Endpoints and other joints use Matter directly. Other Matter versions fall back to the standard solver. When upgrading Matter, check its private solve hook, position history and warm-start impulses against tests/chain-solver.ts before enabling the shortcut. See the [chain benchmark](history/dense-performance.md#chain-solver-follow-up).

One rope between two pulley centers allows one suspended load on each wheel to share a length budget. Pulley and winch spans use the standard rope model. A spring's damping is adjustable from 0 to 0.5. A motor's speed change is limited by both acceleration and available torque divided by inertia reflected through squared drive ratios. Meshing is still determined by rim proximity. Teeth are illustrated. Rolling drag damps spin and tangential motion on contact. Material defaults can be overridden.

Pump drops repel one another at short distances. Momentum transferred to the water wheel is amplified for toy-scale play. The pool remains a buoyancy region. Glass creates triangular Matter bodies that expire after four simulated seconds. The steady-state cap is 64 fragments. Orange arrows indicate forces applied before integration, excluding engine gravity and contact impulses. Energy uses translational and rotational terms in simulation units. Taut and slack labels compare the distance between sockets to the configured length, not a measured tension force.

Vehicle wheel angles accumulate signed chassis displacement along the local horizontal axis. This animation adds no wheel constraints or new collision surfaces. Rolling audio follows relative tangential speed at active contacts. The support material colours the sound. Impacts use mass for pitch and contact position for stereo. These cues exert no force. The xylophone projects the other body's centre onto the local bar axis and accounts for mirroring. One strike selects one of seven notes and highlights that bar for 24 ticks.

## Black hole

The circular field reaches 2.25 times the displayed diameter. Strength ranges from 0.1 to 4, default 1. Inward acceleration increases toward the center. Velocity damping helps loose parts spiral inward. Sensor zones, static bodies and parts mounted on drive axes are exempt. A wire controls both pull and capture. The core consumes a body when its center crosses a radius of 0.235 times the diameter. The test uses relative motion over one tick. Other collisions and ropes can keep a toy outside the core. Drops, shots and shards leave their temporary lists when collected. Removal lasts for the current run. Only the short shrinking illustration remains for 16 ticks.

An unpinned black hole cancels board gravity whether powered or idle. A zero-gravity field skips the extra cancellation. Wind, ropes and initial motion can still move the sensor. After integration its center stays at least half a diameter inside each board edge. Reaching a boundary stops motion on that axis.

Laser rays test the active core using the same radius as capture. The closest forward intersection wins, including solid blockers and laser eyes. Inside the dotted reach, each active field turns the beam toward its center. The turn per unit distance scales with Strength, the sideways component of the pull, and the square of the remaining fraction of the field radius, divided by the radius. Contributions from overlapping fields add together. The beam keeps its outgoing direction beyond the field. Inactive holes have no effect.

The toy model uses straight segments of at most one fortieth of the local field radius inside a field and a total travel limit of 3200 units. Each segment checks the nearest solid edge and core. A near miss in an older machine can now curve into the core or reach a different target.

## Science

Each laser traces up to 48 branches breadth first with a 3,200-unit path budget per route. Optical interactions occur on the rotated centre line. Mirrors reflect about the tangent and splitters also transmit. Only white light splits. The thin-prism approximation turns red, green and blue toward the base by 0.065, 0.18 and 0.295 radians respectively at 1× Strength. Strength scales each angle. Each primary is treated as one wavelength and bends without splitting. Lenses bend off-axis rays toward or away from a focus 1.4 lens heights divided by Strength away. Black hole deflection and capture apply on every branch. Solar panels and matching colour sensors supply signals to the following circuit tick. A dark force field permits passage of light and bodies.

Within 2.6 planet diameters, loose objects experience inverse-square acceleration with a softened inner limit. Workshop gravity and ordinary air drag are cancelled once, and overlapping planet pulls add. Start in orbit supplies an initial tangent velocity to stationary bodies at the first tick. Contact, other fields and wires can disturb orbits.

Captured matter exits the first matching white hole at 10 × Strength velocity along its arrow. A laser hitting the core emerges from that same outlet along the arrow with its colour intact. Strength affects the launch speed of matter. An unpaired core absorbs light. With no match the original removal rules apply. Wormholes transport a moving body's centre to the next active member of its channel in placement order, wrapping around. They preserve linear and angular velocity. A beam entering the same throat resumes from the next active gate centre along its incident direction. A lone gate has no effect. Each optical jump consumes a branch slot and preserves the remaining travel budget. An exit cannot immediately capture its own outgoing ray. Each prism branch travels independently. Transport affects individual bodies, so a connected rope can pull a passenger back. Unpinned transport sensors stay weightless and within the board.

For fitted creations use the saved frame and scale to derive the perimeter walls, including in replay and preview. An explicit refit can change where parts land. Window resizing, tray visibility and hiding the pause timeline never change the physics world.

A matched inverted prism catches the three rays of a single white split directly. With equal Strength, opposing bases and unaltered incident headings, the game emits a single white ray along the restored direction at the green ray’s exit. This represents the overlapping bundle as one line. Real beams can remain displaced, as described in [Newton’s Prisms](https://www.nsta.org/science-teacher/science-teacher-novemberdecember-2020/newtons-prisms). This is a three-band teaching model without slit bandwidth or full glass-surface ray tracing. A blocked, redirected or missing sibling leaves the remaining colours independent.

## Optical paths

Laser and flashlight sources start white. Width affects drawing. Intensity affects transmission and light switch activation. Flashlights use 13 rays. Curved mirrors reflect about local normals. Rectangular glass and pool boundaries use Snell refraction with indices 1.52 and 1.33 and handle total internal reflection. The first polariser halves unpolarised intensity. Later filters transmit the squared cosine of the axis difference. The grating draws a central order and two spectra. The combiner merges RGB bands and emits once per tick per active combiner. These discrete rays approximate colour and diffraction. Tracing budgets cap paths at 48 segments per source, 3200 distance units and 48 combiner emissions per tick.

## Electrical model

The one-way wire includes the return connection. At 120 Hz digital devices read the previous signal on each input. Timers, sensors, logic gates, instruments and Program boards can enable electrical devices. A signal cannot supply volts or replenish storage. A wired electrical load needs a live power path and, if signal inputs exist, at least one high signal. Standalone self-running toys such as motors and lasers retain their built-in supply until wired.

Each tick traces powered branches out from live stores and generators, including closed buttons, toggles, arcs and touching metal. A broken path cannot keep a loop alive. Open controls block the entire branch. A separate direct path bypasses a switch. The model follows the shortest live routes, prefers higher nominal voltage at equal depth and shares demand between matching source branches. This directed approximation omits arbitrary mesh solving and separate return terminals.

The reverse pass adds parallel conductances. A bulb has 10 Ω resistance. A resistor adds 10 Ω times Strength in series. For downstream conductance G its input conductance is G / (1 + RG). A transformer scales voltage by the selected ratio up to 40 V and reflects demand by the ratio squared divided by 90% efficiency. The forward pass applies source limits, voltage drops and branch currents. Voltmeter and ammeter pass power with zero extra draw. An ammeter reads all downstream draws. A fuse opens above its current rating and stays open until Reset.

Battery starts at 100% by default, supplies 10 V with a 5 A default current limit and stores 10 watt-seconds per configured second. Voltage tapers over the last 5% of charge. Properties sets starting charge and seconds per bulb. Advanced sets the current limit. The lab cell starts empty with a default three-second reserve. Stores debit delivered power and keep 80% of accepted charging power. A flat store builds a small reserve before restarting on a weak source. Only a generating source can refill a main battery. Capacitors charge through an internal resistance, hold when isolated, supply current according to their voltage and switch digital inputs at 5 V.

A generator or turbine produces voltage according to shaft speed, up to 40 V. Electrical load slows the shaft. Generators on a motor drive share at most 65% of the drive’s electrical input. Solar output follows incident beam energy, including angle, filters and split beams. A wired light source can return at most 40% of its input through direct illumination before charging losses. The model uses classroom-scale ratings and losses. It does not simulate heat, electromagnetic fields or all possible mechanical energy transfers.

Powered electromagnets attract metal. Like poles repel and opposite poles attract. Copper and steel conduct across contacts within 0.6 units. Lightning pulses to the nearest eligible conductor within 230 times Strength scaled by supply voltage during the first 12 ticks of each 60-tick cycle.

## Wind turbine

The Wind turbine has a solid hub, tower and foot. The blades turn behind the play surface. Sample the actual hub after scaling, rotation and flipping. A Wind tunnel covers the hub when the point lies inside its rotated rectangle. Air jets use the same 260-unit reach, width and fixed blockers as ordinary airflow. A wired jet splits at most 45% of its input power among the turbines it reaches. An Air nozzle uses the same reach and blockers, follows its outlet direction and shares up to 3 W at full pressure.

Each Run tracks rotor speed and angle. One unit of speed produces 11 V and stores 5 watt-seconds of rotational energy. Below 0.06 speed the generator cuts out. Output is limited to 2.5 A and 25 W. Each tick debits delivered energy before the rotor accelerates toward the air speed or coasts to rest. Reversing the airflow reverses the blades and the generator supplies the same polarity. Reset starts still. The separate Windmill and steam Turbine retain their drive connections.

## Motor stops and stalls

A wired motor uses its terminal voltage for target speed and torque. Starting, stalling or lifting a heavy load increases demand. Coast contributes inertia and drag with no commanded torque. Brake applies the combined braking capacity of unpowered motors, capped at the remaining shared speed to prevent reversal. Lock holds each connected body’s angle after every integration substep, leaving translation free. A fixed member, contradictory ratio, ratchet, lock or projected obstruction gives an immediate warning under power. Otherwise 30 consecutive ticks of negligible angular travel trigger Stalled. The threshold scales down with the commanded speed and available acceleration. This is a motion estimate, not a torque measurement.

## Motor-driven winches

A belt turns the drum inside the winch housing. The belt ratio uses the housing diameter. Rope travel per tick is signed shaft velocity × spool radius / 2, converting Matter’s 60 Hz velocity to 120 Hz ticks. A positive turn winds in unless Reverse is enabled. A standalone winch turns 0.05 radians per tick times Built-in speed, preserving one unit per tick at diameter 40.

For taut direct ropes, the toy load estimate adds each attached body’s mass times the component of gravity along its line times spool radius. Slack and cut lines contribute nothing. A motor supplies 240 game units of torque times its Torque setting and voltage factor. Both values are scaled by their signed shaft ratios before comparison. Excess lifting demand stops the train with Overload. This estimate excludes friction, impacts and indirect loads such as cargo resting on a platform. A coasting shaft can unwind under gravity. Brake arrests the shaft and Lock holds it immediately.

The first rope to reach a configured limit stops all linked drums in that direction. A line starting outside the interval can move back toward it without jumping. A wire to a belted winch holds the drive while low. The housing stays fixed by default.

## Water Works

An active pump sends one drop every 12 ticks. Lines carry up to 2048 drops in total without pulling parts or colliding with scenery. Each trip uses the curve length at departure and pump strength. The hose hangs lower and follows moving ends. A T sends alternating drops down two connected branches or all drops through a single connection. A closed tap blocks arrivals while water beyond it keeps travelling. Flow × passes a fraction of incoming drops. A pump or funnel discards blocked drops, with no pressure buildup.

The wide half of a funnel collects inward-moving drops. A funnel outlet must discharge below the catch height. A pump can drive an uphill route. Free ends spray physical drops within the original 64-body limit. Nozzles give a faster jet, adjustable in Properties.

A tank, fillable pool, tipping bucket or ordinary bucket stores about one drop per 800 square units inside the walls. Starting water rounds to the nearest drop. Each stored drop adds 0.8 mass units to a movable container. The original Water region remains inexhaustible and can flood a dipped bucket. Tanks and fillable pools clip buoyancy against the walls and the horizontal waterline. They do not simulate waves or raise the level for displaced toys.

A tank or pool releases 15 drops per second by default while open. Before a stored drop leaves, it reserves a route through alternating junctions. A closed tap, a partial flow setting or an exit above the waterline can keep the drop in the vessel. Each tap saves its fractional allowance for the next attempt. A drop already travelling when a tap closes waits there. On an overflow line, excess water that cannot enter spills over the lip. Extra drops leave an upright full vessel by Overflow tube or spill over a lip. A tilt lowers the retaining lip. A full tipping bucket swings through 104 degrees and returns in 100 ticks. Large spills respect the free-drop limit.

## Water and wires

The Water contact is an idealised toy switch. A passing drop bridges its pads for 18 ticks without consuming the drop. Immersion closes the switch continuously. A gold wire must bring power to the contact. The separate Water level sensor emits a blue signal at its centre, ignoring stray drops. Below mode only emits inside the container. Both probes can overlap a tank, fillable pool or the original Water region without blocking moving parts. Surrounding water does not energise ordinary wires or parts.

Auto-fill accepts a single direct hose or tube to a tank or fillable pool. It waits if the tank starts between limits. At or below the low mark it starts, subject to normal power and signal controls. It stops at the upper mark rounded to the nearest drop, counting water in transit. A stopped pump draws no current. Draining as fast as the pump fills can prevent a rise. Close the drain or choose a drain speed below ten drops per second.

## Hydraulics

The gauge shows relative game pressure from 0 to 6. Each 200 units of vertical drop adds one pressure unit. Rising water loses the same amount. A tank uses the waterline at release and a funnel uses the catch height. A pump adds its Pressure setting times the supply voltage relative to 10 V, capped at twice the setting. Each gauge or hydraulic receiver samples this at its own inlet. A line with no positive pressure there stalls. Existing free jets and ordinary fittings retain their original rules.

Each arriving drop requests 12 units of plate travel divided by the piston area multiplier. Movement is limited to one unit per tick divided by area. The plate compares the mass carried along its axis, including stacked loads, with six times pressure times area. A heavy load stalls it. Fixed obstacles also stop it. After 36 ticks without a drop the pressure reading clears and the plate returns at one unit per tick. Cylinders consume water. This toy model omits return plumbing, trapped pressure and pipe friction.

A water motor accelerates toward 0.06 times the square root of pressure in radians per Matter frame, capped at 0.14. Each drop drives it for up to 12 ticks. Without flow the axle coasts. The shaft participates in the existing belt and gear solver. The motor discharges physical drops below its housing.

## Air Works

Air pressure is a relative game value from 0 to 100%. Each step reserves air from the previous state. Flow goes down a pressure difference in the direction of the arrow. One inlet accepts one hose. Two splitter branches share the transfer budget. Closing a valve keeps the upstream charge. A larger tank stores more at a given pressure. A motor, whistle, nozzle or piston continually exhausts air. Pistons share the plate load and travel model. The nozzle shares the jet’s line of sight. A balloon changes collision radius and vents on tap. With the optional heat vent, contact with a flame or a light ray also opens the vent for 30 ticks after the last contact. The automatic vent never earns the manual vent stamp. A launch empties its chamber and shares the 64-ball limit. The switch resets five percentage points below its trigger to avoid rapid flicker. Signal wires gate a powered compressor. These are play units for comparing machines.

## Factory Works

The centre of a moving parcel must enter a station. A scanner holds a matching signal for 20 ticks after exit. Put the diverter just below the scanner. It pushes once on entry. A wire flips its current direction. A press changes the label while enabled. Bins let mismatches through and remove accepted boxes. A queue gives each arrival a ten-tick pulse with a low tick in between. Batch counters count rising edges and hold their output at the target. A feeder drops up to 20 boxes, waits at a blocked outlet and shares a limit of 64 loose generated parcels. Delivery feedback cannot stop a box that is already falling.

## Shared interactions

- A feeder makes temporary parcels with the same density and grip as a placed parcel. Plates, sensors, claws, paint, sticky pads, jets, water, fields and transport see these bodies. A delivery or black hole releases their constraints. Generated boxes never enter a saved construction, inventory or score as additional built parts.
- Plates and motion sensors measure the projected size of a rotated box or the current radius of a round body in detector space. A Batch counter counts each incoming wire source’s rising edge separately. The ordinary Counter still watches one combined signal.
- Each powered motor contributes its own work to a shared shaft. Up to 65% of the combined input is available to the generators, divided between them. Coast adds no drive and leaves other inputs available. Brake and Lock still resist the shaft.
- At 10 V the standard compressor and water pump each use 10 W. Filling speed and Pressure multiply demand. One unit of air costs at least 10 watt-ticks. Exhausted air can drive a motor or nozzle. A pump drop carries the work paid over its 12-tick beat through fittings and storage. A full starting tank has 120 watt-ticks per drop. Each drop can power a water motor or wheel only once. Windmills and Wind turbines share a jet’s budget. Unwired toys and wind tunnels still work as independent sources.

- A teapot checks the line above the spout against fixed solid edges, sharing the intersection test with light. The steam picture and its push end at the same edge. Mesh lets steam through. Loose cargo can ride the jet.
- A portal needs another active portal. The next open one in placement order receives the toy. Switching an exit off removes it from the route. After a trip, the same toy waits 60 ticks before travelling again.
- A new speaker or air whistle signal within 240 units wakes Milo even in a muted game. Physical delivery puzzles still check for a bump.
