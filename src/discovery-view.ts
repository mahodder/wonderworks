import { discoveries, type Discovery } from "./discoveries.ts";
import { icon } from "./icons.ts";

export function discoveryBook(
  earned: string[],
  images: Record<string, string>,
) {
  const count = discoveries.filter((goal) => earned.includes(goal.id)).length;
  return `<div class="bookIntro"><span>Choose any page and press Play. Reach the goal to earn a stamp.</span>
  <strong>${icon("Star")}${count} / ${discoveries.length}</strong></div>
  <div class="bookPages">${discoveries
    .map((d) => {
      const done = earned.includes(d.id);
      return `<button data-act="discover:${d.id}" class="pageGoal ${done ? "collected" : ""}" aria-labelledby="book-${d.id}" aria-describedby="goal-${d.id} status-${d.id}">
    <img src="${images[d.kind]}" alt="">
    <span><strong id="book-${d.id}">${d.title}</strong>
    <span id="goal-${d.id}">${d.goal}</span>
    <small id="status-${d.id}">${done ? icon("Star") + " Stamp earned · Try another way" : "Try it " + icon("ChevronRight")}</small></span></button>`;
    })
    .join("")}</div>`;
}

export function discoveryHelp(d: Discovery) {
  return `<section class="experimentHelp"><h3>${d.goal}</h3><p>Try your own idea or open Hint for a clue. Press Reset to change the machine, then press Play to try again.</p>
  <details class="experimentHint"><summary>${icon("Lightbulb")}Hint${icon("ChevronDown")}</summary><p>${d.hint}</p></details></section>`;
}

export function discoveryStamp(d: Discovery, saved: boolean) {
  return `<button data-act="book" class="paper">${icon("Star")}<span><strong>${saved ? "Stamp earned" : "Solved! Your stamp didn’t save"} · ${d.title}</strong>${d.why}</span>${icon("BookOpen")}</button><button aria-label="Hide stamp" data-act="dismissStamp">${icon("X")}</button>`;
}
