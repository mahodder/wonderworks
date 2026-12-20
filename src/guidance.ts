import type { Part, PartKey } from "./registry.ts";
const instrumentTip =
  "Drop a ball on it or send a wire pulse. Try a beat near the sleepy cat.";
export const tips: Record<string, string> = {
  concave:
    "Aim at the hollow side from the left. Parallel beams converge. Raise Curvature to bring the focus nearer.",
  convex:
    "The rounded face spreads parallel beams apart. Aim slightly away from its middle and adjust Curvature.",
  filter:
    "Pick red, green or blue in Properties. The filter passes only that component of the incoming light.",
  combiner:
    "Aim several beams into this mixer. Its right socket emits their combined colour. Rotate to steer the output.",
  grating:
    "Splits light into a centre ray and two spectra. Red spreads furthest. Adjust Separation to change the spacing.",
  fibre:
    "Place two ends on one channel. Shine light into one centre. The partner sends it along its arrow. Rotate to aim and adjust Cable bend to shape the cord.",
  photocell:
    "Connect this light switch and a battery to a bulb. The switch sends a signal when enough light reaches its lens.",
  glassblock:
    "Light bends as it crosses glass. Rotate the block for a sideways shift. A parallel pair of faces restores the direction.",
  polarizer:
    "The first polarising filter halves the light. A second one passes most at matching angles and blocks at 90° apart. Set Polarisation or rotate the housing.",
  flashlight:
    "Shines a fan of rays. Adjust the cone, light colour, intensity and beam width. Wire a battery through a toggle to switch the light on and off.",
  north:
    "A north pole attracts a south pole and repels another north pole. Both poles pull steel. Unpin one part so it can move.",
  south:
    "A south pole attracts a north pole and repels another south pole. Increase Strength to change the force.",
  electro:
    "Supply power by wire to pull steel. Stronger voltage means stronger pull. Reverse polarity to change the interaction with magnets.",
  cell: "Starts empty. Wire a battery or generator into the cell to charge it. A bulb uses its reserve when the input stops. Disconnect the bulb to save charge.",
  capacitor:
    "Charge it with a battery. Open the switch and watch the bulb fade. A second bulb uses the stored energy faster. Signals turn on at 5 V.",
  resistor:
    "A setting of 1 adds 10 ohms. Put it before one bulb to halve the voltage. Add another bulb after the resistor and watch both dim.",
  fuse: "If the current exceeds the amp limit, this safety link opens until Reset. A broken link shows a red cross.",
  transformer:
    "Multiplies incoming voltage by its turns ratio. Try 2 for double or 0.5 for half. This toy circuit caps the result at 40 V.",
  tesla:
    "Wire it to power. The top sends short lightning pulses to the nearest conductor in reach. Change Reach in Properties.",
  copper:
    "A powered strip conducts through touching metal. Use a wire to feed the first contact and take a signal from the last.",
  voltmeter:
    "Tap a power wire into this meter to read volts. It takes no power. Try measuring both sides of a resistor feeding a bulb.",
  ammeter:
    "Put this meter between the battery and a bulb. One bulb draws 1 A. Connect a second bulb to the meter to read their combined current.",
  mirror:
    "Rotate the silver strip to steer a laser. At 45° a beam coming from the left turns down. At −45° it turns up.",
  prism:
    "White splits into red, green and blue. A single colour bends toward the base and stays the same colour. To get white back, invert a second prism of equal Strength and catch all three rays directly.",
  lens: "Send a beam through the lens above or below centre. Raise Strength for a sharper turn, or choose Spread rays to bend outward.",
  splitter:
    "One beam keeps going straight. The second bounces like a mirror. Rotate the strip to aim the reflected beam. Set Reflected share to divide its intensity.",
  colorsensor:
    "Choose red, green, blue or white in Properties. A matching beam sends a signal. Choose white to test a pair of inverted prisms.",
  solar:
    "Aim a laser straight at the panel and wire it to a motor. Try a dimmer beam or tilt the panel. Does the motor slow down?",
  whitehole:
    "Choose the same channel as a black hole. Captured toys and light emerge along the arrow. Rotate to aim and raise Strength to launch faster. Only the first matching outlet is used.",
  wormhole:
    "Place two on one channel. Aim through the centre. Lasers keep their colour and direction. Moving toys keep their speed and spin. Add a third for a loop in placement order. Wire a switch to close one.",
  planet:
    "Place a loose ball inside the dotted circle. Start in orbit gives still toys a sideways push at Play. Turn it off for a gravity well. Strength controls the pull.",
  forcefield:
    "This bouncy barrier blocks toys and light. Wire a battery through a toggle. Turn it off so they pass through.",
  blackhole:
    "Pulls loose parts into its center and swallows them until Reset. Add a white hole on the same channel to send toys back out. Adjust Strength in Properties. Resize to change the dotted reach. Unpin it to drift with wind. Stronger holes bend nearby lasers more. A beam hitting the core exits a matching white hole or is absorbed if none matches.",
  marble:
    "Drop this small glass ball above a tilted surface. Adjust the slope to control where it lands.",
  steel:
    "This dense ball hits hard and responds to magnets. It can also carry a signal through copper contacts.",
  rubber:
    "Drop it from a height for a big bounce. Lower Bounce in Properties for a shorter hop.",
  basket:
    "This large ball needs a wide path. Drop it above a hard surface and watch its rebound.",
  tennis:
    "Use this small, springy ball for short hops. Move its starting point to tune the landing.",
  wood: "Roll this light ball down a slope for a gentle push. It floats in water.",
  bowl: "Give this heavy ball a clear downhill path. Its low bounce helps it keep pushing.",
  plank:
    "Tilt this fixed board to make a slope. Drag its side handle to bridge a gap.",
  beam: "Use this heavy bar as a fixed support. Unpin it to let it fall or swing. It conducts through touching copper or steel.",
  stone:
    "Stack these heavy blocks on a wide base. Pin a block if you need a solid stop.",
  brick: "Stack bricks with staggered joints to build a wall that can tumble.",
  crate:
    "Carry a load on a rope or drop a bowling ball onto a loose crate to break it. Pinned and connected crates stay whole.",
  domino:
    "Stand several upright, less than one tile height apart. Nudge the first near its top.",
  glass:
    "Use this clear panel as a fragile floor. It bends light. Heavy, direct impacts break it more easily than glancing blows.",
  ice: "Tilt this slippery surface slightly. Loose objects slide with very little resistance.",
  foam: "Drop a moving part on the rubber face for a rebound. Tilt the pad to steer it.",
  wall: "Use this upright barrier to stop moving parts. Rotate it to make a shelf.",
  grip: "Land sliding objects on this rough strip. It works best when the moving part also has high Friction.",
  spring:
    "Tilt the top toward the landing spot. Bounces fade as energy is lost. Enable Powered trampoline in Properties for a repeating boost marked by a lightning bolt.",
  belt: "Rest cargo on the top face. Slippery loads get less grip. Adjust Power for speed or use Reverse to change direction.",
  pivot:
    "This board balances on its center. Put a load farther from the middle for more leverage.",
  wheel:
    "This smaller wheel turns around a fixed center. Use a drive belt to pass rotation to another axle.",
  fan: "Aim across a foam ball’s path to curve it. The jet can blow out a candle, scatter crate pieces or bend water. Walls block the air.",
  bell: "Hit the bell or wire a signal into it. Once rung, its output stays on until Reset.",
  bin: "Aim for the open top of this fixed container. Leave enough room for the falling part to fit.",
  piston:
    "Rotate to aim the stroke. Heavy loads slow it down and solid stops can block it.",
  speaker:
    "Wire a battery and a timer to this speaker. Each new pulse plays a sound. Try it near Milo. Lower the voltage for a quieter sound.",
  gravity:
    "Inside this area, loose parts get an extra upward push. Rotate the zone to aim the force.",
  drag: "Place this area across a fast route. Moving parts lose speed while they are inside.",
  wind: "Place this area over a route to blow parts sideways. Rotate it to aim or use Reverse.",
  duck: "Float this light toy in water. Leave room above the surface for it to bob.",
  robot: "Give the bot a road to walk on. Can a magnet pull it backwards?",
  car: "Give the car a road with grip. It coasts in the air. Wire a control to start it.",
  bubble:
    "This fragile bubble drifts upward and pops on a bump. Leave a clear path above it.",
  curve:
    "Drop a ball near one raised end of this curved track. It rolls through the dip and up the other side.",
  rail: "Line up these slippery strips with a slight downhill tilt for a smooth run.",
  platform:
    "Use this wide, fixed base to hold a machine. Leave a gap where parts should fall.",
  ramp: "This slope starts tilted. Turn it to change which end is downhill.",
  barrel: "Roll the barrel on its round side. Give it space to build momentum.",
  skate:
    "Set the deck parallel to a slope. Lower Friction to zero for a fast downhill run.",
  cart: "Load small objects through the open top. Use a push or a slope to get the cart moving.",
  bucket:
    "Catch falling drops to add weight, or dip the rim in Water. Tip the bucket to pour the water out.",
  pipe: "Line up the open ends with a moving part. Only objects narrower than the inside fit.",
  cheese:
    "Put this movable snack on the floor. Mice head toward the first piece you placed.",
  train:
    "The engine needs a track or floor for traction. Set Power for speed or Reverse for the return trip.",
  toy: "Leave space overhead. This wind-up toy hops forward for the first six seconds of a run when powered.",
  beach:
    "Use this large, light ball on wide paths. It bounces and floats high in water.",
  golf: "Roll this tiny ball through narrow gaps. It bounces, so give it a backstop.",
  poolball:
    "Send this smooth ball along a shallow slope. Aim through another ball’s center for a straight hit.",
  cork: "This light ball floats easily. Drop it into deep water to see it rise back up.",
  baseball:
    "Use this medium-sized ball for a bouncing target game. Tilt its landing surface to aim the next hop.",
  yarn: "Roll this soft ball near Milo. Watch the cat chase it and bat it away.",
  counterweight:
    "Hang this dense load from a rope. Adjust Weight to balance the other side.",
  raft: "Lay this wide float flat on water. Keep cargo near the middle to avoid tipping.",
  hay: "This light, rough block makes a low-bounce landing. Pin it to keep it in place.",
  cube: "Set this slippery cube on a tilted surface. It slides easily even without wheels.",

  pulse:
    "Turn a long press into one short signal. Set its length with Delay in Properties.",
  toggle:
    "The first pulse switches the output on. The next switches it off. Release the input between pulses.",
  nand: "Connect two or more controls. It sends a signal unless all of them are on together.",
  nor: "Connect several controls. It sends a signal only when every control is off.",
  waterwheel:
    "Aim a pump at either side of the rim to turn it. Add a drive belt to a generator.",
  winch:
    "Start a rope here and attach a load. Connect a drive belt from a motor, or use the built-in drive. Reverse pays out rope. Set spool size and rope limits in Properties.",
  swing: "Rocks from side to side. Adjust Power for speed.",
  bumper:
    "Place this round bumper in a moving toy’s path. A hit gives the toy an extra push away from the center.",
  windturbine:
    "Put the round hub inside a Wind tunnel. Wire the turbine straight to a bulb or a battery. The generator is built in. Watch the blades coast when the breeze stops.",
  windmill:
    "Point an air jet at it or place in a wind tunnel. Connect a drive belt.",
  flywheel:
    "This larger, heavier wheel turns on a central axle and coasts with very little drag when free.",
  mesh: "Lay this deck across an opening to support toys while water drops fall through.",
  orbit:
    "Place the well across a moving toy’s path. It pulls loose parts toward its center while they are inside.",
  vortex:
    "Start a loose toy to one side of the center. The whirlpool pushes it around as long as it stays inside.",
  repel:
    "Place a toy just off-center inside this zone. It gets a push away from the middle.",
  float:
    "Gravity stops pulling while a toy is inside. Moving toys keep drifting, so start one at rest to make it hover.",
  receiver:
    "Point a laser at this eye. Wire this eye and a battery to a bulb. The eye tells the bulb when to light.",
  turbine:
    "Place above a steaming spout. Use a drive belt to spin a load, or wire it to a lamp.",
  generator:
    "Connect a drive belt from a spinning part. Wire this wheel to power another toy as it turns. Spin faster to raise the voltage. Adding bulbs makes the wheel harder to turn.",
  ratchet:
    "Transmits clockwise rotation only. Connect the output with a drive belt.",
  relay:
    "Keep the input on for the delay in Properties. The signal ends as soon as the input goes off.",
  latch: "A single pulse keeps the output on until Reset.",
  xor: "Sends a signal when exactly one wire is active.",
  drum: instrumentTip,
  chimes: instrumentTip,
  snare: instrumentTip,
  gong: instrumentTip,
  cymbal: instrumentTip,
  balloon:
    "Larger balloons lift more weight. Add a rope below to tether one. A slack rope allows it to rise.",
  scissors:
    "Place the brass pivot over a rope. Tap during Play or send power to cut it.",
  cage: "Place a balloon inside. Tap or send power to open the hatch. Flip to release from below.",
  plunger:
    "Drop a ball or crate on the handle to press it. A resting load keeps the signal on. You can also tap it or wire a signal into it.",
  dynamite:
    "Starts a countdown on Play or when powered. Land a water drop on top to stop the confetti until Reset.",
  tnt: "It pops at Play without a wire. Wire a plunger to make it wait. A nearby burst can set it off too.",
  rocket:
    "Flies nose first on Play. Wire a battery through a toggle to wait for launch.",
  candle:
    "The flame pops balloons and bubbles. Water or an air jet puts it out until Reset.",
  cannon:
    "Tap or send a pulse to launch a bouncing foam ball. Put an air jet under its path to lift it over a wall.",
  popgun:
    "Tap or send a pulse to fire a tiny bouncing cork. The same jet pushes a cork farther than a foam ball.",
  glove:
    "Tap or send a pulse to punch nearby toys. Leave space for the glove to extend.",
  mixer:
    "A spinning paddle with limited torque. Give it enough room to turn or a wall will stop it.",
  laser:
    "New lasers shine white. Adjust Intensity and Beam width in Properties. Aim through a prism to split the beam or pick a colour in Properties. A single colour bends without splitting. Pops bubbles and balloons. Aim past a black hole to bend the beam. Pair two wormholes or a black and white hole to send beams across the board. Wire to control it.",
  teapot: "Steam lifts toys above the spout. Use a Mesh deck to let steam through. Solid shelves block it.",
  motor:
    "Wire a battery through a switch and choose Brake, Coast or Lock in Properties. Snap a gear to the rim, drive a belt or turn a rigid rod on a crank. A red label explains why a powered motor stopped.",
  gear: "Turn on Snap and bring the rim near a motor or gear. Arrows show direction. Smaller gears spin faster. A red cross warns of a conflict.",
  switch:
    "Wire a battery to the toggle, then the toggle to a bulb. Tap during Play to open or close the path. Remove any direct wire from battery to bulb.",
  button:
    "Wire a battery to the button, then the button to a device. Hold it during Play to let power through. Release to stop.",
  battery:
    "Starts full. Wire Battery → Toggle → Bulb. Each powered device uses charge. A spinning generator, turbine or lit solar panel can refill it. Change starting charge and run time in Properties. Find the current limit in Advanced.",
  sensor:
    "Detects movable parts in front of the lens. Rotate the lens to change its view.",
  plate:
    "Place it face up on a route. A loose part resting on top keeps the signal on until it moves away.",
  counter:
    "Counts each change from off to on. Its output stays on after reaching the chosen count.",
  controller:
    "Wire this board to a Wind-up bot or a battery-powered bulb. Tap Program to change the steps. For Until signal, wire a battery through a button to the board, or use a sensor.",
  timer:
    "Alternates between off and on. Delay sets the length of each half-cycle.",
  and: "Connect at least two sources. All inputs must be on.",
  or: "Turns on when any input is on.",
  not: "Use this gate to reverse a signal. Turn the input off to turn the output on.",
  lamp: "Wire a battery to the bulb. Add a blue wire from a timer to make it blink. Less voltage makes the bulb dimmer.",
  gate: "Opens after a delay. If wired, opens only while powered.",
  party: "Wire a battery through a toggle or connect a timer to fire confetti.",
  pulley:
    "Start two ropes here, one to each movable load. Or connect two pulleys by rope and hang a load from each. The heavier load pulls the lighter one up.",
  magnet:
    "Pulls steel more strongly up close. Reverse to push instead. Unpin the magnet to see both move.",
  tank: "Pump water into the top. Tap the tank in Play to drain it. Add an Overflow tube to send extra drops to a lower tank.",
  basin:
    "Fill this pool with a pump. Float a duck inside and tap the pool to lower the water. A green arrow means the drain is open.",
  drain:
    "Place the grate under falling drops or connect a tube from a higher tank. Water leaves the machine here.",
  tipper:
    "Fill the bucket until it tips and pours. Leave room on the right for the splash. Choose Pour left under Advanced to switch sides.",
  watercontact:
    "Wire a battery to the contact and the contact to a bulb. Aim drops between the copper pads to turn the bulb on. Try this only in the game.",
  levelsensor:
    "Put the centre marker inside a tank. Wire it to a bell. Move it higher to make the bell ring later. Choose Signal when water is below the marker to refill instead.",
  ram: "Connect a pump to the side port. The plate pushes right. Rotate the piston to aim it. Stop the flow to bring it back.",
  hydrolift:
    "Put a crate on top and connect a pump. If it sticks, try more pump pressure or a larger piston area in Advanced.",
  compressor: "Choose Air hose and tap a green inlet to pump air. Add a power wire to control it.",
  airtank: "Store air for later. A bigger tank fills slowly and runs a machine for longer.",
  airvalve: "Tap during Play to open or close the air path.",
  airsplit: "Attach two Air hoses to share one supply.",
  airnozzle: "Use an Air hose to make a jet. Rotate it to aim at a light object.",
  airpiston: "Pin the base and supply air to move its plate. Rotate to push sideways.",
  airmotor: "Connect an Air hose to spin this axle. Leave the motor unpinned.",
  inflatable: "Pump air in. Tap to vent and tap again to fill. In Properties, try venting near a flame or light beam.",
  airlauncher: "Build pressure and fire a foam ball. Raise Trigger pressure in Properties for higher shots.",
  airwhistle: "Supply air for a whistle. Place it near Milo to wake him, even when muted.",
  pressureswitch: "Connect an Air hose and send a signal when pressure reaches the trigger.",
  parcel: "Drop a parcel into a bin with the same label. Change the label in Properties.",
  reader: "Put the window just above the arrow. A matching box turns the scanner green briefly. Move it closer if the signal ends too soon.",
  diverter: "Drop a parcel through the arrow. Tap during Play to swap directions or wire a scanner.",
  dispatch: "Match the parcel label to the bin. Each delivery sends one short signal.",
  feeder: "Drop three parcels automatically. Change the number or alternate labels in Properties.",
  stamper: "Pass a parcel through the press to change its label. A wire makes the press wait for a signal.",
  batch: "Wire one or more bins here. Two bins can deliver at once. At the target the signal stays on.",
  watermotor:
    "Run a hose to the top and add a drive belt to a generator. Leave the axle unpinned. Catch the drops underneath.",
  gauge:
    "Connect the pump to the left and a water machine to the right. A higher source gives more pressure. Try moving the pump up.",
  pump: "Sprays drops on its own. Connect a tube to a nozzle or tank. For a tank, try Auto-fill in Properties. A blue signal wire needs a gold power wire too.",
  nozzle:
    "Start a tube or hose at the pump and tap this nozzle. Rotate the narrow end to aim the jet. Try Jet speed in Properties.",
  funnel:
    "Catch falling drops in the wide end. Connect the funnel to a nozzle lower down. To go uphill, use a pump.",
  tap: "Connect a pump to the tap, then the tap to a nozzle. Tap the red handle during Play. In line with the pipe means open. Try half flow in Properties to drain a tank more slowly.",
  junction:
    "Connect one tube in and two out. Drops take turns going left and right. Connect the left branch first.",
  elbow:
    "Connect a tube to the top. Water turns and comes out of the side. Add another tube there to steer the route.",
  claw: "Grabs a loose load below it. Raise Grip strength for heavier cargo. Switch off to release.",
  cat: "Wake Milo with a bump, music, a speaker or an air whistle nearby. Try a mouse or yarn for a chase.",
  mouse: "Moves toward the first piece of cheese on the board.",
  portal:
    "Use at least two. Toys exit through the next open portal in placement order. A bar marks a switched-off portal.",
  pool: "Light parts float and dense parts sink. A tilted raft can right itself. Dip a bucket rim to fill it.",
  keys: "Hit any of the seven bars to play a note. Mirror the instrument to reverse the order of the notes.",
  paint: "Colors parts on contact. Choose its color in Properties.",
  lift: "The elevator slows under load. Keep the path clear. Wire a battery through a toggle to pause it.",
  rotor:
    "Spins around its center. Adjust torque for heavy loads. A fixed obstruction stalls it.",
  sticky:
    "Lay this pad across the end of a route. A strong pull or heavy impact can overcome its grip.",
  fish: "Place the fish inside water to make it swim. Outside the water it falls like a loose toy.",
} satisfies Record<PartKey, string>;
export function lesson(ps: Part[], p: Part | undefined, link: boolean) {
  const feeds = ps.filter((q) =>
    q.links?.some((l) => l.type === "wire" && l.to === 0),
  );
  const control = feeds.find((q) => q.kind === "switch" || q.kind === "button");
  if (control && feeds.some((q) => q.kind === "battery"))
    return "Select the control and use Connect parts to route the battery through it.";
  if (
    control &&
    !ps.some((q) =>
      q.links?.some((l) => l.type === "wire" && l.to === ps.indexOf(control)),
    )
  )
    return "Wire the battery to your control first.";
  if (feeds.length)
    return (
      "3 of 3 · Press Play." +
      (control
        ? control.kind === "button"
          ? " Hold the button."
          : " Tap the toggle."
        : "")
    );
  if (link) return "2 of 3 · Tap the bulb’s green dot.";
  if (p) return "2 of 3 · Tap the cable button and choose Power wire.";
  return ps.length === 1
    ? "1 of 3 · Place a battery."
    : "2 of 3 · Select your power source.";
}
