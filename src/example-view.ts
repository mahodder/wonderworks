import { thumbnail, toy } from "./art.ts";
import { examplePrompts } from "./example-prompts.ts";
import { esc, icon } from "./icons.ts";
import {
  examples,
  experiments,
  liftingExperiment,
  patrolExperiment,
  signalExperiment,
  candleExperiment,
  rainbowExperiment,
} from "./machines-examples.ts";
import { part, spectrum, type Part } from "./registry.ts";

type Experiment = (typeof experiments)[number];

// A close-up at menu scale. Draw the workshop toys without starting a Run.
function picture(experiment: Experiment) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 224;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  if (experiment === patrolExperiment) {
    toy(c, part("platform", 100, 102, 0, 188, 14));
    toy(c, part("robot", 54, 54, 0, 64, 81));
    toy(c, part("controller", 137, 49, 0, 97, 63), 0, true, 1);
  } else if (experiment === signalExperiment) {
    toy(c, part("button", 46, 73, 0, 70, 48));
    toy(c, part("drum", 136, 67, 0, 102, 73));
    toy(c, part("lamp", 79, 29, 0, 36, 47), 0, true);
  } else if (experiment === candleExperiment) {
    toy(c, part("crate", 40, 28, 0, 48, 48));
    toy(c, part("plunger", 40, 84, 0, 47, 54));
    toy(c, part("fan", 95, 75, 90, 56, 35));
    toy(c, part("candle", 164, 62, 0, 47, 80));
    toy(c, part("plank", 164, 105, 0, 71, 12));
  } else if (experiment === rainbowExperiment) {
    c.lineWidth = 4;
    c.lineCap = "round";
    for (const [band, x, y, xx, yy] of [
      [3, 4, 37, 51, 37],
      [0, 51, 37, 147, 43],
      [1, 51, 37, 147, 60],
      [2, 51, 37, 147, 77],
      [3, 147, 60, 196, 60],
    ]) {
      c.strokeStyle = spectrum[band];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(xx, yy);
      c.stroke();
    }
    toy(c, part("prism", 51, 37, 0, 67, 67));
    toy(c, { ...part("prism", 147, 61, 0, 74, 74), flip: true });
  } else if (experiment === liftingExperiment) {
    c.strokeStyle = "#ffdb85";
    c.lineWidth = 4;
    c.beginPath();
    for (const x of [46, 146]) {
      c.moveTo(x, 24);
      c.lineTo(x, 87);
    }
    c.stroke();
    for (const x of [46, 146]) toy(c, part("winch", x, 25, 0, 48, 48));
    toy(c, part("crate", 46, 74, 0, 28, 28));
    toy(c, part("crate", 146, 81, 0, 56, 56));
  } else {
    toy(c, part("plank", 100, 99, 0, 194, 16));
    toy(c, part("cat", 66, 52, 0, 110, 76));
    toy(c, part("yarn", 121, 72, 0, 38, 38));
    toy(c, part("candle", 163, 51, 0, 46, 80));
  }
  return canvas.toDataURL();
}

const hint = (experiment: Experiment) => `<details class="experimentHint">
  <summary>${icon("Lightbulb")}Show me a hint${icon("ChevronDown")}</summary>
  <p>${esc(experiment.hint)}</p>
</details>`;

export function exampleHelp(index: number, parts: Part[]) {
  const example = examples[index];
  const experiment = experiments.find((e) => e.index === index);
  if (!experiment) {
    const prompt = examplePrompts[example.title];
    if (!prompt || !example.parts.every((p, i) => parts[i]?.kind === p.kind))
      return "";
    return `<div class="experimentHelp"><h3>${esc(example.title)}</h3><p>${esc(prompt)}</p></div>`;
  }
  if (!experiment.matches(parts)) return "";
  return `<div class="experimentHelp">
    <h3>${esc(experiment.question)}</h3>
    <p>${esc(experiment.instructions)}</p>
    ${hint(experiment)}
  </div>`;
}

function featured(experiment: Experiment) {
  const { index, question } = experiment;
  const theme =
    experiment === patrolExperiment
      ? "patrol"
      : experiment === signalExperiment
        ? "band"
        : experiment === liftingExperiment
          ? "lifting"
          : experiment === candleExperiment
            ? "candle"
            : experiment === rainbowExperiment
              ? "rainbow"
              : "milo";
  return `<section class="experiment ${theme}">
    <button data-act="example:${index}" aria-labelledby="experimentTitle${index}" aria-describedby="experimentGoal${index}">
      <img src="${picture(experiment)}" alt="">
      <span><strong id="experimentTitle${index}">${esc(examples[index].title)}</strong>
      <span id="experimentGoal${index}">${esc(question)}</span></span>
      ${icon("ChevronRight")}
    </button>
    ${hint(experiment)}
  </section>`;
}

export function exampleList() {
  return (
    `<div class="experiments">${experiments.map(featured).join("")}</div>` +
    examples
      .map((e, i) =>
        experiments.some(({ index }) => i === index)
          ? ""
          : `<button class="wide" data-act="example:${i}"><img alt="" src="${thumbnail(e.parts)}">${esc(e.title)}</button>`,
      )
      .join("")
  );
}
