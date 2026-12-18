import { part as p, type Part } from "../src/registry.ts";
import { wired as w } from "../src/levels.ts";
export const labAnswers: Part[][] = [
  [p("filter", 500, 300)],
  [p("prism", 602, 349)],
  [p("combiner", 500, 300)],
  [p("mirror", 320, 130), p("mirror", 320, 456)],
  [p("grating", 375, 300)],
  [p("fibre", 290, 150), p("fibre", 700, 414)],
  [{ ...p("polarizer", 600, 300), polar: 45 }],
  [p("concave", 725, 220)],
  [p("glassblock", 440, 330, -45)],
  [p("flashlight", 140, 300)],
  [
    { ...p("windmill", 240, 255), links: [{ type: "drive", to: 0 }] },
    p("fan", 240, 400),
  ],
  [w(p("battery", 170, 275), 2), w(p("capacitor", 450, 275), 0)],
  [w(p("battery", 170, 178), 4), p("electro", 500, 220)],
  [w(p("battery", 135, 260), 3), w(p("resistor", 350, 260), 0)],
  [w(p("battery", 152, 290), 2), w(p("transformer", 466, 290), 0)],
  [w(p("battery", 160, 315), 3), p("tesla", 440, 315)],
  [p("copper", 452, 293)],
  [p("marble", 500, 120)],
  [p("wormhole", 390, 200), p("wormhole", 905, 370)],
  [p("wormhole", 500, 490), p("wormhole", 500, 65)],
];
