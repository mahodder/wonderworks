import type { Part, PartKey } from "./registry.ts";
const instrumentTip =
  "Drop a ball onto the instrument or wire a timer to it. Can you play a beat that wakes Milo?";
export const tips: Record<string, string> = {
  concave:
    "Aim two beams side by side at the hollow face. They meet at a point called the focus. Raise Curvature to bring the focus closer.",
  convex:
    "Aim two beams at the curved face. Watch them spread apart as they bounce back. What happens if you raise Curvature?",
  filter:
    "Choose red, green or blue in Properties. Only that colour can pass through the filter.",
  combiner:
    "Aim two lasers at the combiner. Their colours mix into one beam on the right. Turn the combiner to aim it.",
  grating:
    "Shine white light through the grating. Look for a straight beam with a rainbow on each side. Red spreads out the most. Change Separation to move the rainbows apart.",
  fibre:
    "Set two fibre ends to the same channel. Shine a beam into one end. It comes out along the other end’s arrow. Turn that end to aim.",
  photocell:
    "Wire the light switch and a battery to the same bulb. Shine a beam at the lens. When the light is bright enough, the switch tells the bulb to glow.",
  glassblock:
    "Aim a beam at the glass, then turn the block. The beam bends twice. It comes out pointing the same way, a little to one side.",
  polarizer:
    "Shine a beam through two filters. The first cuts the light in half. Line up the filters for the brightest beam. Turn one by 90° to block it.",
  flashlight:
    "Aim the flashlight at a target. Widen the cone to light a larger area. Wire Battery → Toggle → Flashlight. Tap the toggle to switch the light on and off.",
  north:
    "Unpin a magnet so it can move. A north pole pulls a south pole closer and pushes another north pole away. Both attract steel.",
  south:
    "Unpin a magnet so it can move. A south pole pulls a north pole closer and pushes another south pole away. Try changing Strength.",
  electro:
    "Wire a battery to the electromagnet. It pulls steel closer. More voltage gives a stronger pull. Reverse the poles to see how another magnet reacts.",
  cell: "Wire a battery or generator to charge this empty battery. Connect a bulb. When the power stops, the stored charge keeps the bulb lit.",
  capacitor:
    "Wire Battery → Toggle → Capacitor → Light bulb. Turn the toggle on to store energy. Turn it off and watch the bulb fade. Add a second bulb. Does it fade faster?",
  resistor:
    "Wire Battery → Resistor → Light bulb. Set Resistance to 1. This adds 10 ohms of resistance and halves the voltage at the bulb. Add another bulb and watch both dim.",
  fuse: "A fuse stops the flow of power if the current gets too high. Look for a red cross. Press Reset to try again.",
  transformer:
    "Wire a battery to the transformer. Set Turns ratio to 2 to double the voltage or 0.5 to halve it. In this game, the voltage stops at 40 volts.",
  tesla:
    "Wire a battery to the lightning generator. Sparks jump to the nearest metal within reach. Change Reach in Properties to send sparks farther.",
  copper:
    "Wire a battery to a copper strip. Power can travel through pieces of metal that touch. Wire the last piece to a bulb to test the path.",
  voltmeter:
    "Connect this meter to a power wire to read the voltage. It uses no power. Compare readings on either side of a resistor connected to a bulb.",
  ammeter:
    "Wire Battery → Ammeter → Light bulb. One bulb draws 1 amp of current. Add a second bulb to the meter. What does it read now?",
  mirror:
    "Rotate the silver strip to steer a laser. At 45° a beam coming from the left turns down. At −45° it turns up.",
  prism:
    "Shine white light through the prism. It splits into red, green and blue. A single colour bends towards the base. To make white again, catch all three rays with a second prism. Turn it upside down and match Strength.",
  lens: "Aim a beam just above or below the middle of the lens. Raise Strength to bend it more. Choose Spread rays to bend it away from the middle.",
  splitter:
    "Aim a beam at the strip. Part goes straight through and part bounces off. Turn the strip to aim the second beam. Raise Reflected share to make that beam brighter.",
  colorsensor:
    "Choose a colour in Properties. Aim a matching beam at the sensor to send a signal. What happens if you change the colour of the beam?",
  solar:
    "Aim a laser straight at the panel and wire it to a motor. Try a dimmer beam or tilt the panel. Does the motor slow down?",
  whitehole:
    "Match the channel of a black hole. Toys and light come out along the white hole’s arrow. Turn it to aim. Raise Strength to launch toys faster. Only the first matching white hole works.",
  wormhole:
    "Set two wormholes to the same channel. Roll a toy into one. It keeps its speed and spin at the other end. Light keeps its colour and direction. Add a third wormhole to make a loop.",
  planet:
    "Place a loose ball inside the dotted circle. Start in orbit gives it a sideways push when you press Play. Turn that off to see the planet pull it straight in. Raise Strength for a stronger pull.",
  forcefield:
    "Drop a ball onto the glowing barrier. It bounces off. Wire Battery → Toggle → Force field. Turn the toggle off to let toys and light through.",
  blackhole:
    "Roll a marble into the dotted circle. The black hole pulls it in and keeps it until Reset. Raise Strength to bend nearby beams more. Add a white hole on the same channel to let toys and light out.",
  marble:
    "Drop the marble onto a tilted plank. Change the slope. Where does the marble land now?",
  steel:
    "Drop a steel ball near a magnet. Watch its path bend. Steel also carries power when it touches copper.",
  rubber:
    "Drop it from a height for a big bounce. Lower Bounce in Properties for a shorter hop.",
  basket:
    "Give the basketball a wide path. Drop it onto a hard surface. How high does it bounce?",
  tennis:
    "Drop this springy ball onto a slope for a series of short hops. Move the starting point to change where it lands.",
  wood: "Roll this light ball down a slope for a gentle push. It floats in water.",
  bowl: "Give this heavy ball a clear downhill path. Its low bounce helps it keep pushing.",
  plank:
    "Raise one end of the plank to make a slope. Drag a side handle to stretch the plank across a gap.",
  beam: "Pin the steel beam to hold up a platform. Unpin it to let it fall or swing. Power can flow through the beam when it touches copper or steel.",
  stone:
    "Stack these heavy blocks on a wide base. Pin a block if you need a solid stop.",
  brick:
    "Build a wall one row at a time. Place each brick across the gap between two bricks below it. How tall can you build it?",
  crate:
    "Hang the crate from a rope to lift it. To break it, drop a bowling ball onto a loose crate. A crate stays whole if you pin it or connect it to another part.",
  domino:
    "Stand the dominoes in a row. Keep each gap smaller than the height of a domino. Give the first one a push near the top.",
  glass:
    "Use a glass panel as a floor. A heavy ball can break it. Try a straight drop, then a sideways hit. You can also shine a beam through glass to bend the light.",
  ice: "Tilt the slide a little. Watch a loose crate slide down. Ice has very little friction, so it barely slows the crate.",
  foam: "Drop a ball onto the rubber pad. Tilt the pad to change the direction of the bounce.",
  wall: "Use this upright barrier to stop moving parts. Rotate it to make a shelf.",
  grip: "Slide a crate onto the rough mat. For a stronger grip, raise Friction on the crate too.",
  spring:
    "Drop a ball onto the trampoline. Each bounce gets a little lower. Turn on Powered trampoline in Properties to give each bounce a boost. Look for the lightning bolt.",
  belt: "Put a crate on the conveyor. Change Speed to make the belt move faster or slower. Choose Reverse to change direction. Slippery loads can slide off.",
  pivot:
    "Put a weight on one end of the seesaw. Move it further from the middle. The same weight now tips the board more easily. That’s leverage.",
  wheel:
    "Start a drive belt at a motor and connect it to the flywheel. Watch the wheel spin around its centre.",
  fan: "Aim the air jet across a foam ball’s path. Watch the ball change course. The jet can also blow out a candle or bend a stream of water. Walls block the air.",
  bell: "Hit the bell with a ball or send it a signal. Once it rings, the bell keeps sending a signal until you press Reset.",
  bin: "Drop a ball through the open top. If it hits the rim, make the basket wider or move it sideways.",
  piston:
    "Turn the piston to aim the push. Heavy loads slow it down. If the piston stops, check for a wall in its way.",
  speaker:
    "Wire a battery and a timer to the speaker. Listen for a sound each time the timer switches on. Lower the voltage to make it quieter.",
  gravity:
    "Place a loose part inside the zone. It gets an extra push upwards. Turn the zone to aim the push.",
  drag: "Put the zone across a fast track. Watch a ball slow down as it travels through the zone.",
  wind: "Put a wind tunnel across a toy’s path to blow it sideways. Turn the tunnel to aim the wind or choose Reverse to blow the other way.",
  duck: "Float this light toy in water. Leave room above the surface for it to bob.",
  robot: "Give the bot a flat road to walk on. Can a magnet pull it backwards?",
  car: "Give the car a road with good grip. The wheels push against the road to move the car. In the air, the car keeps moving but the wheels can’t speed it up.",
  bubble: "Give the bubble room to float up. A small bump can pop it.",
  curve:
    "Drop a ball near one raised end of this curved track. It rolls through the dip and up the other side.",
  rail: "Tilt the rails slightly downhill. Line up the ends so a marble can roll from one rail to the next.",
  platform:
    "Use this wide, fixed base to hold a machine. Leave a gap where parts should fall.",
  ramp: "This slope starts tilted. Turn it to change which end is downhill.",
  barrel: "Put the barrel at the top of a ramp. Give it room to pick up speed.",
  skate:
    "Tilt the skateboard to match the slope. Lower Friction to zero for a fast downhill ride.",
  cart: "Drop a few small toys into the cart. Start it on a slope or give it a push.",
  bucket:
    "Catch drops in the bucket. It gets heavier as it fills. You can also dip the rim into water to fill it. Tip the bucket to pour the water out.",
  pipe: "Tilt the pipe and roll a ball through it. If the ball gets stuck, try a smaller ball or a wider pipe.",
  cheese:
    "Place a piece of cheese on the floor to attract a mouse. If you add a second piece, the mouse still follows the first.",
  train:
    "Put the train on a track or floor so the wheels can grip. Change Speed to make it go faster. Choose Reverse for the trip back.",
  toy: "Give the toy room to jump. Press Play and watch it hop forwards for six seconds.",
  beach:
    "Use this large, light ball on wide paths. It bounces and floats high in water.",
  golf: "Roll the ball through a narrow gap. Put a wall behind the gap to stop it bouncing away.",
  poolball:
    "Roll this smooth ball down a gentle slope. Aim at the centre of another ball for a straight hit.",
  cork: "Drop the cork ball into deep water. It floats back to the surface.",
  baseball:
    "Drop the baseball onto a tilted plank. Change the angle to aim the next bounce.",
  yarn: "Roll this soft ball near Milo. Watch the cat chase it and bat it away.",
  counterweight:
    "Hang this weight from a rope. Change Weight in Properties until the two sides balance.",
  raft: "Place the raft flat on water. Keep the load near the middle so the raft stays level.",
  hay: "Drop a ball onto the hay bale for a soft landing. Pin the bale to keep it in place.",
  cube: "Set this slippery cube on a tilted surface. It slides easily even without wheels.",

  pulse:
    "Hold a button down. Pulse sends just one short signal. Set Delay in Properties to change how long the signal lasts.",
  toggle:
    "Send a short signal to switch the flip-flop on. Send another to switch it off. Let go of the button between taps.",
  nand: "Connect two controls. The NAND gate sends a signal unless both are on. Add a third control. Can you stop the signal?",
  nor: "Connect two controls. The NOR gate sends a signal only when both are off. Add more controls and they all need to be off.",
  waterwheel:
    "Aim a pump at one side of the wheel. Watch the water turn it. Try aiming at the other side.",
  winch:
    "Run a rope from the winch to a load. The winch has its own motor. Choose Reverse to let the rope out. Change the spool size and rope limits in Properties.",
  swing:
    "Place a ball on the rocker. Watch it roll as the board tips from side to side. Raise Speed to make the board rock faster.",
  bumper:
    "Roll a ball into the bumper. The bumper gives it an extra push away from the centre.",
  windturbine:
    "Put the centre of the blades inside a wind tunnel. Wire the turbine to a bulb or battery. It has its own generator. Watch the blades keep spinning when the wind stops.",
  windmill:
    "Aim an air jet at the blades or put the windmill in a wind tunnel. Use a drive belt to turn another wheel.",
  flywheel:
    "Spin the heavy wheel with a drive belt. Once the wheel gets going, it keeps spinning for a long time on its own.",
  mesh: "Place the deck over a gap. It holds up toys but lets water and steam pass through.",
  orbit:
    "Roll a ball past the gravity well. While the ball is inside the circle, the well pulls it towards the centre.",
  vortex:
    "Place a loose toy a little to one side of the centre. The whirlpool pushes it around in a circle while it stays inside.",
  repel:
    "Place a toy just inside the circle. The repulsor pushes it away from the centre.",
  float:
    "Place a loose toy inside the zone to make it hover. Gravity stops pulling while it’s inside. A moving toy keeps drifting.",
  receiver:
    "Aim a laser at the eye. Wire the eye and a battery to the same bulb. The eye tells the bulb when to light.",
  turbine:
    "Put the turbine above a steaming teapot. Wire it to a bulb to make light or use a drive belt to turn another wheel.",
  generator:
    "Connect a drive belt from a spinning wheel to the generator. Wire the generator to a bulb. Spin faster to raise the voltage. Adding more bulbs makes the wheel harder to turn.",
  ratchet:
    "Use a drive belt to turn the ratchet. It passes the motion on in just one direction, clockwise. Try reversing the motor.",
  relay:
    "Send the relay a signal. It waits for the time you set with Delay before it switches on. When the signal stops, the relay switches off straight away.",
  latch:
    "Send one short signal to the latch. It stays on until you press Reset.",
  xor: "Connect two controls. The XOR gate sends a signal when just one is on. Turn both on and the signal stops.",
  drum: instrumentTip,
  chimes: instrumentTip,
  snare: instrumentTip,
  gong: instrumentTip,
  cymbal: instrumentTip,
  balloon:
    "Tie the balloon to a plank with a rope. Leave the rope loose so the balloon can rise. Try a bigger balloon to lift more weight.",
  scissors:
    "Line up the brass screw on the scissors with a rope. Tap the scissors during Play to cut the rope. You can also send a signal.",
  cage: "Place a balloon inside the cage. Tap the cage during Play or send a signal to open the hatch. Flip the cage to open it at the bottom.",
  plunger:
    "Drop a crate onto the red handle. The plunger sends a signal while the crate holds it down. You can also tap the handle or send it a signal.",
  dynamite:
    "Press Play to start the countdown. Add a wire to make it wait for a signal. Land a drop of water on top to stop the confetti until Reset.",
  tnt: "Press Play and the toy pops straight away. Wire a plunger to it to choose when it pops. A nearby burst can set it off too.",
  rocket:
    "Turn the rocket to aim its nose. Press Play to launch it. Add a wire to make it wait for a signal.",
  candle:
    "Move a bubble or balloon over the flame to pop it. Water or an air jet puts the flame out until you press Reset.",
  cannon:
    "Tap the cannon during Play or send a signal to fire a foam ball. Put an air jet under the ball’s path to lift it over a wall.",
  popgun:
    "Tap the popgun during Play or send a signal to fire a bouncing cork. An air jet pushes the cork further than a foam ball.",
  glove:
    "Tap the glove during Play or send a signal to give a toy a push. Leave room for the glove to reach out.",
  mixer:
    "Drop a ball beside the spinning paddle. Leave enough room for the paddle to turn. If it hits a wall, it stops.",
  laser:
    "Aim the white beam through a prism. Look for three colours. Pick one colour in Properties and try again. Change Intensity to make the beam brighter or Beam width to make it wider.",
  teapot:
    "Put a light toy above the spout. Watch the steam lift it. Steam passes through a mesh deck but a solid shelf blocks it.",
  motor:
    "Turn on Snap and move a gear until it touches the motor. Watch the gear turn the other way. A red label tells you why a motor has stopped.",
  gear: "Turn on Snap. Move a gear close to a motor or another gear. The arrows show which way each gear turns. If you see a red cross, move one gear away.",
  switch:
    "Wire Battery → Toggle → Light bulb. Tap the toggle during Play to turn the bulb on or off. If the bulb stays on, remove any wire straight from the battery to the bulb.",
  button:
    "Wire Battery → Button → Light bulb. Hold the button during Play to light the bulb. Let go to turn it off.",
  battery:
    "Wire a battery to a bulb. A new battery starts full. Each part it powers uses some charge. Change the starting charge or run time in Properties.",
  sensor:
    "Move a toy past the front of the lens. The sensor sends a signal as the toy passes. Turn the lens to watch a different path.",
  plate:
    "Place the plate face up. Drop a loose crate on top. The plate sends a signal for as long as the crate presses down.",
  counter:
    "Send a signal to the counter. It counts each time the signal switches on. Once it reaches the target, it keeps its own signal on.",
  controller:
    "Wire the board to a wind-up bot. Choose Program to change the steps. For Until signal, connect a sensor to the board. You can also use a button powered by a battery.",
  timer:
    "Wire the timer to a drum. The timer switches on and off again and again. Delay sets how long it stays on and how long it stays off.",
  and: "Connect two controls. The AND gate sends a signal only when both are on. Add a third control and all three must be on.",
  or: "Connect two controls. The OR gate sends a signal when either one is on. Try turning both on. What happens?",
  not: "Wire a pressure plate to the NOT gate. The gate sends a signal while the plate is empty. Press the plate and the gate stops sending it.",
  lamp: "Wire a battery to the bulb to make it glow. Add a blue signal wire from a timer to make it blink. Less voltage gives a dimmer glow.",
  gate: "Rest a ball on the door. It opens after a short wait. Connect a wire to make it open only while the signal is on.",
  party:
    "Wire a timer to Confetti for a shower of colour. To choose when it starts, wire Battery → Toggle → Confetti.",
  pulley:
    "Hang a load from each side of the pulley. Start both ropes at the pulley. The heavier load pulls the lighter one up. Try joining two pulleys with a rope and hanging a load from each.",
  magnet:
    "Put a magnet near a steel ball. The closer it gets, the harder it pulls. Choose Reverse to push the ball away. Unpin the magnet to see both parts move.",
  tank: "Connect a water tube from the pump to the tank. Tap the tank during Play to open the drain. Tap again to close it.",
  basin:
    "Fill this pool with a pump. Float a duck inside and tap the pool to lower the water. A green arrow means the drain is open.",
  drain:
    "Place the grate under falling drops or connect a tube from a higher tank. Water leaves the machine here.",
  tipper:
    "Fill the bucket until it tips and pours. Leave room on the right for the splash. Choose Pour left under Advanced to switch sides.",
  watercontact:
    "Wire a battery to the contact and the contact to a bulb. Aim drops between the copper pads to turn the bulb on. Try this only in the game.",
  levelsensor:
    "Put the centre mark inside a tank. Wire the sensor to a bell. Fill the tank. The bell rings when the water reaches the mark.",
  ram: "Connect a water pump to the side of the piston. The plate pushes to the right. Turn the piston to aim it. Stop the water to pull the plate back.",
  hydrolift:
    "Set a crate on the platform. Connect a water pump to lift it. If the lift sticks, raise the pump or increase Piston area in Advanced.",
  compressor:
    "Connect an Air hose from the compressor to a green inlet. Press Play to pump air. The compressor starts on its own.",
  airtank:
    "Fill the tank with a compressor. A larger tank takes longer to fill but can run a machine for longer.",
  airvalve:
    "Connect an Air hose to each side of the valve. Tap the valve during Play to let air through or stop it.",
  airsplit:
    "Connect a compressor to the splitter. Add two Air hoses to share the air between two machines.",
  airnozzle:
    "Connect an Air hose from the compressor to the nozzle. Turn the nozzle to aim the air at a light toy.",
  airpiston:
    "Pin the base. Connect an Air hose from a compressor to lift the plate. Turn the piston to push sideways.",
  airmotor:
    "Connect an Air hose from a compressor to spin the axle. Leave the motor unpinned.",
  inflatable:
    "Pump air into the balloon. Tap it during Play to let air out. Tap again to fill it. Try setting the balloon to let air out near a flame or a light beam.",
  airlauncher:
    "Connect a compressor and wait for the pressure to build. The launcher fires a foam ball. Raise Trigger pressure in Properties for a higher shot.",
  airwhistle:
    "Connect an Air hose to play a note. Place the whistle near Milo. It can wake him even when the game is muted.",
  pressureswitch:
    "Connect an Air hose to the switch. It sends a signal when the pressure reaches the level you set.",
  parcel:
    "Drop a parcel into a bin with the same label. Change the label in Properties.",
  reader:
    "Move a parcel past the scanner window. The scanner flashes green when the labels match. To sort parcels, put the window just above the diverter arrow.",
  diverter:
    "Drop a parcel through the arrow. Tap the diverter during Play to change where the parcel goes. Wire a scanner to do this for you.",
  dispatch:
    "Drop a parcel into a bin with the same label. The bin sends one short signal for each matching parcel.",
  feeder:
    "Press Play to drop three parcels, one at a time. In Properties, change the number of parcels or switch between two labels.",
  stamper:
    "Pass a parcel through the press to change its label. A wire makes the press wait for a signal.",
  batch:
    "Wire a delivery bin to the counter. It counts two parcels even if two bins get them at the same time. Once it reaches the target, the signal stays on.",
  watermotor:
    "Connect a water pump to the top of the motor. Leave the axle unpinned so it can spin. Put a drain below it to catch the drops.",
  gauge:
    "Connect a water pump to the left side of the gauge. Connect a water machine to the right. Raise the pump and watch the needle show more pressure.",
  pump: "Press Play and the pump sprays water on its own. Run a tube to a tank or nozzle. To control the pump with a sensor, wire both the sensor and a battery to the pump.",
  nozzle:
    "Connect a water tube or hose from the pump to the nozzle. Turn the narrow end to aim the water. Try changing Jet speed in Properties.",
  funnel:
    "Catch falling drops in the wide end. Connect the funnel to a nozzle lower down. To go uphill, use a pump.",
  tap: "Run a tube from a pump to the tap and another to a nozzle. Tap the red handle during Play. When it lines up with the pipe, water flows.",
  junction:
    "Connect a tube from the pump to the top. Add two tubes at the bottom, starting on the left. Drops take turns going left and right.",
  elbow:
    "Run a tube to the top of the joint. Water turns and comes out of the side. Add a second tube to carry it further.",
  claw: "Put a loose crate below the claw. Raise Grip strength to hold heavier loads. Turn the claw off to let go.",
  cat: "Ring a bell near Milo to wake him up. Try a bump, a tune or an air whistle too. Add a mouse or a ball of yarn for him to chase.",
  mouse:
    "Put cheese on the floor and watch the mouse run towards it. If you add more cheese, the mouse heads for the first piece you placed.",
  portal:
    "Place two portals. Roll a toy into one and watch it come out of the other. Add a third to make a route in the order you placed them. A bar marks a closed portal.",
  pool: "Drop a wooden ball and a steel ball into water. Which one floats? Try dipping the rim of a bucket below the surface to fill it.",
  keys: "Hit any of the seven bars to play a note. Mirror the instrument to reverse the order of the notes.",
  paint:
    "Choose a colour in Properties. Roll a ball through the paint pot to change its colour.",
  lift: "Place a crate on the platform. More weight slows the elevator down. Keep the space above it clear.",
  rotor:
    "Give the arms room to spin. A wall can stop them. Raise Torque for more turning force when you add a heavy load.",
  sticky:
    "Put the pad at the end of a track to catch a toy. A strong pull or a hard hit can knock the toy loose.",
  fish: "Place the fish inside water to make it swim. Outside the water it falls like a loose toy.",
} satisfies Record<PartKey, string>;
// Keep controls and follow-up experiments out of the first reading.
export const moreTips: Partial<Record<PartKey, string>> = {
  fibre:
    "Change Cable bend in Properties to curve the cord between the two ends.",
  polarizer:
    "Turn the filter or change Polarisation in Properties. What angle lets half the remaining light through?",
  flashlight:
    "Try a different light colour. Change Intensity for a brighter beam or Beam width for a wider one.",
  wormhole:
    "Wire a battery to a toggle, then wire the toggle to one wormhole. Turn it off to close that end.",
  blackhole:
    "Resize the hole to change how far it pulls. Unpin it to let the wind move it. A beam that hits the centre disappears unless a white hole shares the channel.",
  motor:
    "Try a drive belt or use a rigid rod as a crank. In Properties, choose what happens when the power goes off. Brake slows the motor, Coast lets it spin and Lock holds it still.",
  battery:
    "Try powering two bulbs at once. Lower Maximum current in Advanced. What happens to the light?",
  levelsensor:
    "Choose Signal when water is below the marker. Wire the sensor and a battery to a pump to refill the tank.",
  pump: "For a tank or pool, try Auto-fill in Properties. Set the levels where the pump starts and stops.",
  laser:
    "Aim the beam at a bubble or balloon to pop it. Try bending the beam with a black hole. To send light across the board, pair two wormholes or match a black hole with a white hole.",
};
export function lesson(ps: Part[], p: Part | undefined, link: boolean) {
  const feeds = ps.filter((q) =>
    q.links?.some((l) => l.type === "wire" && l.to === 0),
  );
  const control = feeds.find((q) => q.kind === "switch" || q.kind === "button");
  if (control && feeds.some((q) => q.kind === "battery"))
    return "Remove the wire from the battery to the bulb. Wire the battery to the control instead.";
  if (
    control &&
    !ps.some((q) =>
      q.links?.some((l) => l.type === "wire" && l.to === ps.indexOf(control)),
    )
  )
    return "Wire the battery to the button or toggle first.";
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
  if (p) return "2 of 3 · Choose Connect parts, then Power wire.";
  return ps.length === 1
    ? "1 of 3 · Place a battery."
    : "2 of 3 · Select the battery.";
}
