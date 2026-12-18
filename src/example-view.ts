import { thumbnail, toy } from "./art.ts";
import { icon } from "./icons.ts";
import { examples, miloExperiment } from "./machines-examples.ts";
import { part } from "./registry.ts";

// A close-up at menu scale. Draw the workshop toys without starting a Run.
function miloPicture() {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 224;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  toy(c, part("plank", 100, 99, 0, 194, 16));
  toy(c, part("cat", 66, 52, 0, 110, 76));
  toy(c, part("yarn", 121, 72, 0, 38, 38));
  toy(c, part("candle", 163, 51, 0, 46, 80));
  return canvas.toDataURL();
}

const hint = () => `<details class="experimentHint">
  <summary>${icon("Lightbulb")}Hint${icon("ChevronDown")}</summary>
  <p>${miloExperiment.hint}</p>
</details>`;

export function experimentHelp() {
  return `<div class="experimentHelp">
    <h3>${miloExperiment.question}</h3>
    <p>Press Play and watch the lamp and candle. Try 0.25× for a closer look. Press Reset, change one thing and play again.</p>
    ${hint()}
  </div>`;
}

export function exampleList() {
  const { index, question } = miloExperiment;
  const featured = `<section class="experiment">
    <button data-act="example:${index}" aria-labelledby="experimentTitle" aria-describedby="experimentGoal">
      <img src="${miloPicture()}" alt="">
      <span><strong id="experimentTitle">${examples[index].title}</strong>
      <span id="experimentGoal">${question}</span></span>
      ${icon("ChevronRight")}
    </button>
    ${hint()}
  </section>`;
  return (
    featured +
    examples
      .map((e, i) =>
        i === index
          ? ""
          : `<button class="wide" data-act="example:${i}"><img alt="" src="${thumbnail(e.parts)}">${e.title}</button>`,
      )
      .join("")
  );
}
