# How parts interact

Use this page when changing an existing part or adding one. [Object library](object-library.md) lists sizes and default coefficients. [Physics](physics.md) describes integration, signal timing, optics and limits. The table below assigns **every stable registry key to one primary family**. The regression suite checks that no key is missing or duplicated. A part can use several rules, for example a steel ball rolls, conducts, responds to magnets and depresses a plunger.

See the [part-by-part audit](interaction-audit.md) for discovery questions and follow-up ideas.

## Quick experiments

- Open **Quack & Roll Remix** and follow the first shot at 0.25× speed. Move the air jet a little to the right after Reset. Which bar plays first? Try a fixed platform just above the nozzle. Can the ball still reach the gong?

- Open **Robot patrol**. Move the right sensor towards the middle of the platform and watch where the bot turns. Change the second step to 3 seconds. Which change affects how far the bot walks?
- In **Catch the breeze**, hold the button to share wind power between a bulb and a battery. Release it to brighten the bulb.
- In **Solar recharge**, watch the daylight panel feed a button. Let the bulb empty the battery. Hold the button, then switch the bulb off. Compare how quickly the percentage rises.

- In **One-tap band**, hold the button through both beats. Release and tap again. Add Wait and Go to the end of the program and listen for a third beat.

- Open **Crate cascade**. Follow the bowling ball, plunger and four bursts at 0.25×. Try a tennis ball, a lower drop, moving one toy away or putting a wall between two bursts.
- Open **Splash or pop?**. Follow the drops into the bucket. Reset and tap the left toggle just after Play. A blue drop replaces the spark when the countdown stops.

- In **Candle rescue**, move the blue wall above the jet. Try again from the original setup and move the pump above the wick instead. Pin the crate to find out what starts both machines.
- In **Rainbow mystery**, switch the upper field on to block red or the lower one to block blue. Switch both off to restore white. Slide the upside-down prism until it misses one beam and compare the result.

- Open **Heavy lifting** at 1× gravity. Both spools start at 50. Try 20 on the right and watch the second bulb. Predict what will change if you try 30 instead. Can you find the largest spool that lifts the big crate?

- Open **Milo’s wake-up call**. Watch the lamp before the yarn reaches Milo. Move the bell and marble together to the far side of the board and compare the timing.

- Drop a tennis ball on a fresh trampoline. Watch the peaks shrink and the ball settle. In Properties enable **Powered trampoline** and repeat. A lightning bolt marks a launcher.
- Wire a plunger to a lamp and a counter. Drop a crate onto the centre of the red handle. The lamp stays lit under load and the counter advances once. Move the load away with a claw. A hit on the housing should do nothing.
- Hang a ball 100 units below an anchor with a 300-unit rope. The first 200 units are free travel. A winch must reel in the slack before it lifts the load.
- Compare a car above a gap, on ice and on a plank. Compare a steel ball and a beach ball in the same air jet. Put a fixed wall between the jet and its target.
- Lower one end of a raft into a pool. Buoyancy lifts the submerged side. Sink a bucket rim, raise the bucket and tip it to empty it.

## Registry coverage

| Family | Stable keys | Interaction and exceptions |
|---|---|---|
| Rolling bodies | marble steel rubber basket tennis wood bowl barrel beach golf poolball cork baseball yarn | Fall, collide, spin and lose energy. Steel also conducts and attracts magnets. Rolling drag applies during contact. |
| Blocks and supports | plank beam stone brick crate domino ice wall grip rail platform ramp counterweight raft hay cube | Carry loads and redirect impacts. A hard bowling or steel ball strike breaks loose crates. Beam conducts and feels off-centre magnetic pull. A raft can tip. |
| Elastic surfaces | foam spring | Foam is a rubber pad. Only the painted trampoline face has a special rebound. Powered mode supplies energy. |
| Breakage and finishes | glass sticky paint | Glass refracts light and breaks on sufficiently energetic direct impact. Sticky bonds have a load limit. Paint changes only the running copy. |
| Channels and filters | curve pipe mesh | Segmented walls guide loose bodies. Drops pass through mesh. |
| Open containers | bucket bin cart | Three solid walls. Movable vessels can flood. A basket latches a catch by centre entry. |
| Ground transport | car robot train skate | Car, robot and train require support to drive. Magnets pull the bot. Skateboard rolls passively. Wheels are illustrated on the chassis. |
| Living toys | cat mouse cheese fish duck toy | Cat wakes to nearby bells and instruments, chases loose yarn and prefers a mouse. The mouse seeks cheese, fish swims in pools, duck floats and the wind-up toy supplies its own hops. |
| Light bodies | balloon bubble | Rise and pop on contact or heat. Balloon lift scales with size and the cage protects balloons. |
| Contact controls | plunger button switch plate sensor | Cap contact holds the plunger. Impacts close a button briefly or flip a toggle. Both need an incoming supply. Plate and sensor sample local bounds. |
| Sound sources | bell keys drum chimes gong snare cymbal | Bell latches. Xylophone chooses a bar by position. Other instruments send impact pulses. |
| Driven surfaces | belt lift piston bumper claw | Conveyor needs top contact. Lift and piston respond to loads and fixed stops. Active bumper adds speed. A claw grips an eligible loose load within capacity. |
| Mechanical drives | motor gear rotor mixer ratchet pivot wheel flywheel swing | Axles stay centred. Motors, spinners and mixers apply limited torque. Gear pairs reverse direction. Ratchet resists reverse motion. With power off, a motor can coast, brake under torque limits or lock the entire drive. Powered motors warn when stalled. Pivot and wheels are passive. Rocker has an assisted swing. |
| Converters | waterwheel windmill turbine generator windturbine | Drops, airflow and steam turn the first three respectively. Generator and turbine produce electrical power from shaft rotation and slow under load. The three-bladed Wind turbine turns airflow into electricity directly. |
| Cable hardware | winch pulley scissors | A belt drives a winch drum. Smaller spools increase lifting capacity. A low wire holds the drive. Reel a direct rope, share its length, or cut a direct or flexible rope. Scissors leave chains and rods intact. |
| Air Works | compressor airtank airvalve airsplit airnozzle airpiston airmotor inflatable airlauncher airwhistle pressureswitch | Choose Air hose and tap a green inlet to pump air. Add a power wire to control it. |
| Factory Works | parcel reader diverter dispatch feeder stamper batch | Drop a parcel into a bin with the same label. Change the label in Properties. |
| Hydraulics | gauge ram hydrolift watermotor | Pressure moves a plate or turns an axle. A gauge passes water onwards. Larger piston areas trade distance for lifting force. |
| Water controls | watercontact levelsensor | A wet contact passes supplied power. A level marker sends a signal as the water crosses its centre. Auto-fill on a pump watches a directly connected tank or pool. |
| Water storage | tank basin tipper drain | Tanks and fillable pools collect drops, lift swimmers and drain when tapped. Overflow goes to a separate tube or spills out. A full tipping bucket pours and returns. Grates remove drops. |
| Plumbing | funnel tap junction elbow nozzle | A funnel catches falling drops. Taps stop or slow water, elbows turn it, and junctions alternate between two lines. Nozzles release physical drops. |
| Air and water | fan wind pump pool teapot | Jets steer loose toys, foam balls, popgun corks, drops and wooden slats. Fixed solids block the jet. Wind is a volume. Pumps emit temporary drops. Pools apply displacement and drag. Steam lifts toys and spins turbines. |
| Magnetism | magnet north south electro | Both poles pull steel. Like poles repel. The original magnet retains its Reverse repulsion option. Electromagnet strength depends on supplied voltage. |
| Fields | gravity float drag orbit vortex repel planet | Directional acceleration, cancellation, damping, inward pull, swirl, outward push or local orbital gravity. Cancellation is applied once. |
| Transport | portal blackhole whitehole wormhole | Portal follows placement order and skips closed exits. Cores absorb or eject by channel. Paired wormholes preserve velocity. Attached ropes can pull loads back. |
| Barriers | cage gate forcefield | Cage opens a hatch. Powered gate opens. Powered force field blocks bodies and light. |
| Action toys | dynamite tnt rocket cannon popgun glove candle | Timed or wired bursts, powered flight, temporary shots, a striking surface or a flame. A jet deflects a cork more than a foam ball under the same conditions. Fixed solids shield bursts. Nearby bursts can start waiting Remote TNT, ring bells and pop balloons or bubbles. A wet countdown stops. Water and forward air jets extinguish flames. |
| Automation | controller | Go and Back send control signals. Back also reverses a directly wired bot, car or train. Wait turns the signal off. A timed step ends after its duration and Until signal advances on a new input pulse. |
| Signals | timer counter and or not xor nand nor relay latch pulse toggle | One tick per wire edge. Timer and relay track time. Counter, latch, pulse and flip-flop retain state during the run. |
| Electrical supply | battery cell capacitor resistor fuse transformer tesla copper voltmeter ammeter | Wire power, store charge, limit or convert voltage, transmit across gaps or metal contacts and measure the circuit. |
| Indicators | lamp speaker party | Power controls light, sound or confetti. |
| Optical sources and sensors | laser flashlight receiver solar colorsensor photocell | Emit light, generate electrical power at a panel or turn a hit, colour or intensity into a signal. Laser can pop balloons and bubbles. |
| Optical paths | mirror prism lens splitter concave convex filter combiner grating fibre glassblock polarizer | Reflect, refract, focus, split, select, combine, diffract, transport or polarise rays. See the optical budgets in physics.md. |

## Rules shared across families

**Contact.** Use the actual contact normal and velocity at the contact point, including spin. The collision normal points from B to A. A support under A has an upward normal. Test local faces after rotation. Sensors and removed bodies do not provide traction. Contact begins during an adaptive substep. Traction uses the last completed contact list. Recorded taps and physical inputs feed the same 120 Hz circuit.

**Energy.** Passive parts may return stored energy from gravity, rotation, a stretched spring or a moving support. Avoid minimum launch speeds for passive contacts. The default pair rebound uses the higher Bounce setting times both surface retention factors, capped at 0.98. The passive trampoline uses its Bounce times (0.67 + 0.28 × load Bounce) times both retention factors. Normal speeds below 1, or 1.5 on a trampoline, have no elastic return. Sustained contacts do not renew restitution. Compression is a short illustration scaled by speed and mass. The powered launcher retains the old 17–42 speed range. Bumpers, motors, assisted toys and fantasy fields have explicit sources of motion.

**Materials.** In src/materials.ts each surfaces entry contains rebound retention and rolling resistance. Missing entries use 1 and 0.08 for a rolling body. Contact drag acts on tangential motion and spin. Friction controls sliding separately. The glass impact score uses half the closing speed times the square root of reduced mass capped at 4 mass units. A score above 3 breaks glass. Balloon and bubble thresholds use closing speed because they are fragile skins. Breaking and painting do not modify the source design.

**Controls.** A plunger has separate base, stem and cap shapes. Only a non-static solid on the outward cap face presses it. Cap travel is 25% of height. The first contact bridges 36 ticks so the load can follow the descending cap. Continued contact renews a four-tick grace period. The cap returns over 14 ticks. Manual taps and wire input also move it. A sustained signal produces one rising edge. For pressure over a wider area use a plate.

**Connections.** A direct rope only resists extension. A coil resists both directions with mass-sensitive stiffness and configurable damping. A rigid rod fixes distance. Hinges share an anchor. Chains and flexible ropes use weighted spans with scenery contact. Pulleys transfer a shared budget using projected speed, load and an allowance for wheel inertia. Open belts transmit the source width divided by target width. Crossed belts reverse this ratio. Direct belts retain 1∶1 rotation. A rigid rod on a motor follows its rotating pin. Meshed gears use negative diameter ratios. The solver projects angular momentum onto a shared shaft speed using reflected inertia. Contradictory ratios lock the assembly. Gold wires deliver power. Blue signals enable wired loads with a supply. A closed switch passes power. Both kinds use the same wire link.

**Actuators.** Heavy loads reduce acceleration. A lift or piston pauses if advancing would deepen penetration into fixed scenery. A claw has a nominal capacity of 12 mass units times Grip strength. Sticky bonds reject severe impacts and release under excessive applied force or separation. These are toy limits. Vehicles sample support and slope rather than simulating individual tyres. Belt force depends on grip, relative speed and load. Off-centre force turns round cargo.

**Environment.** Zero gravity and planetary replacement share a cancellation set. Separate planet pulls add. The strongest single immersion governs overlapping pools. Rectangular footprints use clipped area and centroid. Round parts use projected overlap. The original Water area can flood a dipped bucket, bin or cart. Buckets also catch drops and spill them when tilted. Tanks and fillable pools use a changing waterline to clip the submerged footprint. Pump drops are separate bodies. Fans use projected width, mass, distance and a centre ray against fixed solids. Balloons use area times diameter for lift. Magnetic range is 210 units with a softened boundary. Equal and opposite forces act on free pairs.

## Adding a part

1. Add the stable key to registry.ts, the table above and object-library.md. Choose material, collision shape, pinning, energy source and intended interaction partners. Register wire directions in sendsPower and takesPower, electrical sources in carriesPower and loads in electricLoad. Set zones, drives and labArtwork membership explicitly where applicable.
2. Choose the owner. Use materials.ts for strikes and surfaces, interactions.ts for traction, magnets and jets, connections.ts for constraint and drive rules, effects.ts and water.ts for fields, actions.ts for moving tools, logic.ts and electric.ts for signals, and science.ts and optics.ts for transport and light.
3. Put transient state on Run or a run-owned object. Clone the construction, preserve indices, skip removed bodies and clean up constraints. Use subset() for graph copies. Keep user settings optional and validate them in share.ts. Document missing-field behaviour.
4. Add artwork, a guide, two partner examples and any Properties controls. Ensure moving surfaces and artwork agree when rotated, flipped, paused or replayed.
5. Test the positive case and a near miss, weak and strong impacts, reversed placement, blocked motion, power loss, reset, replay and a portable round trip where relevant. Run npm test, then node --experimental-strip-types tests/pairs.mjs for the one-second default-pair sweep. The sweep checks finite motion, bounds and extreme speeds. It cannot establish that every possible construction behaves correctly.

## Try the same job two ways

Drop a parcel on a pressure plate. Wire the plate and a battery to a bulb. Swap the parcel for a feeder. Both should light the bulb. Now try a loose plank, first flat and then upright. For two simultaneous deliveries, connect both bins to a single Batch counter and set Order size to 2.

Connect an Air motor to a Generator with a belt. Add a bulb and feed the motor from a compressor. Wire a battery to the compressor and return the generator output to the battery. Watch the charge fall. Try a second motor on the belt and set its stop mode to Coast.

**Goals and guides.** Fill the bucket and Through the grate now require a full bucket. A splash still satisfies a task that specifically asks you to catch a splash. A bell can wake Milo. Puzzles that ask you to deliver a particular toy still require a physical meeting. Popping a balloon or breaking glass requires that event, even in an older shared design. Swallowing a part in a black hole does not count.

Try Battery → Button → Rechargeable battery. Hold and release the button to charge in bursts. Wire Battery → Resistor → Voltmeter → Light bulb. Compare the reading with and without the bulb. For a sound on every matching parcel use Chimes and leave a gap between boxes. A Bell remembers the first signal.

**Try a prediction.** In Steam shield, lift the solid shelf above the turbine and press Play again. In Portal detour, tap the switch before the marble falls. In Beam breather, move the laser higher. Can the inflatable balloon still grow past the beam? Turn off its automatic vent in Properties and compare.
