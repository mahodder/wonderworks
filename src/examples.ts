import type { PartKey } from "./registry.ts";
type Example = [partner: PartKey, instruction: string];
export const interactions: Record<string, [Example, Example]> = {
  concave: [
    ["laser", "Stack two lasers and aim at the upper and lower halves."],
    [
      "photocell",
      "Move a light switch toward the crossing point to collect both beams.",
    ],
  ],
  convex: [
    ["laser", "Move the mirror up and down to sweep the reflected ray."],
    ["receiver", "Bounce a ray back past the source toward a laser eye."],
  ],
  filter: [
    ["laser", "Put a blue filter across a white beam and watch blue emerge."],
    [
      "colorsensor",
      "Catch the filtered ray on a matching target to send a signal.",
    ],
  ],
  combiner: [
    ["laser", "Feed red, green and blue lasers into the mixer to make white."],
    [
      "colorsensor",
      "Combine red and green and aim the result at a yellow target.",
    ],
  ],
  grating: [
    ["laser", "Shine white light from the left to get two rainbows."],
    ["filter", "Put a red filter first to create three red rays."],
  ],
  fibre: [
    ["wall", "Put a fibre end on either side of a solid wall."],
    ["laser", "Route a blue laser round a corner with a rotated exit."],
  ],
  photocell: [
    ["splitter", "Change the reflected share to turn the switch on or off."],
    ["lamp", "Wire the light switch and a battery to a bulb, then interrupt the beam."],
  ],
  glassblock: [
    [
      "laser",
      "Angle the block across a white laser to move the beam sideways.",
    ],
    ["pool", "Compare the shift through water and glass at the same angle."],
  ],
  polarizer: [
    ["laser", "Send one laser through two filters and turn the second slowly."],
    [
      "photocell",
      "Set a low threshold and watch the switch as the filter turns.",
    ],
  ],
  flashlight: [
    ["solar", "Light two solar panels with a single wide cone."],
    ["concave", "Aim the cone at a curved mirror to gather the light."],
  ],
  north: [
    ["south", "Place a loose south magnet nearby to see them attract."],
    ["steel", "Catch a steel ball just above the floor with a strong pole."],
  ],
  south: [
    ["north", "Unpin a north pole and watch it slide toward the south pole."],
    ["beam", "Unpin a steel beam to lift one end with a magnet."],
  ],
  electro: [
    [
      "switch",
      "Wire a toggle directly to the coil. Click it during Play to release a ball.",
    ],
    ["steel", "Place a loose steel ball a little below the powered coil."],
  ],
  cell: [
    ["button", "Wire Battery → Button → Rechargeable battery. Hold to charge, then release."],
    ["lamp", "Wire a lamp to see how long the cell lasts between bursts."],
  ],
  capacitor: [
    ["battery", "Wire a battery to the capacitor and watch its bars fill."],
    ["bell", "Wire the output to a bell to ring after a delay."],
  ],
  resistor: [
    [
      "battery",
      "Wire Battery → Resistor → Voltmeter → Light bulb. Remove the bulb and compare 5 V with 10 V.",
    ],
    ["fuse", "Lower the current before it reaches a sensitive fuse."],
  ],
  fuse: [
    ["transformer", "Boost the voltage to a bulb through the fuse to see it trip."],
    ["resistor", "Insert resistance upstream to keep the fuse intact."],
  ],
  transformer: [
    ["battery", "Wire a battery into the left side of your experiment."],
    ["voltmeter", "Read the new voltage with a meter on the output."],
  ],
  tesla: [
    ["copper", "Put copper within reach and wire the strip to a bell."],
    ["steel", "Roll a steel ball by the coil to redirect the spark."],
  ],
  copper: [
    [
      "beam",
      "Bridge two strips with a steel beam that just overlaps both ends.",
    ],
    ["lamp", "Wire the final strip to a lamp to test the connection."],
  ],
  voltmeter: [
    [
      "generator",
      "Drive the generator with a motor and compare different speeds.",
    ],
    ["transformer", "Connect after a transformer to check the turns ratio."],
  ],
  ammeter: [
    ["resistor", "Try different resistance settings before the meter."],
    ["fuse", "Read the current and choose a fuse limit slightly above it."],
  ],
  mirror: [
    ["laser", "Send a beam from the left to a mirror tilted at 45°."],
    [
      "receiver",
      "Put a receiver below the mirror to catch the reflected beam.",
    ],
  ],
  prism: [
    [
      "laser",
      "Choose White to make a rainbow. Switch to blue and see just one ray bend.",
    ],
    [
      "colorsensor",
      "Aim all three rays through an inverted prism. Use a white sensor to check the result.",
    ],
  ],
  lens: [
    [
      "laser",
      "Slide the lens up until the beam passes through its lower half and turns upward.",
    ],
    [
      "solar",
      "Put a panel above the original beam and increase Strength until it lights.",
    ],
  ],
  splitter: [
    [
      "mirror",
      "Use a second reflection to send the lower branch back to the right.",
    ],
    ["solar", "Power two panels at once with a single laser."],
  ],
  colorsensor: [
    ["prism", "Move a green sensor onto the middle ray of a prism."],
    ["bell", "Wire it to a bell to hear when the colours match."],
  ],
  solar: [
    ["motor", "Wire the panel to a motor and shine a laser on it."],
    ["crate", "Drop a box through the beam to interrupt the power."],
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
      "Catch just the blue ray in one wormhole. Place a blue sensor along the beam from the other end.",
    ],
  ],
  planet: [
    [
      "marble",
      "Leave a marble two planet widths from the centre and press Play.",
    ],
    [
      "switch",
      "Wire a switch to release the satellite while it flies to the right.",
    ],
  ],
  forcefield: [
    ["timer", "Connect a timer to open and close the barrier."],
    ["rubber", "Drop a rubber ball on the lit field and watch it rebound."],
  ],
  blackhole: [
    [
      "switch",
      "Wire a toggle to the black hole. Turn it on during Play to start the pull.",
    ],
    [
      "marble",
      "Roll marbles past the edge of the dotted circle. Raise Strength to catch faster ones.",
    ],
  ],
  marble: [
    ["plank", "Tilt the plank toward a gap and roll the marble off its end."],
    ["bell", "Put the bell just below the gap to ring it on landing."],
  ],
  steel: [
    ["magnet", "Place a magnet beside the falling ball to bend its path."],
    ["glass", "Drop the ball from high above the panel to break through."],
  ],
  rubber: [
    ["foam", "Angle the pad to bounce the ball sideways."],
    ["bin", "Move the basket to catch the second bounce."],
  ],
  basket: [
    ["spring", "Tilt the trampoline to launch a high shot."],
    ["bin", "Place the basket near the top of the arc for a trick shot."],
  ],
  tennis: [
    ["wall", "Bounce the ball off a wall to send it back."],
    ["snare", "Catch the rebound on the drum for a sharp beat."],
  ],
  wood: [
    ["pool", "Drop it into water and watch it bob back up."],
    ["pivot", "Put it near one end and balance another ball opposite."],
  ],
  bowl: [
    ["domino", "Roll downhill into a line of tiles to start a tumble."],
    ["pivot", "Drop it on one end to fling a lighter toy from the other."],
  ],
  balloon: [
    ["plank", "Use Rope to tie the balloon to a plank below it."],
    [
      "scissors",
      "Center the scissors on the tether and tap them during Play to release it.",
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
    ["pivot", "Place the block on one side to lift the opposite end."],
    ["belt", "Use the conveyor to carry the block to a drop."],
  ],
  brick: [
    ["platform", "Stack a short tower on the platform."],
    ["glove", "Aim the glove at the bottom brick and tap it during Play."],
  ],
  crate: [
    [
      "bowl",
      "Drop the bowling ball from high above a loose crate. Try a lower drop.",
    ],
    [
      "plate",
      "Drop the box on the plate. Wire the plate and a battery to the same bulb.",
    ],
  ],
  domino: [
    ["glove", "Tap the glove during Play to start the row."],
    ["bell", "Place the bell within reach of the last falling tile."],
  ],
  glass: [
    ["bowl", "Drop the ball from high up to smash the floor."],
    ["bin", "Place the basket underneath to catch the ball."],
  ],
  ice: [
    ["skate", "Angle the skateboard to match the slide for a quick start."],
    ["crate", "Race a crate down this slide and a matching wooden slope."],
  ],
  foam: [
    ["tennis", "Drop a tennis ball above one end and watch the bounce."],
    ["bell", "Tilt the pad to send the rebound into the bell."],
  ],
  wall: [
    ["belt", "Place a wall at the end of a belt to collect cargo."],
    ["poolball", "Tilt the wall to bank a rolling ball around a corner."],
  ],
  grip: [
    ["hay", "Slide the bale onto the mat to slow it down."],
    ["cube", "Compare how far a slippery cube travels on the same mat."],
  ],
  spring: [
    ["basket", "Launch the ball over a low wall."],
    ["keys", "Aim the landing at a different colored bar each time."],
  ],
  belt: [
    ["crate", "Place one crate over each end to make a moving queue."],
    ["switch", "Wire the toggle to the conveyor for a start and stop control."],
  ],
  pivot: [
    [
      "counterweight",
      "Put the weight near the center, then move it outward to increase its pull.",
    ],
    ["marble", "Balance a marble at one end and drop a load on the other."],
  ],
  wheel: [
    ["motor", "Run a drive belt from the motor to turn the small wheel."],
    ["generator", "Add a belt from this wheel to the generator to make power."],
  ],
  fan: [
    [
      "cannon",
      "Aim up across the ball’s path. If it misses the air, slide the jet closer to the cannon.",
    ],
    ["candle", "Turn the jet sideways and aim at the wick."],
  ],
  magnet: [
    ["steel", "Position a steel ball a short distance away to draw it in."],
    ["beam", "Unpin the beam and use Reverse on the magnet to push it away."],
  ],
  bell: [
    ["marble", "Roll a marble into its side for a finish signal."],
    ["party", "Wire the bell to confetti for a colorful finish."],
  ],
  bin: [
    ["rail", "Stop the rail just above the opening to deliver marbles."],
    ["drag", "Put the slow zone over the rim to soften a fast landing."],
  ],
  motor: [
    ["gear", "Let the rims just touch to turn the gear backward."],
    ["switch", "Wire Battery → Toggle → Motor. Tap the toggle in Play."],
  ],
  gear: [
    ["motor", "Touch the gear to the motor rim for power."],
    [
      "generator",
      "Choose Drive belt from the gear to turn a distant generator.",
    ],
  ],
  rotor: [
    ["beach", "Drop the ball beside a sweeping arm to swat it away."],
    ["timer", "Wire a timer to the spinner for bursts of motion."],
  ],
  gate: [
    ["marble", "Rest a marble on the door and adjust Delay to time its drop."],
    ["plate", "Wire the plate to the door so a passing load opens it."],
  ],
  lift: [
    ["crate", "Center the crate on the platform to carry it upward."],
    [
      "button",
      "Wire the button to the elevator and release it to pause mid-trip.",
    ],
  ],
  piston: [
    ["crate", "Turn the piston sideways to push the crate across a floor."],
    ["switch", "Wire the toggle to the piston to pause its stroke."],
  ],
  battery: [
    ["switch", "Wire Battery → Toggle → Bulb. Switch off to save charge."],
    ["solar", "Aim a laser at the panel. Wire the panel to the battery to recharge it."],
  ],
  switch: [
    ["battery", "Start at the battery and connect it to the toggle."],
    ["lamp", "Wire the powered toggle to the bulb. Tap it during Play to let power through."],
  ],
  button: [
    ["battery", "Wire a battery into the button to supply power."],
    ["fan", "Wire Battery → Button → Fan. Hold the button for a blast."],
  ],
  plate: [
    ["crate", "Set the box above the plate to hold it down."],
    ["lamp", "Wire the plate and a battery to the bulb to show when a delivery arrives."],
  ],
  controller: [
    [
      "robot",
      "Wire the board to the bot. Try making the first Go step longer. How far does the bot travel?",
    ],
    [
      "button",
      "Wire the button into the board. Start with Wait until signal, then tap the button in Play.",
    ],
  ],
  timer: [
    ["drum", "Wire the timer to the drum for a repeating beat."],
    ["counter", "Send the same beat to a counter to count the strikes."],
  ],
  sensor: [
    ["car", "Run the car just above the lens to detect its arrival."],
    ["speaker", "Wire the sensor and a battery to the speaker for a passing chime."],
  ],
  lamp: [
    ["battery", "Wire a battery to the bulb. How long before it runs out?"],
    ["timer", "Add a timer to a battery-powered bulb to make a flashing beacon."],
  ],
  speaker: [
    ["button", "Wire Battery → Button → Speaker for a doorbell."],
    ["timer", "Connect a timer and a battery for a repeating reminder."],
  ],
  counter: [
    [
      "button",
      "Wire the button to the counter and tap three times, releasing between taps.",
    ],
    [
      "party",
      "Wire the counter to confetti for a surprise at the target count.",
    ],
  ],
  and: [
    ["switch", "Wire two toggles into the gate and turn both on."],
    ["lamp", "Wire the gate and a battery to the bulb. Turn either toggle off to darken it."],
  ],
  or: [
    [
      "button",
      "Connect two buttons to make two ways to start the same machine.",
    ],
    ["fan", "Wire the gate and a battery to the jet so either button makes wind."],
  ],
  not: [
    ["plate", "Wire the plate to the gate. An empty plate gives an on signal."],
    ["lamp", "Connect the gate and a battery to a bulb that goes dark when a box arrives."],
  ],
  pool: [
    ["duck", "Set the duck just above the surface to see it float."],
    ["steel", "Drop a steel ball beside the duck and compare their paths."],
  ],
  gravity: [
    ["marble", "Place a marble inside and watch it rise at normal gravity."],
    ["switch", "Wire the toggle to the zone to let the marble fall again."],
  ],
  drag: [
    ["rocket", "Put a slow zone across the flight path to brake the rocket."],
    ["bin", "Cover the opening with the zone so incoming balls lose speed."],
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
    ["windmill", "Set the windmill center inside the tunnel to make it turn."],
  ],
  party: [
    ["bell", "Wire the bell to confetti to celebrate the first hit."],
    [
      "counter",
      "Connect a counter instead to celebrate every run that reaches its target.",
    ],
  ],
  duck: [
    ["pool", "Drop the duck into deep water to watch it float."],
    ["wind", "Blow across the surface to send the duck sailing."],
  ],
  robot: [
    ["switch", "Wire the toggle to the bot for a remote start."],
    ["magnet", "Put a magnet behind the bot and try Reverse."],
  ],
  cat: [
    ["mouse", "Place a mouse nearby to start a chase."],
    ["bell", "Ring a bell nearby to wake Milo. Wire Milo and a battery to a lamp."],
  ],
  car: [
    ["sensor", "Drive above a sensor to trigger a finish signal."],
    ["switch", "Wire the toggle to the car for a remote start."],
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
    ["golf", "Guide a golf ball down two staggered rails."],
    ["keys", "End the rail above a chosen bar to play a note."],
  ],
  platform: [
    ["domino", "Build an upright row across the flat top."],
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
    ["ramp", "Line up a downhill ramp for the barrel."],
    ["brick", "Roll into a stack of bricks and see how many topple."],
  ],
  skate: [
    ["ice", "Start the deck just above the slide at the same angle."],
    ["bell", "Place the bell at the foot of the hill for a race finish."],
  ],
  cart: [
    ["marble", "Drop a few marbles into the cart through the top."],
    ["belt", "Place the loaded cart on a conveyor for a delivery ride."],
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
    ["switch", "Wire a toggle to the claw to control its grip."],
    [
      "crate",
      "Place the crate directly below, turn on the claw, then switch it off to drop the box.",
    ],
  ],
  gauge: [
    ["pump", "Move the pump higher than the gauge. Does the needle move farther?"],
    ["tank", "Open a full tank above the gauge. Watch pressure fall as the tank empties."],
  ],
  hydrolift: [
    ["crate", "Set a crate on the platform and fill the lift from a pump."],
    ["tap", "Close the tap to lower the platform. Open it to go up again."],
  ],
  ram: [
    ["crate", "Place a crate to the right on a level track. Connect the piston to a pump."],
    ["gauge", "Connect pump to gauge, then gauge to piston. Try a bigger piston area."],
  ],
  compressor: [["airtank", "Fill a tank and watch its pressure climb."], ["switch", "Wire a battery through the switch to stop the compressor."]],
  airtank: [["airvalve", "Close the valve while the tank fills."], ["airmotor", "Set Starting air to 100% in Properties and run the motor."]],
  airvalve: [["compressor", "Attach a hose from the compressor to the valve."], ["airpiston", "Close the valve and watch the plate come down."]],
  airsplit: [["airmotor", "Run two motors from one compressor."], ["airvalve", "Close one branch and watch the other speed up."]],
  airnozzle: [["marble", "Rest the marble just above the nozzle."], ["windmill", "Aim the nozzle up at the blades."]],
  airpiston: [["crate", "Set a crate on the plate before you press Play."], ["airvalve", "Cut the air to let the plate slide back down."]],
  airmotor: [["generator", "Add a drive belt to make electricity."], ["airtank", "Fill the tank first and time the spin."]],
  inflatable: [["crate", "Put a crate on top and watch it rise."], ["laser", "Turn on venting in Properties. Aim just below the balloon and let it grow into the beam."]],
  airlauncher: [["bell", "Aim up at a bell to hear a hit."], ["airtank", "Start with a full tank and count the shots."]],
  airwhistle: [["airvalve", "Tap the valve to play a short note."], ["cat", "Set a whistle beside Milo. Open the valve and watch his ears."]],
  pressureswitch: [["bell", "Wire the switch to ring the bell as a tank fills."], ["compressor", "Select Signal below trigger and wire to a battery-powered compressor."]],
  parcel: [["belt", "Carry the parcel to the edge of a belt."], ["reader", "Pass the label through the scanner to send a signal."]],
  reader: [["diverter", "Wire the scanner to turn the arrow for matching parcels."], ["chimes", "Wire the scanner to Chimes. Space the boxes out to hear each match."]],
  diverter: [["reader", "Place the scanner just above the arrow and connect a Signal wire."], ["dispatch", "Set a bin below and to the side of the arrow."]],
  dispatch: [["batch", "Wire the bin to count each arrival."], ["feeder", "Start with a feeder straight above the bin."]],
  feeder: [["dispatch", "Match the labels and keep the drop clear."], ["batch", "Wire the counter back and choose Stop on signal under Advanced."]],
  stamper: [["parcel", "Turn a red circle into a blue diamond."], ["dispatch", "Choose the same label as the delivery bin."]],
  batch: [["bell", "Ring the bell when the order is ready."], ["feeder", "Use Stop on signal on a feeder to end a batch."]],
  watermotor: [
    ["generator", "Belt the water motor to a generator. Wire a bulb to see the result."],
    ["drain", "Put a drain under the motor to catch the water leaving it."],
  ],
  watercontact: [
    ["battery", "Wire the battery to the contact, then wire the contact to a bulb. Aim drops at the pads."],
    ["pump", "Move the pump across the contact. How quickly does the bulb go dark?"],
  ],
  levelsensor: [
    ["tank", "Put the marker inside the tank and fill it. Move the marker higher to wait longer."],
    ["bell", "Run a signal wire to a bell. Fill the pool until the bell rings."],
  ],
  tank: [
    ["pump","Run a tube into the tank. Tap the tank during Play to let the water out."],
    ["basin","Use Overflow tube to send extra water to a pool below."],
  ],
  basin: [
    ["duck","Put a duck inside, then pump water in to raise it."],
    ["drain","Run a hose to a lower drain and tap the pool during Play."],
  ],
  drain: [
    ["tank","Connect the bottom outlet to the grate. Tap the tank to open it."],
    ["nozzle","Aim the nozzle at the grate and watch the drops disappear."],
  ],
  tipper: [
    ["pump","Fill the bucket with a hose. Time two tips in a row."],
    ["bucket","Put a second bucket lower and to the right to catch the splash."],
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
      "Run a tube from a pump into the tap. Press Play and tap its handle.",
    ],
    [
      "bucket",
      "Point the outlet down into a bucket. Can you let just one drop through?",
    ],
  ],
  junction: [
    ["pump", "Connect the pump to the top of the junction."],
    ["nozzle", "Add two nozzles. Which side gets the first drop?"],
  ],
  funnel: [
    ["pump", "Aim a pump into the wide mouth. Move it sideways to miss."],
    [
      "nozzle",
      "Connect a hose to a lower nozzle. Raise it above the funnel and try again.",
    ],
  ],
  elbow: [
    ["pump", "Send a tube into this bend and watch the drops turn a corner."],
    ["tap", "Put a tap on the far side of the bend to stop the flow."],
  ],
  pump: [
    [
      "waterwheel",
      "Aim the stream off-center at the wheel rim to start it spinning.",
    ],
    ["candle", "Point the nozzle at a flame to put it out."],
  ],
  bucket: [
    ["pump", "Aim droplets through the open top to catch them."],
    ["pulley", "Hang the bucket from a pulley opposite another load."],
  ],
  pipe: [
    ["golf", "Tilt the pipe and line up the ball with its upper opening."],
    ["pump", "Aim droplets through one end for a water chute."],
  ],
  sticky: [
    ["crate", "Use a sticky strip to stop a box leaving a conveyor."],
    ["marble", "Set the pad at the bottom of a chute to catch a marble."],
  ],
  mouse: [
    [
      "cheese",
      "Place the cheese at the far end of a flat floor to lure the mouse.",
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
    ["switch", "Wire the toggle to the train to set a departure time."],
    ["chimes", "Put chimes at the end of the track for an arrival sound."],
  ],
  toy: [
    ["platform", "Leave room for the toy to hop along a long platform."],
    ["bell", "Set a bell just above the path for the toy to bump on a jump."],
  ],
  keys: [
    [
      "marble",
      "Drop a marble over a colored bar. Move it across to change pitch.",
    ],
    ["rail", "End two rails over different bars to make a two-note tune."],
  ],
  paint: [
    ["crate", "Slide a crate into the pot to recolor it for this run."],
    [
      "wood",
      "Roll the ball through a second pot with a different paint color.",
    ],
  ],
  scissors: [
    [
      "balloon",
      "Tie the balloon down with a rope and cut the tether to let it rise.",
    ],
    ["timer", "Wire a timer to the scissors for an automatic cut."],
  ],
  cage: [
    [
      "balloon",
      "Place the balloon fully inside and tap the cage during Play to release it.",
    ],
    [
      "marble",
      "Flip the cage so its hatch opens downward and drops the marble.",
    ],
  ],
  plunger: [
    ["tnt", "Wire the plunger to the toy TNT for a burst on demand."],
    ["crate", "Drop the crate onto the red handle to hold the plunger down."],
  ],
  dynamite: [
    ["pump", "Aim the pump at the top of the countdown toy to stop the pop."],
    ["button", "Wire the button to start the countdown when pressed."],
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
    ["switch", "Wire the toggle to the rocket to hold it for launch."],
    ["sensor", "Place the lens below the flight path to detect liftoff."],
  ],
  cannon: [
    [
      "fan",
      "Can you hit two different targets by switching the jet on and off?",
    ],
    ["timer", "Wire a timer to the cannon for repeated shots."],
  ],
  popgun: [
    ["domino", "Aim at the top of a tile to start a tumble."],
    [
      "fan",
      "Fire across a jet. Move it closer to the popgun and see where the cork lands.",
    ],
  ],
  glove: [
    ["crate", "Set a crate just beyond the glove and tap to push it."],
    ["plate", "Wire the plate to the glove for a punch when cargo arrives."],
  ],
  mixer: [
    ["marble", "Drop marbles beside the spinning arm to scatter them."],
    ["switch", "Wire a toggle to the mixer to start the paddle when ready."],
  ],
  laser: [
    ["receiver", "Aim the beam at the eye. Wire the eye and a battery to the bulb."],
    [
      "blackhole",
      "Aim just above the core. Raise Strength to curve the beam down toward a laser eye.",
    ],
  ],
  teapot: [
    [
      "turbine",
      "Place the turbine above the spout to turn steam into rotation.",
    ],
    ["switch", "Wire a toggle to the pot for steam on demand."],
  ],
  receiver: [
    [
      "laser",
      "Line up the laser with the center of the eye and keep the beam clear.",
    ],
    ["gate", "Wire the eye to the trapdoor to open it while lit."],
  ],
  relay: [
    ["button", "Wire in a button and hold it longer than Delay."],
    [
      "lamp",
      "Wire the relay and a battery to a bulb. Release the button to turn it off immediately.",
    ],
  ],
  latch: [
    ["button", "Send one short tap into the latch."],
    ["lamp", "Wire the latch and a battery to a bulb so it stays lit after the tap."],
  ],
  xor: [
    ["switch", "Connect two toggles and turn on just one."],
    [
      "lamp",
      "Wire the gate and a battery to the bulb. Turn on both toggles to see it go dark.",
    ],
  ],
  generator: [
    ["motor", "Connect a drive belt from the motor to spin the generator."],
    [
      "lamp",
      "Wire the generator to a bulb that lights once it spins fast enough.",
    ],
  ],
  turbine: [
    ["teapot", "Line up the turbine above the steaming spout."],
    [
      "lamp",
      "Wire the turbine straight to the bulb to show when it spins fast enough.",
    ],
  ],
  ratchet: [
    [
      "motor",
      "Drive the ratchet with a belt from a motor. Try Reverse on the motor.",
    ],
    ["gear", "Touch a gear to the rim to see which direction gets through."],
  ],
  drum: [
    ["timer", "Wire a timer to the drum and adjust Delay to set the beat."],
    ["chimes", "Wire the drum to the chimes to play both on a hit."],
  ],
  chimes: [
    ["train", "Let the train bump the chimes at the end of its journey."],
    ["lamp", "Wire the chimes and a battery to a lamp to see the beat."],
  ],
  gong: [
    ["bowl", "Roll the ball downhill into the gong for a low ringing sound."],
    ["button", "Wire the button to the gong to sound it on cue."],
  ],
  snare: [
    ["tennis", "Drop the ball onto the drumhead to play a bouncing rhythm."],
    ["counter", "Wire the drum to the counter to count separate strikes."],
  ],
  cymbal: [
    ["marble", "Put the cymbal below a marble chute for a crash."],
    ["party", "Wire the cymbal to confetti to celebrate the hit."],
  ],
  beach: [
    ["fan", "Place the ball above the jet for a floating target."],
    ["glove", "Punch the ball across a gap toward a basket."],
  ],
  golf: [
    ["pipe", "Roll the ball through a slightly tilted pipe."],
    ["keys", "Aim the exit over a narrow bar to play one note."],
  ],
  poolball: [
    [
      "rail",
      "Line up two balls on a shallow rail to pass motion between them.",
    ],
    ["wall", "Bank a shot off an angled wall."],
  ],
  cork: [
    ["pool", "Release the cork below the surface to see it rise."],
    ["wind", "Blow across the surface to move the floating ball sideways."],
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
    ["pulley", "Hang the weight opposite a lighter load to lift it."],
    [
      "pivot",
      "Move the weight closer to the center for a smaller tipping effect.",
    ],
  ],
  raft: [
    ["pool", "Start the raft level at the water surface."],
    ["crate", "Add a small crate at the center and watch the raft sit lower."],
  ],
  hay: [
    ["grip", "Land the bale on this rough strip to reduce sliding."],
    ["pool", "Drop the bale into water to build a floating platform."],
  ],
  cube: [
    ["ramp", "Slide the cube down a slope and compare it with a brick."],
    ["plate", "Aim the slide across a plate to trigger a passing signal."],
  ],
  mesh: [
    ["pump", "Point the water stream down through the mesh."],
    [
      "bucket",
      "Place the bucket underneath to catch the drops while toys stay above.",
    ],
  ],
  nand: [
    ["switch", "Wire in two toggles and turn both on to stop the output."],
    [
      "lamp",
      "Connect the output and a battery to a bulb. Turn one toggle off to light it.",
    ],
  ],
  nor: [
    ["button", "Wire in two buttons. Pressing either one stops the signal."],
    ["lamp", "Wire the gate and a battery to the bulb. Release both buttons to light it."],
  ],
  pulse: [
    [
      "switch",
      "Wire a toggle into Pulse to turn a long signal into a short one.",
    ],
    [
      "fan",
      "Wire Pulse and a battery to an air jet and set Delay for the length of each blast.",
    ],
  ],
  toggle: [
    ["button", "Wire a button to the flip-flop and give it two separate taps."],
    [
      "lamp",
      "Wire the flip-flop and a battery to a bulb. One tap lights it and the next turns it off.",
    ],
  ],
  vortex: [
    ["marble", "Start a marble just off-center to bend its path sideways."],
    [
      "switch",
      "Wire a toggle to the whirlpool to release the marble from the swirl.",
    ],
  ],
  repel: [
    [
      "beach",
      "Start two balls on opposite sides of the center to push them apart.",
    ],
    ["button", "Wire the button to the zone for a burst while held."],
  ],
  orbit: [
    ["marble", "Roll a marble past the center to curve its path."],
    ["switch", "Wire a toggle to the well to turn the pull off mid-flight."],
  ],
  float: [
    [
      "crate",
      "Place a loose box at rest in the middle and watch it hang there.",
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
      "Add a drive belt from the wheel to the generator for water power.",
    ],
  ],
  flywheel: [
    [
      "motor",
      "Use a drive belt from the motor to spin this heavy wheel. Compare acceleration with a lighter load.",
    ],
    [
      "generator",
      "Run a second belt to the generator to make a spinning power supply.",
    ],
  ],
  windturbine: [
    ["fan", "Aim an Air jet at the round hub. Try moving it closer to spin the blades faster."],
    ["battery", "Wire the turbine to a battery with a low starting charge. Turn on the wind and watch it fill."],
  ],
  windmill: [
    ["wind", "Place the hub inside the tunnel and try Reverse on the tunnel."],
    ["generator", "Connect a drive belt from the blades to the generator."],
  ],
  winch: [
    ["crate", "Start a rope at the winch and end it on the crate below."],
    [
      "motor",
      "Belt a motor to the winch. Increase torque or reduce spool diameter if it overloads.",
    ],
  ],
  bumper: [
    [
      "marble",
      "Aim the marble at the side of a bumper to send it back across the board.",
    ],
    [
      "switch",
      "Wire the toggle to the bumper and compare a normal bounce with the extra boost.",
    ],
  ],
  swing: [
    [
      "wood",
      "Place the ball just above the center and watch it roll as the board tips.",
    ],
    ["switch", "Wire a toggle to the rocker to bring it back toward level."],
  ],
} satisfies Record<PartKey, [Example, Example]>;
