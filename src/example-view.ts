import { thumbnail, toy } from "./art.ts";
import { icon } from "./icons.ts";
import {
  examples,
  experiments,
  liftingExperiment,
} from "./machines-examples.ts";
import { part } from "./registry.ts";

type Experiment = (typeof experiments)[number];

// A close-up at menu scale. Draw the workshop toys without starting a Run.
function picture(lifting: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 224;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  if (lifting) {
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
  <summary>${icon("Lightbulb")}Hint${icon("ChevronDown")}</summary>
  <p>${experiment.hint}</p>
</details>`;

export function experimentHelp(experiment?: Experiment) {
  if (!experiment) return "";
  return `<div class="experimentHelp">
    <h3>${experiment.question}</h3>
    <p>${experiment.instructions}</p>
    ${hint(experiment)}
  </div>`;
}

function featured(experiment: Experiment) {
  const { index, question } = experiment;
  const lifting = experiment === liftingExperiment;
  return `<section class="experiment${lifting ? " lifting" : ""}">
    <button data-act="example:${index}" aria-labelledby="experimentTitle${index}" aria-describedby="experimentGoal${index}">
      <img src="${picture(lifting)}" alt="">
      <span><strong id="experimentTitle${index}">${examples[index].title}</strong>
      <span id="experimentGoal${index}">${question}</span></span>
      ${icon("ChevronRight")}
    </button>
    ${hint(experiment)}
  </section>`;
}

export function exampleList() {
  return (
    experiments.map(featured).join("") +
    examples
      .map((e, i) =>
        experiments.some(({ index }) => i === index)
          ? ""
          : `<button class="wide" data-act="example:${i}"><img alt="" src="${thumbnail(e.parts)}">${e.title}</button>`,
      )
      .join("")
  );
}
