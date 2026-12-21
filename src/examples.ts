import type { PartKey } from "./registry.ts";
type Example = [partner: PartKey, instruction: string];
export const interactions: Record<string, [Example, Example]> = {
  concave: [
    [
      "laser",
      "Stack two lasers on the left. Aim one above the middle and one below.",
    ],
    ["photocell", "Move the light switch to the spot where the beams meet."],
  ],
  convex: [
    ["laser", "Move the mirror up and down to sweep the reflected ray."],
    [
      "receiver",
      "Place a laser eye beside the laser. Can you bounce the beam into the eye?",
    ],
  ],
  filter: [
    ["laser", "Put a blue filter in a white beam. What colour comes out?"],
    [
      "colorsensor",
      "Set the colour sensor to match the filter. Aim the beam at the sensor to send a signal.",
    ],
  ],
  combiner: [
    ["laser", "Mix red, green and blue beams. Can you make white light?"],
    [
      "colorsensor",
      "Mix red and green beams. Aim the new beam at a sensor set to yellow.",
    ],
  ],
  grating: [
    [
      "laser",
      "Aim a white laser from the left. Which colour stays closest to the middle?",
    ],
    ["filter", "Put a red filter first to create three red rays."],
  ],
  fibre: [
    [
      "wall",
      "Put one end on each side of a wall. Can you send light through the wall?",
    ],
    ["laser", "Turn the far end to send a blue beam around a corner."],
  ],
  photocell: [
    [
      "splitter",
      "Aim the reflected beam at the switch. Change Reflected share until the switch turns on.",
    ],
    [
      "lamp",
      "Wire the switch and a battery to the bulb. Block the beam with a crate. What happens to the bulb?",
    ],
  ],
  glassblock: [
    [
      "laser",
      "Angle the block across a white laser to move the beam sideways.",
    ],
    [
      "pool",
      "Aim a beam at water and glass at the same angle. How do the paths differ?",
    ],
  ],
  polarizer: [
    ["laser", "Send one laser through two filters and turn the second slowly."],
    [
      "photocell",
      "Set the light switch to a low threshold. How far can you turn the filter before the switch turns off?",
    ],
  ],
  flashlight: [
    ["solar", "Can you light two solar panels with one wide beam?"],
    ["concave", "Aim the cone at a curved mirror to gather the light."],
  ],
  north: [
    ["south", "Put a loose south magnet nearby. Watch the gap get smaller."],
    ["steel", "Can you hold a steel ball above the floor with a magnet?"],
  ],
  south: [
    ["north", "Put a loose north magnet nearby. Which way does it move?"],
    ["beam", "Unpin a steel beam to lift one end with a magnet."],
  ],
  electro: [
    [
      "switch",
      "Wire Battery → Toggle → Electromagnet. Turn the toggle off to drop a steel ball.",
    ],
    [
      "steel",
      "Place a loose steel ball just below the electromagnet. Can you lift it?",
    ],
  ],
  cell: [
    [
      "button",
      "Wire Battery → Button → Rechargeable battery. Hold the button to charge, then let go.",
    ],
    [
      "lamp",
      "Charge the battery, then turn off its power supply. How long does the bulb stay lit?",
    ],
  ],
  capacitor: [
    ["battery", "Wire a battery to the capacitor and watch its bars fill."],
    [
      "bell",
      "Wire the capacitor to a bell. Listen for the bell when the charge reaches 5 volts.",
    ],
  ],
  resistor: [
    [
      "battery",
      "Wire Battery → Resistor → Voltmeter → Light bulb. Remove the bulb. Does the reading change from 5 V to 10 V?",
    ],
    ["fuse", "Put a resistor before the fuse to lower the current."],
  ],
  fuse: [
    [
      "transformer",
      "Wire Battery → Transformer → Fuse → Light bulb. Raise the voltage until the fuse trips.",
    ],
    ["resistor", "Add a resistor before the fuse. Can you keep the bulb lit?"],
  ],
  transformer: [
    ["battery", "Start with a 10 V battery. Can you get 20 V out?"],
    [
      "voltmeter",
      "Wire the transformer to a voltmeter. Check your prediction.",
    ],
  ],
  tesla: [
    ["copper", "Place a copper strip nearby and wire it to a bell."],
    [
      "steel",
      "Roll a steel ball past the generator. Can you make the spark jump to the ball?",
    ],
  ],
  copper: [
    ["beam", "Lay a steel beam across two strips so it touches both."],
    [
      "lamp",
      "Wire the last strip to a bulb. Move the strips apart. When does the bulb go dark?",
    ],
  ],
  voltmeter: [
    [
      "generator",
      "Use a motor to spin a generator. How does speed affect the voltage?",
    ],
    [
      "transformer",
      "Wire a transformer to the meter. Change Turns ratio and check the reading.",
    ],
  ],
  ammeter: [
    [
      "resistor",
      "Put a resistor before the meter. Raise the resistance and watch the reading.",
    ],
    ["fuse", "Read the current and choose a fuse limit slightly above it."],
  ],
  mirror: [
    ["laser", "Send a beam from the left to a mirror tilted at 45°."],
    [
      "receiver",
      "Put a laser eye below the mirror to catch the beam as it bounces down.",
    ],
  ],
  prism: [
    [
      "laser",
      "Choose White to make a rainbow. Switch to blue and see just one ray bend.",
    ],
    [
      "colorsensor",
      "Turn the second prism upside down. Use a sensor set to white to check the new beam.",
    ],
  ],
  lens: [
    [
      "laser",
      "Slide the lens up. Watch the beam turn upwards as it crosses the lower half.",
    ],
    [
      "solar",
      "Put a panel above the original beam and increase Strength until it lights.",
    ],
  ],
  splitter: [
    [
      "mirror",
      "Place a mirror below the splitter. Can you turn the lower beam to the right?",
    ],
    ["solar", "Power two panels at once with a single laser."],
  ],
  colorsensor: [
    [
      "prism",
      "Set the sensor to green. Move it into the middle ray from a prism.",
    ],
    ["bell", "Wire it to a bell to hear when the colours match."],
  ],
  solar: [
    [
      "motor",
      "Wire the panel to a motor. How far can you tilt the panel before the motor stops?",
    ],
    [
      "crate",
      "Drop a crate through the beam. Watch the motor as the light returns.",
    ],
  ],
  whitehole: [
    ["blackhole", "Drop a marble into a black hole on the same channel."],
    [
      "laser",
      "Shine a beam into a matching black hole and rotate the white hole to aim the light.",
    ],
  ],
  wormhole: [
    ["marble", "Roll a marble into the centre and catch it at the other end."],
    [
      "prism",
      "Catch the blue ray in one wormhole. Put a blue sensor in the beam at the other end.",
    ],
  ],
  planet: [
    [
      "marble",
      "Leave a marble two planet widths from the centre and press Play.",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Gravity planet. Turn the toggle off when the marble moves to the right.",
    ],
  ],
  forcefield: [
    [
      "timer",
      "Wire a battery and a timer to the force field. Watch the barrier come and go.",
    ],
    ["rubber", "Drop a rubber ball on the lit field and watch it rebound."],
  ],
  blackhole: [
    [
      "switch",
      "Wire Battery → Toggle → Black hole. Tap the toggle during Play to start the pull.",
    ],
    [
      "marble",
      "Roll marbles past the edge of the dotted circle. Raise Strength to catch faster ones.",
    ],
  ],
  marble: [
    ["plank", "Tilt the plank towards a gap and roll the marble off its end."],
    ["bell", "Put a bell below the gap. Can you make the marble ring it?"],
  ],
  steel: [
    ["magnet", "Place a magnet beside the falling ball to bend its path."],
    [
      "glass",
      "Drop the ball from high above a glass panel. How high is high enough to break it?",
    ],
  ],
  rubber: [
    ["foam", "Angle the pad to bounce the ball sideways."],
    ["bin", "Move the basket to catch the second bounce."],
  ],
  basket: [
    ["spring", "Tilt the trampoline to launch a high shot."],
    ["bin", "Put the basket near the top of the ball’s path. Can you score?"],
  ],
  tennis: [
    ["wall", "Bounce the ball off a wall to send it back."],
    ["snare", "Let the ball bounce onto the drum. Listen for a sharp beat."],
  ],
  wood: [
    ["pool", "Drop it into water and watch it bob back up."],
    [
      "pivot",
      "Put a ball near one end of the seesaw. Where would you put a second ball to balance it?",
    ],
  ],
  bowl: [
    [
      "domino",
      "Roll the ball into the first domino. How many can you knock over?",
    ],
    ["pivot", "Drop it on one end to fling a lighter toy from the other."],
  ],
  balloon: [
    ["plank", "Unpin the plank. How many balloons can lift it?"],
    [
      "scissors",
      "Place the brass screw over the rope. Tap the scissors during Play to let the balloon go.",
    ],
  ],
  plank: [
    ["marble", "Raise one end and start the marble just above it."],
    ["crate", "Bridge two ledges and push a crate across."],
  ],
  beam: [
    ["winch", "Unpin the beam and attach a rope from the winch to lift it."],
    [
      "magnet",
      "Bring the magnet close to one end of a loose beam to pull it sideways.",
    ],
  ],
  stone: [
    [
      "pivot",
      "Set a block on one end of the seesaw. Watch the other end rise.",
    ],
    ["belt", "Use the conveyor to carry the block to a drop."],
  ],
  brick: [
    ["platform", "Stack a short tower on the platform."],
    [
      "glove",
      "Aim the glove at a bottom brick. Tap the glove during Play to knock the wall down.",
    ],
  ],
  crate: [
    [
      "bowl",
      "Drop the bowling ball from high above a loose crate. Try a lower drop.",
    ],
    [
      "plate",
      "Drop the crate onto the plate. Wire the plate and a battery to the same bulb.",
    ],
  ],
  domino: [
    ["glove", "Aim at the top of the first domino. Tap the glove during Play."],
    ["bell", "Put the bell close enough for the last domino to hit it."],
  ],
  glass: [
    ["bowl", "Drop the ball from high up to smash the floor."],
    ["bin", "Place the basket underneath to catch the ball."],
  ],
  ice: [
    ["skate", "Angle the skateboard to match the slide for a quick start."],
    [
      "crate",
      "Race two crates down matching slopes. Use ice for one and wood for the other.",
    ],
  ],
  foam: [
    ["tennis", "Drop a tennis ball above one end and watch the bounce."],
    ["bell", "Can you bounce a ball off the pad and into the bell?"],
  ],
  wall: [
    ["belt", "Place a wall at the end of a belt to collect cargo."],
    ["poolball", "Tilt the wall to bounce the ball around a corner."],
  ],
  grip: [
    ["hay", "Slide the bale onto the mat to slow it down."],
    ["cube", "Compare how far a slippery cube travels on the same mat."],
  ],
  spring: [
    ["basket", "Launch the ball over a low wall."],
    [
      "keys",
      "Tilt the trampoline. Can you land the ball on a different coloured bar?",
    ],
  ],
  belt: [
    [
      "crate",
      "Place two crates a little apart on the conveyor. Can you deliver them one at a time?",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Conveyor. Tap the toggle to start or stop the belt.",
    ],
  ],
  pivot: [
    [
      "counterweight",
      "How close to the middle can you put the weight and still lift the other end?",
    ],
    ["marble", "Balance a marble at one end and drop a load on the other."],
  ],
  wheel: [
    ["motor", "Change the motor speed. What happens to the wheel?"],
    [
      "generator",
      "Add a drive belt from the wheel to a generator to make electricity.",
    ],
  ],
  fan: [
    [
      "cannon",
      "Aim the jet up at the ball’s path. If the ball misses the jet, move it closer to the cannon.",
    ],
    ["candle", "Turn the jet sideways and aim at the wick."],
  ],
  magnet: [
    ["steel", "How far away can the ball start and still reach the magnet?"],
    ["beam", "Unpin the beam and use Reverse on the magnet to push it away."],
  ],
  bell: [
    ["marble", "Roll a marble into its side for a finish signal."],
    [
      "party",
      "Wire the bell to Confetti. Can you make a shower of colour at the finish line?",
    ],
  ],
  bin: [
    ["rail", "Stop the rail just above the opening to deliver marbles."],
    [
      "drag",
      "Put a slow zone over the rim. Can you keep the ball from bouncing out?",
    ],
  ],
  motor: [
    ["gear", "Place a second gear against the first. Which way does it turn?"],
    ["switch", "Wire Battery → Toggle → Motor. Tap the toggle in Play."],
  ],
  gear: [
    [
      "motor",
      "Touch the gear to the motor’s rim. Try a smaller gear. Does it turn faster?",
    ],
    [
      "generator",
      "Connect a drive belt from the gear to a generator across the board.",
    ],
  ],
  rotor: [
    [
      "beach",
      "Drop a beach ball beside a moving arm. Where does the ball land?",
    ],
    [
      "timer",
      "Wire a timer and a battery to the spinner. Watch it start and stop.",
    ],
  ],
  gate: [
    ["marble", "Rest a marble on the door and adjust Delay to time its drop."],
    ["plate", "Wire the plate to the door so a passing load opens it."],
  ],
  lift: [
    [
      "crate",
      "Put the crate in the middle. Try a heavier crate and time the trip.",
    ],
    [
      "button",
      "Wire Battery → Button → Elevator. Let go of the button halfway up.",
    ],
  ],
  piston: [
    ["crate", "Turn the piston sideways to push the crate across a floor."],
    [
      "switch",
      "Wire Battery → Toggle → Piston. Tap the toggle to pause the push.",
    ],
  ],
  battery: [
    [
      "switch",
      "Wire Battery → Toggle → Light bulb. Turn the toggle off to save charge.",
    ],
    [
      "solar",
      "Aim a laser at the panel. Wire the panel to the battery to recharge it.",
    ],
  ],
  switch: [
    ["battery", "Start at the battery and connect it to the toggle."],
    [
      "lamp",
      "Wire the powered toggle to the bulb. Tap it during Play to let power through.",
    ],
  ],
  button: [
    ["battery", "Wire a battery into the button to supply power."],
    [
      "fan",
      "Wire Battery → Button → Air jet. Hold the button for a blast of air.",
    ],
  ],
  plate: [
    [
      "crate",
      "Can you make a crate hold the plate down longer than a rolling ball?",
    ],
    [
      "lamp",
      "Wire the plate and a battery to the bulb to show when a delivery arrives.",
    ],
  ],
  controller: [
    ["robot", "Make the first Go step longer. How far does the bot walk now?"],
    [
      "button",
      "Wire Battery → Button → Program board. Start with Wait until signal. Tap the button during Play.",
    ],
  ],
  timer: [
    ["drum", "Wire the timer to the drum for a repeating beat."],
    ["counter", "Send the same beat to a counter to count the strikes."],
  ],
  sensor: [
    ["car", "Run the car just above the lens to detect its arrival."],
    [
      "speaker",
      "Wire the sensor and a battery to the speaker for a passing chime.",
    ],
  ],
  lamp: [
    ["battery", "Wire a battery to the bulb. How long does the bulb stay lit?"],
    ["timer", "Change Delay on the timer. Can you make the bulb blink faster?"],
  ],
  speaker: [
    [
      "button",
      "Wire Battery → Button → Speaker. Tap the button to ring your doorbell.",
    ],
    ["timer", "Connect a timer and a battery for a repeating reminder."],
  ],
  counter: [
    [
      "button",
      "Wire Battery → Button → Counter. Tap three times. Let go between taps.",
    ],
    [
      "party",
      "Wire the counter to confetti for a surprise at the target count.",
    ],
  ],
  and: [
    [
      "switch",
      "Wire a battery to two toggles. Connect both toggles to the gate and turn them on.",
    ],
    [
      "lamp",
      "Wire the gate and a battery to the bulb. Turn either toggle off to darken it.",
    ],
  ],
  or: [
    [
      "button",
      "Wire a battery to two buttons. Connect both buttons to the gate. Try each button on its own.",
    ],
    [
      "fan",
      "Wire the gate and a battery to the jet so either button makes wind.",
    ],
  ],
  not: [
    [
      "plate",
      "Try rolling a ball over the plate. How long does the signal stay off?",
    ],
    [
      "lamp",
      "Wire the gate and a battery to the same bulb. Drop a crate onto the plate to turn the light off.",
    ],
  ],
  pool: [
    ["duck", "Set the duck just above the surface to see it float."],
    ["steel", "Drop a steel ball beside the duck. Which one sinks?"],
  ],
  gravity: [
    ["marble", "Place a marble inside and watch it rise at normal gravity."],
    [
      "switch",
      "Wire Battery → Toggle → Gravity zone. Turn the zone off to let the marble fall.",
    ],
  ],
  drag: [
    ["rocket", "Put a slow zone across the flight path to brake the rocket."],
    ["bin", "Place the zone over the basket. Can you keep a fast ball inside?"],
  ],
  portal: [
    ["rail", "Place the first portal across the path of a rolling marble."],
    ["bin", "Put the next portal above the basket to deliver the marble."],
  ],
  wind: [
    [
      "balloon",
      "Put the tunnel across a rising balloon’s path to change lanes.",
    ],
    [
      "windmill",
      "Put the centre of the windmill inside the tunnel to spin the blades.",
    ],
  ],
  party: [
    ["bell", "Wire the bell to confetti to celebrate the first hit."],
    [
      "counter",
      "Wire a counter to Confetti. Can you make it pop on the third delivery?",
    ],
  ],
  duck: [
    ["pool", "Drop the duck into deep water to watch it float."],
    ["wind", "Blow across the surface to send the duck sailing."],
  ],
  robot: [
    [
      "switch",
      "Wire Battery → Toggle → Wind-up bot. Tap the toggle to start the bot.",
    ],
    ["magnet", "Put a magnet behind the bot and try Reverse."],
  ],
  cat: [
    ["mouse", "Place a mouse nearby to start a chase."],
    [
      "bell",
      "Wire Milo and a battery to a bulb. Ring a bell nearby. What happens when Milo wakes up?",
    ],
  ],
  car: [
    ["sensor", "Drive above a sensor to trigger a finish signal."],
    [
      "switch",
      "Wire Battery → Toggle → Toy car. Tap the toggle to start the car.",
    ],
  ],
  bubble: [
    ["wind", "Blow the bubble sideways through open space."],
    ["laser", "Aim a beam across its route to pop it."],
  ],
  curve: [
    ["marble", "Drop the marble near the rim to make it roll back and forth."],
    ["rail", "Feed the high end from a sloping rail for extra speed."],
  ],
  rail: [
    [
      "golf",
      "Put one rail below the end of another. Can you make the golf ball change direction?",
    ],
    ["keys", "End the rail above a chosen bar to play a note."],
  ],
  platform: [
    ["domino", "Stand the dominoes in a row along the platform."],
    [
      "lift",
      "Place an elevator beside the edge to carry cargo to the next floor.",
    ],
  ],
  ramp: [
    ["barrel", "Release a barrel at the high end for a rolling start."],
    ["bell", "Put a bell in the exit path for a finish line."],
  ],
  barrel: [
    ["ramp", "Raise one end of the ramp. Does the barrel roll further?"],
    ["brick", "Roll into a stack of bricks and see how many topple."],
  ],
  skate: [
    ["ice", "Start the deck just above the slide at the same angle."],
    ["bell", "Place the bell at the foot of the hill for a race finish."],
  ],
  cart: [
    ["marble", "Drop a few marbles into the cart through the top."],
    [
      "belt",
      "Put the loaded cart on a conveyor. Can you deliver the marbles without spilling any?",
    ],
  ],
  pulley: [
    [
      "counterweight",
      "Start a rope at the pulley and attach it to a weight on one side.",
    ],
    [
      "bucket",
      "Start a second rope at the same pulley and attach it to a lighter bucket.",
    ],
  ],
  claw: [
    [
      "switch",
      "Wire Battery → Toggle → Claw. Tap the toggle to grab or drop a crate.",
    ],
    ["crate", "Try a heavier crate. How much grip does the claw need?"],
  ],
  gauge: [
    [
      "pump",
      "Move the pump higher than the gauge. Does the needle move farther?",
    ],
    [
      "tank",
      "Run a tube from a full tank above the gauge. Open the drain and watch the pressure fall.",
    ],
  ],
  hydrolift: [
    ["crate", "Can you lift two crates with the same pump?"],
    [
      "tap",
      "Put a water tap between the pump and the lift. Close it to lower the platform.",
    ],
  ],
  ram: [
    [
      "crate",
      "Place a crate to the right on a level track. Connect the piston to a pump.",
    ],
    [
      "gauge",
      "Run a tube from the pump to the gauge and another to the piston. Try a larger piston area.",
    ],
  ],
  compressor: [
    ["airtank", "Connect the compressor to the tank. Watch the pressure rise."],
    [
      "switch",
      "Wire Battery → Toggle → Air compressor. Tap the toggle to start or stop the compressor.",
    ],
  ],
  airtank: [
    [
      "airvalve",
      "Connect the valve to the tank’s outlet. Close it while the tank fills.",
    ],
    [
      "airmotor",
      "Connect the tank to an air motor. Set Starting air to 100% in Properties. How long does the motor spin?",
    ],
  ],
  airvalve: [
    ["compressor", "Attach a hose from the compressor to the valve."],
    [
      "airpiston",
      "Connect the valve to a piston. Close the valve and watch the plate drop.",
    ],
  ],
  airsplit: [
    [
      "airmotor",
      "Attach a motor to each outlet. Can one compressor spin both?",
    ],
    [
      "airvalve",
      "Put a valve on one side. Close it and watch the motor on the other side.",
    ],
  ],
  airnozzle: [
    ["marble", "Rest the marble just above the nozzle."],
    ["windmill", "Aim the nozzle up at the blades. Can you make them spin?"],
  ],
  airpiston: [
    ["crate", "Set a crate on the plate before you press Play."],
    [
      "airvalve",
      "Put a valve in the hose. Close it to let the plate slide back down.",
    ],
  ],
  airmotor: [
    [
      "generator",
      "Connect a drive belt from the motor to a generator. Wire the generator to a bulb.",
    ],
    ["airtank", "Connect a full tank to the motor. How long does it spin?"],
  ],
  inflatable: [
    ["crate", "Put a crate on top and watch it rise."],
    [
      "laser",
      "Turn on venting in Properties. Aim just below the balloon and let it grow into the beam.",
    ],
  ],
  airlauncher: [
    ["bell", "Aim up at a bell to hear a hit."],
    ["airtank", "Connect a full tank. How many shots can you get?"],
  ],
  airwhistle: [
    [
      "airvalve",
      "Open the valve, then quickly close it. Can you play a short note?",
    ],
    ["cat", "Set a whistle beside Milo. Open the valve and watch his ears."],
  ],
  pressureswitch: [
    [
      "bell",
      "Wire the switch to a bell. Listen for the bell as the tank fills.",
    ],
    [
      "compressor",
      "Choose Signal below trigger. Wire the switch and a battery to the compressor. When does it stop?",
    ],
  ],
  parcel: [
    [
      "belt",
      "Put the bin under the end of a conveyor. Can you deliver a parcel?",
    ],
    [
      "reader",
      "Send the parcel past a scanner with the same label. Watch for a green flash.",
    ],
  ],
  reader: [
    [
      "diverter",
      "Wire the scanner to the diverter. If the arrow turns back too soon, move the scanner closer.",
    ],
    [
      "chimes",
      "Wire the scanner to Chimes. Space the boxes out to hear each match.",
    ],
  ],
  diverter: [
    [
      "reader",
      "Put the scanner just above the arrow. Run a signal wire from the scanner to the diverter.",
    ],
    [
      "dispatch",
      "Place a bin below the arrow on each side. Can you send a parcel to each bin?",
    ],
  ],
  dispatch: [
    [
      "batch",
      "Wire the bin to the batch counter. Watch the count go up with each delivery.",
    ],
    ["feeder", "Place a feeder above the bin. How many parcels match?"],
  ],
  feeder: [
    ["dispatch", "Match the labels and keep the drop clear."],
    [
      "batch",
      "Wire the batch counter to the feeder. Choose Stop on signal in Advanced to stop at your target.",
    ],
  ],
  stamper: [
    [
      "parcel",
      "Choose a blue diamond on the press. Drop a parcel with a red circle through it.",
    ],
    [
      "dispatch",
      "Match the press label to the bin. Can you deliver a parcel that started with a different label?",
    ],
  ],
  batch: [
    [
      "bell",
      "Wire the counter to the bell. Listen for the bell when the last parcel arrives.",
    ],
    [
      "feeder",
      "Wire the counter to the feeder. Choose Stop on signal on the feeder to end the batch.",
    ],
  ],
  watermotor: [
    [
      "generator",
      "Connect a drive belt from the motor to a generator. Wire the generator to a bulb.",
    ],
    ["drain", "Move the drain sideways. Where do the drops land?"],
  ],
  watercontact: [
    [
      "battery",
      "Wire Battery → Water contact → Light bulb. Watch the bulb when a drop touches the pads. Only try this in the game.",
    ],
    [
      "pump",
      "Aim the pump at the pads, then move it away. How long does the bulb stay lit?",
    ],
  ],
  levelsensor: [
    [
      "tank",
      "Move the mark higher and fill the tank again. Does the bell ring sooner or later?",
    ],
    [
      "bell",
      "Try the same sensor in a pool. How low can you put the mark before the bell rings straight away?",
    ],
  ],
  tank: [
    [
      "pump",
      "Run a tube into the tank. Tap the tank during Play to let the water out.",
    ],
    [
      "basin",
      "Connect an Overflow tube to a pool below the tank. What happens when the tank fills up?",
    ],
  ],
  basin: [
    ["duck", "Put a duck inside, then pump water in to raise it."],
    [
      "drain",
      "Connect a hose from the pool to a drain below it. Tap the pool during Play to let water out.",
    ],
  ],
  drain: [
    [
      "tank",
      "Run a tube from the bottom of the tank to the drain. Tap the tank during Play.",
    ],
    ["nozzle", "Aim the nozzle at the grate and watch the drops disappear."],
  ],
  tipper: [
    [
      "pump",
      "Fill the bucket through a hose. How long does it take to tip twice?",
    ],
    [
      "bucket",
      "Put a second bucket lower and to the right to catch the splash.",
    ],
  ],
  nozzle: [
    ["pump", "Choose Flexible hose at the pump, then tap this nozzle."],
    [
      "waterwheel",
      "Aim the jet just to one side of the axle to spin the wheel.",
    ],
  ],
  tap: [
    [
      "pump",
      "Set Flow to 0.5 in Properties. Does a bucket take twice as long to fill?",
    ],
    [
      "bucket",
      "Point the outlet down into a bucket. Can you let just one drop through?",
    ],
  ],
  junction: [
    [
      "pump",
      "Watch the first four drops from the pump. Can you predict where the fifth will go?",
    ],
    ["nozzle", "Add two nozzles. Which side gets the first drop?"],
  ],
  funnel: [
    [
      "pump",
      "Aim a pump into the wide end. How far can you move the pump before the drops miss?",
    ],
    [
      "nozzle",
      "Connect a hose to a lower nozzle. Raise it above the funnel and try again.",
    ],
  ],
  elbow: [
    ["pump", "Pump water into the joint. Watch the drops turn the corner."],
    ["tap", "Put a tap on the far side of the bend to stop the flow."],
  ],
  pump: [
    [
      "waterwheel",
      "Aim the water at one side of the wheel. What happens if you aim at the other side?",
    ],
    ["candle", "Aim the stream at the flame to put it out."],
  ],
  bucket: [
    ["pump", "Aim the pump into the open top. How much water can you catch?"],
    [
      "pulley",
      "Hang a bucket and a weight on opposite sides of a pulley. Fill the bucket and watch it move.",
    ],
  ],
  pipe: [
    ["golf", "Tilt the pipe and line up the ball with its upper opening."],
    [
      "pump",
      "Aim the pump into the top of the pipe. Where do the drops come out?",
    ],
  ],
  sticky: [
    ["crate", "Place the pad at the end of a conveyor to stop a crate."],
    ["marble", "Set the pad at the bottom of a chute to catch a marble."],
  ],
  mouse: [
    [
      "cheese",
      "Move the first piece of cheese. Which way does the mouse run now?",
    ],
    ["cat", "Start the cat a short distance behind the mouse for a chase."],
  ],
  cheese: [
    ["mouse", "Move the cheese to the other side to reverse the chase."],
    [
      "belt",
      "Carry the cheese along a belt to give the mouse a moving target.",
    ],
  ],
  fish: [
    ["pool", "Start the fish underwater with room to swim sideways."],
    ["wall", "Add a wall at each end of the water to keep the fish inside."],
  ],
  train: [
    [
      "switch",
      "Wire Battery → Toggle → Model train. Tap the toggle when you want the train to leave.",
    ],
    ["chimes", "Put chimes at the end of the track for an arrival sound."],
  ],
  toy: [
    ["platform", "Leave room for the toy to hop along a long platform."],
    [
      "bell",
      "Place the bell just above the toy’s path. Can you make it ring at the top of a jump?",
    ],
  ],
  keys: [
    [
      "marble",
      "Drop a marble onto a coloured bar. Move it to the next bar. Is the note higher or lower?",
    ],
    ["rail", "End two rails over different bars to make a two-note tune."],
  ],
  paint: [
    [
      "crate",
      "Slide a crate into the pot. Press Reset to bring back the original colour.",
    ],
    [
      "wood",
      "Roll the ball through two pots of different colours. Which colour does it keep?",
    ],
  ],
  scissors: [
    [
      "balloon",
      "Tie a balloon to a plank. Cut the rope to let the balloon rise.",
    ],
    ["timer", "Wire a timer to the scissors for an automatic cut."],
  ],
  cage: [
    [
      "balloon",
      "Can you release the balloon just in time to ring a bell above the cage?",
    ],
    [
      "marble",
      "Flip the cage so its hatch opens downwards and drops the marble.",
    ],
  ],
  plunger: [
    ["tnt", "Wire the plunger to the toy TNT for a burst on demand."],
    ["crate", "Drop the crate onto the red handle to hold the plunger down."],
  ],
  dynamite: [
    [
      "pump",
      "Can you get a drop of water onto the toy before the countdown ends?",
    ],
    [
      "button",
      "Wire Battery → Button → Dynamite. Tap the button to start the countdown.",
    ],
  ],
  tnt: [
    ["plunger", "Wire the plunger to the TNT and tap it during Play."],
    ["bell", "Place the bell close enough for the confetti burst to ring it."],
  ],
  candle: [
    ["bubble", "Aim the flame into the path of a drifting bubble."],
    ["pump", "Send a stream of drops onto the flame to put it out."],
  ],
  rocket: [
    [
      "switch",
      "Wire Battery → Toggle → Star rocket. Tap the toggle to launch.",
    ],
    [
      "sensor",
      "Place the sensor below the rocket’s path. Aim the lens at the spot where the rocket takes off.",
    ],
  ],
  cannon: [
    [
      "fan",
      "Can you hit two different targets by switching the jet on and off?",
    ],
    ["timer", "Wire a timer to the cannon for repeated shots."],
  ],
  popgun: [
    [
      "domino",
      "Aim at the top of the first domino. Can you knock down the whole row?",
    ],
    [
      "fan",
      "Fire across an air jet. Move the jet closer to the popgun and watch where the cork lands.",
    ],
  ],
  glove: [
    ["crate", "Set a crate just beyond the glove and tap to push it."],
    ["plate", "Wire the plate to the glove for a punch when cargo arrives."],
  ],
  mixer: [
    ["marble", "Drop marbles beside the spinning arm to scatter them."],
    [
      "switch",
      "Wire Battery → Toggle → Mixer. Tap the toggle to start the paddle.",
    ],
  ],
  laser: [
    [
      "receiver",
      "Aim the beam at the eye. Wire the eye and a battery to the bulb.",
    ],
    [
      "blackhole",
      "Aim just above the centre of a black hole. Raise Strength to bend the beam towards a laser eye.",
    ],
  ],
  teapot: [
    [
      "turbine",
      "Place the turbine above the spout. Watch the steam spin the wheel.",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Teapot. Tap the toggle to start the steam.",
    ],
  ],
  receiver: [
    [
      "laser",
      "Aim at the centre of the eye. What happens when you block the beam?",
    ],
    [
      "gate",
      "Wire the eye to a trapdoor. Can you keep the door open with light?",
    ],
  ],
  relay: [
    [
      "button",
      "Wire Battery → Button → Relay. Hold the button for longer than the time you set.",
    ],
    [
      "lamp",
      "Wire the relay and a battery to a bulb. Let go of the button and watch the light.",
    ],
  ],
  latch: [
    ["button", "Wire Battery → Button → Latch. Tap the button just once."],
    [
      "lamp",
      "Wire the latch and a battery to a bulb so it stays lit after the tap.",
    ],
  ],
  xor: [
    [
      "switch",
      "Wire a battery to two toggles. Connect both to the gate and turn on just one.",
    ],
    [
      "lamp",
      "Wire the gate and a battery to the bulb. Turn on both toggles to see it go dark.",
    ],
  ],
  generator: [
    ["motor", "Connect a drive belt from the motor to spin the generator."],
    ["lamp", "How fast must the generator spin to light the bulb?"],
  ],
  turbine: [
    [
      "teapot",
      "Move the turbine to one side of the steam. Does it still spin?",
    ],
    [
      "lamp",
      "Wire the turbine to a bulb. How fast do the blades need to spin to light it?",
    ],
  ],
  ratchet: [
    [
      "motor",
      "Connect a drive belt from a motor to the ratchet. Choose Reverse on the motor.",
    ],
    ["gear", "Touch a gear to the rim. Which way does the gear turn?"],
  ],
  drum: [
    ["timer", "Wire a timer to the drum and adjust Delay to set the beat."],
    ["chimes", "Wire the drum to the chimes to play both on a hit."],
  ],
  chimes: [
    ["train", "Let the train bump the chimes at the end of its journey."],
    [
      "lamp",
      "Wire the chimes and a battery to a bulb. Watch the light flash with each note.",
    ],
  ],
  gong: [
    ["bowl", "Roll the ball downhill into the gong for a low ringing sound."],
    ["button", "Wire Battery → Button → Gong. Tap the button to play a note."],
  ],
  snare: [
    [
      "tennis",
      "Drop a tennis ball onto the drum. Listen to the rhythm as it bounces.",
    ],
    [
      "counter",
      "Wire the drum to the counter. How many beats can you get from one drop?",
    ],
  ],
  cymbal: [
    ["marble", "Put the cymbal below a marble chute for a crash."],
    ["party", "Wire the cymbal to confetti to celebrate the hit."],
  ],
  beach: [
    ["fan", "Place the ball above the jet for a floating target."],
    ["glove", "Punch the ball across a gap towards a basket."],
  ],
  golf: [
    ["pipe", "Roll the ball through a slightly tilted pipe."],
    ["keys", "Aim the exit over a narrow bar to play one note."],
  ],
  poolball: [
    [
      "rail",
      "Line up two balls on a rail. Watch the second ball move when the first one hits it.",
    ],
    ["wall", "Tilt a wall to bounce the ball around a corner."],
  ],
  cork: [
    ["pool", "Release the cork below the surface to see it rise."],
    ["wind", "Blow across the water to move the floating ball sideways."],
  ],
  baseball: [
    ["glove", "Tap the glove to bat the ball across the board."],
    ["bin", "Put a basket at the landing spot and try to score."],
  ],
  yarn: [
    ["cat", "Drop the yarn beside Milo on a long plank."],
    ["pivot", "Balance two yarn balls on opposite ends."],
  ],
  counterweight: [
    [
      "pulley",
      "Hang a lighter load on the other side of the pulley. Watch it rise.",
    ],
    [
      "pivot",
      "Move the weight closer to the middle. Does the seesaw still tip?",
    ],
  ],
  raft: [
    ["pool", "Start the raft level at the water surface."],
    [
      "crate",
      "Put a crate in the middle of the raft. How much lower does it sit?",
    ],
  ],
  hay: [
    [
      "grip",
      "Drop the bale onto the mat. Does it slide as far as it does on a plank?",
    ],
    ["pool", "Drop the bale into water to build a floating platform."],
  ],
  cube: [
    ["ramp", "Slide the cube down a slope and compare it with a brick."],
    [
      "plate",
      "Slide the cube over a pressure plate. How long does the signal last?",
    ],
  ],
  mesh: [
    ["pump", "Point the water stream down through the mesh."],
    [
      "bucket",
      "Place the bucket underneath to catch the drops while toys stay above.",
    ],
  ],
  nand: [
    [
      "switch",
      "Wire a battery to two toggles. Connect both to the gate. Turn both on to stop the signal.",
    ],
    [
      "lamp",
      "Wire the gate and a battery to a bulb. Turn one toggle off to light the bulb.",
    ],
  ],
  nor: [
    [
      "button",
      "Wire a battery to two buttons. Connect both to the gate. Press either button to stop the signal.",
    ],
    [
      "lamp",
      "Wire the gate and a battery to the bulb. Release both buttons to light it.",
    ],
  ],
  pulse: [
    [
      "switch",
      "Wire Battery → Toggle → Pulse. Turn the toggle on and leave it on. How many signals do you get?",
    ],
    [
      "fan",
      "Wire Pulse and a battery to an air jet. Change Delay to make each blast last longer.",
    ],
  ],
  toggle: [
    ["button", "Wire Battery → Button → Flip-flop. Tap the button twice."],
    [
      "lamp",
      "Wire the flip-flop and a battery to a bulb. One tap lights it and the next turns it off.",
    ],
  ],
  vortex: [
    [
      "marble",
      "Start a marble near the edge. How does its path change if you move it closer to the middle?",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Whirlpool. Turn it off and watch where the marble goes.",
    ],
  ],
  repel: [
    [
      "beach",
      "Put two beach balls on opposite sides of the centre. Watch them move apart.",
    ],
    [
      "button",
      "Wire Battery → Button → Repulsor. Hold the button to push the ball away.",
    ],
  ],
  orbit: [
    [
      "marble",
      "Roll a marble a little closer to the centre. Does its path bend more?",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Gravity well. Turn off the pull while the marble is moving.",
    ],
  ],
  float: [
    [
      "crate",
      "Start a crate in the middle. What happens if you give it a push?",
    ],
    ["fan", "Aim a jet through the area to move the floating box."],
  ],
  waterwheel: [
    [
      "pump",
      "Point the stream down onto one edge of the rim. Swap sides to reverse spin.",
    ],
    [
      "generator",
      "Connect a drive belt from the wheel to a generator. Can you light a bulb with water power?",
    ],
  ],
  flywheel: [
    [
      "motor",
      "Connect a motor to the heavy flywheel. Try the small flywheel next. Which one speeds up faster?",
    ],
    [
      "generator",
      "Add a second drive belt from the flywheel to a generator. Wire the generator to a bulb.",
    ],
  ],
  windturbine: [
    [
      "fan",
      "Aim an air jet at the centre of the blades. Move it closer. Do the blades spin faster?",
    ],
    [
      "battery",
      "Wire the turbine to a battery with a low starting charge. Turn on the wind and watch it fill.",
    ],
  ],
  windmill: [
    [
      "wind",
      "Place the centre of the windmill inside the tunnel. Choose Reverse on the tunnel.",
    ],
    ["generator", "Connect a drive belt from the blades to the generator."],
  ],
  winch: [
    ["crate", "Start a rope at the winch and end it on the crate below."],
    [
      "motor",
      "Connect a drive belt from a motor to the winch. If it stalls, raise Torque or try a smaller spool.",
    ],
  ],
  bumper: [
    [
      "marble",
      "Aim the marble at the side of a bumper to send it back across the board.",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Bumper. Compare the bounce with the power on and off.",
    ],
  ],
  swing: [
    [
      "wood",
      "Put the ball just above the middle. Can you keep it on the board for a whole swing?",
    ],
    [
      "switch",
      "Wire Battery → Toggle → Rocker. Turn it off and watch the board move back towards level.",
    ],
  ],
} satisfies Record<PartKey, [Example, Example]>;
