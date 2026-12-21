import { tappable, type Part } from "./registry.ts";

const playTips: Record<string, string> = {
  tank: "Tap the tank to open or close its drain.",
  basin: "Tap the pool to open or close its drain.",
  diverter: "Tap the diverter to change the arrow.",
  airvalve: "Tap the air valve to start or stop the flow.",
  inflatable: "Tap the balloon to let air out. Tap again to refill it.",
  tap: "Tap the red handle to start or stop the water.",
  switch: "Tap the toggle to switch it on or off.",
  button: "Hold the button. What changes when you let go?",
  plunger: "Tap the red plunger to send a signal.",
  scissors: "Tap the scissors to cut a rope.",
  cage: "Tap the cage to open its hatch.",
  cannon: "Tap the toy cannon to fire a foam ball.",
  popgun: "Tap the popgun to fire a cork.",
  glove: "Tap the boxing glove to give a toy a push.",
};

// Examples and discoveries keep their own prompts except for flow and sorting controls.
const flowControls = new Set([
  "tank",
  "basin",
  "diverter",
  "airvalve",
  "inflatable",
  "tap",
]);
export function playTip(parts: Part[], guided: boolean) {
  const present = new Set(parts.map((p) => p.kind));
  const kind = tappable.find(
    (k) => (!guided || flowControls.has(k)) && present.has(k),
  );
  return kind && playTips[kind];
}

// Keep the current puzzle, experiment or challenge above these shared topics.
const topics = [
  [
    "Find a part",
    "Swipe along the tray or choose Find. Try a name like “marble” or a collection like “Robotics”. Choose All to search every collection. Turn on Details to see what each part does.",
    "Select a part and tap its name to open its guide. To place several copies, pick a part from the tray and choose Repeat. Tap Done to finish.",
  ],
  [
    "Move, resize and turn",
    "Drag a part from the tray or tap a part and then tap the board. Drag a part to move it. Drag ↻ to turn it or ↔ to change its size. Near a wall, look for the handle on the other side. To stop a drag, tap Cancel drag with another finger or press Escape.",
    "For a small change, select a part and tap Adjust. Hold an arrow to move it. Try Size on a plank and choose Left end to keep that end still. In Turn, choose Left end as the pivot. What happens to the other end?",
    "The gold pin holds a part still during Play. Tap the pin to let the part move. Turn on Blueprint in Settings to see sizes.",
  ],
  [
    "Test a change in Properties",
    "Select a ruby marble and open Properties. In Example, the original is on the left. Your changes are on the right. Raise Bounce and press Replay. Which marble goes higher?",
    "Choose My machine to test the change on your board. Open Advanced for more settings. Choose Apply to keep your changes or Cancel to leave the part as it was.",
  ],
  [
    "Connect parts",
    "Place a battery and a light bulb. Select the battery, choose Connect parts → Power wire and tap the bulb. Press Play. Does the bulb light up?",
    "Gold wires carry power. Blue wires tell a part when to run. Press Reset and add a timer. Connect the timer to the bulb with a Signal wire. Keep the battery wire. What makes the bulb blink?",
    "To switch the bulb yourself, remove the timer wire and the direct battery wire. Wire Battery → Toggle → Light bulb. Press Play and tap the toggle. Try a button in place of the toggle. How long does the bulb stay on?",
    "Tap a line to move or disconnect it. For a rope, drag from the gold dot to a green dot. Drag the gold handle up or down to change the length. Try a spring to see the parts bounce. For a drive belt, try connecting a motor to a small flywheel.",
  ],
  [
    "Watch, pause and try again",
    "Press Play to start. Press Pause to see one moment. Drag the slider to go back or use the arrows to move one step at a time. Resume keeps the machine going. Reset takes you back to your build.",
    "If Hint appears, tap it for an idea. Tap × or press Escape to close it. Open More for replays and motion trails. To follow a wire or tube, choose Trace connections and tap a part. Close Trace to use the switches again.",
    "Pause and choose More → Motion analysis. Turn on velocity arrows to see how fast each part moves and which way it goes.",
  ],
  [
    "Try water and air",
    "Choose Water Works in Find. Place a water pump and a water nozzle. Select the pump, choose Connect parts → Water tube and tap the nozzle. Press Play. Which way does the water go? Try a flexible hose or split the stream with a T-junction.",
    "Fill a water tank from above. Tap it during Play to open the drain. An overflow tube catches extra water when the tank fills up. To try Auto-fill, connect a pump straight to the tank and open the pump’s Properties.",
    "Put a water level sensor inside the tank. Wire it to a bell. How high does the water rise before the bell rings? A wet water contact lets battery power through. Only try this in the game.",
    "Connect a water pump to a pressure gauge, then connect the gauge to a hydraulic lift. Move the pump higher. What happens to the pressure? Try a larger Piston area in Advanced. The lift can push harder, but it moves more slowly.",
    "Place an air compressor and an inflatable balloon. Select the compressor, choose Connect parts → Air hose and tap the balloon. Press Play. Tap the balloon to let air out. Tap it again to fill it.",
  ],
  [
    "Build a delivery line",
    "Put a parcel feeder above a delivery bin. Match the shapes on their labels. Press Play and watch the bin count parcels. Press Reset and connect the bin to a batch counter with a Signal wire.",
  ],
  [
    "Use the keyboard and mouse",
    "Press Space to play or pause. Press / to open Find. Press R to turn a part or its preview. Delete removes the selected part. Press Ctrl + Z or ⌘ + Z to undo a change.",
    "Use the arrow keys to move a selected part. Hold Shift to move ten units at a time. Hold Alt while dragging to skip snapping. Use the mouse wheel to zoom. Drag empty space to move the view.",
  ],
];

const building = [
  [
    "Arrange parts together",
    "Select a part and choose Try with to find a partner. To start a set, choose Select multiple. Tap more parts or drag a box around them. On a keyboard, hold Shift and press ] to add the next part. Choose Connect pair to join two parts.",
    "Drag any selected part to move the set. Choose Group to keep the parts together after you tap Done. Try Arrange to line up the bottoms. With three or more parts, try Equal gaps.",
    "Select one part on the board. Choose Repeat to preview a pattern. Move the second set to change the gaps and direction.",
  ],
  [
    "Save, reuse and share",
    "Choose Save creation and give your machine a name. Choose Save creation again to keep a copy in My Creations. To give it to a friend, choose Share file or code.",
    "To reuse a set, select a part and choose Select multiple. Add the other parts you want. Choose Save component. Open Saved components in the tray to add the set to another build.",
    "Open a friend’s file or code in My Creations. Choose Keep original &amp; remix to save the original and try your ideas on a copy.",
  ],
];

export function workshopHelp(freeBuild: boolean, puzzle: boolean) {
  const introduction = freeBuild
    ? "<p><b>Try ringing a bell.</b> Tap Find and search for “bell”. Choose the bell and tap the board to place it. Place a ruby marble above it and press Play. Did the marble hit the bell? Press Reset and move the bell. Can you use a tilted plank to guide the marble?</p>"
    : puzzle
      ? "<p>Open Goal during Play to check your task. Reset keeps your changes. Start over puts your parts back in the tray.</p>"
      : "";
  const sections = puzzle ? topics : [...topics, ...building];
  return (
    introduction +
    sections
      .map(
        ([title, ...lines]) =>
          `<details class="workshopTopic"><summary>${title}</summary>${lines.map((line) => `<p>${line}</p>`).join("")}</details>`,
      )
      .join("")
  );
}
