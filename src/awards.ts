import { defs } from "./registry.ts";
import { chapters } from "./campaign.ts";
import { challenges, challengeScore } from "./challenges.ts";
import { levels, type Level } from "./levels.ts";
import { btn, esc, icon } from "./icons.ts";

const starts = Object.keys(chapters).map(Number);
const sections = starts.map((start, i) => ({
  start,
  end: starts[i + 1] ?? levels.length,
  title: chapters[start],
}));
export function chapterFor(index: number) {
  return sections.find((c) => index >= c.start && index < c.end);
}

function stars(count: number, animate = false) {
  return `<span class="medals ${animate ? "earned" : ""}" role="img" aria-label="${count} of 3 stars">${[1, 2, 3].map((n) => `<svg viewBox="0 0 48 48" aria-hidden="true" class="${n <= count ? "lit" : ""}"><path d="M24 3 31 16 46 19 35 30 38 45 24 38 10 45 13 30 2 19 17 16Z" stroke-width="3" stroke-linejoin="round"/><path d="M24 8 24 25 7 21 19 19Z M24 25 41 21 32 29 34 40Z" fill="white" stroke="none" opacity=".36"/></svg>`).join("")}</span>`;
}
function illustration(images: Record<string, string>, kind: string) {
  const d = defs[kind];
  const width = Math.min(140, 90 * Math.max(1, (1.75 * d.h) / d.w));
  return `<span class="prizeArt"><img style="width:${width}%" src="${images[kind]}" alt="" draggable="false"></span>`;
}
export function puzzleShelf(scores: number[], images: Record<string, string>) {
  const earned = levels.map((_, i) => Number(scores[i]) || 0);
  const solved = earned.filter(Boolean).length;
  const total = earned.reduce((a, b) => a + b, 0);
  return `<div class="puzzleShelf">
 <div class="puzzleNav">
 <div class="tally">${icon("Trophy")}<strong>${solved} / ${levels.length} solved</strong><progress aria-label="Puzzles solved" value="${solved}" max="${levels.length}"></progress><span>${icon("Star")}${total} / ${levels.length * 3}</span></div>
 <select id="chapterJump" aria-label="Jump to chapter"><option value="">Jump to chapter</option>${sections.map(({ start, title }, i) => `<option value="${start}">${i + 1}. ${title}</option>`).join("")}</select>
 </div>
 <div class="puzzlePages">${sections
   .map(({ start, end, title }, i) => {
     const used = new Set<string>();
     const done = earned.slice(start, end).filter(Boolean).length;
     return `<section id="chapter-${start}"><h3><span>${i + 1}</span>${title}<small>${done === end - start ? icon("Trophy") + " Complete" : done + " / " + (end - start) + " solved"}</small></h3>
 <div class="prizeGrid">${levels
   .slice(start, end)
   .map((l, n) => {
     const id = n + start;
     const choices = [...l.setup.map((p) => p.kind), ...Object.keys(l.stock)];
     const kind =
       choices.find((k) => !used.has(k) && !["wall", "platform"].includes(k)) ??
       choices[0];
     used.add(kind);
     return `<button class="prizeCard" data-act="level:${id}">${illustration(images, kind)}
 <span class="prizeCopy"><strong>${id + 1}. ${esc(l.title)}</strong><span>${esc(l.goal)}</span></span>${stars(earned[id])}</button>`;
   })
   .join("")}</div></section>`;
   })
   .join("")}</div></div>`;
}

export function challengeShelf(best: number[], images: Record<string, string>) {
  return `<div class="challengeShelf"><div class="prizeGrid">${challenges
    .map(
      (
        ch,
        id,
      ) => `<button class="prizeCard" data-act="challenge:${id}">${illustration(images, ch.setup.at(-1)?.kind ?? "brick")}
 <span class="prizeCopy"><strong>${ch.title}</strong><span>${ch.goal}</span><small>${icon("Trophy")}${best[id] ? "Best " + challengeScore(id, Number(best[id])) : "Try for your first score"}</small></span></button>`,
    )
    .join("")}
 ${btn("book", "BookOpen", "Discovery Book", "paper", true)}</div></div>`;
}

export function puzzleResult(
  l: Level,
  id: number,
  count: number,
  time: number,
  scores: number[],
) {
  const parts = count <= l.par,
    fast = time <= l.bonus;
  const score = 1 + Number(parts) + Number(fast);
  const section = chapterFor(id);
  const previous = Number(scores[id]) || 0;
  const chapter =
    !!section &&
    !previous &&
    levels
      .slice(section.start, section.end)
      .every(
        (_, i) => section.start + i === id || scores[section.start + i] > 0,
      );
  const banner = chapter
    ? section.title + " complete"
    : score === 3
      ? "All three stars!"
      : previous && score > previous
        ? "New best!"
        : "Goal reached!";
  const row = (met: boolean, label: string, result: string, target: string) =>
    `<div class="targetRow ${met ? "met" : ""}">${icon("Star")}<strong>${label}</strong><span>${result}</span><small>${target}</small></div>`;
  const partTarget = l.par + (l.par === 1 ? " part" : " parts");
  const next = section && id + 1 < levels.length ? id + 1 : undefined;
  const body = `<div class="award">
 <div class="awardCase">${stars(score, true)}<strong>${esc(l.title)}</strong><span>${icon("Trophy")}${banner}</span></div>
 <div class="targets">
 ${row(true, "Goal", "Solved", esc(l.goal))}
 ${row(parts, "Parts added", String(count), parts ? "Up to " + partTarget : "Try using " + partTarget + (l.par === 1 ? "." : " or fewer."))}
 ${row(fast, "Time in Play", time.toFixed(2) + " s", fast ? l.bonus + " s or less" : "Try to finish in " + l.bonus + " s or less.")}
 </div>
 ${previous > score ? `<p>Your best is still ${previous} stars.</p>` : ""}
 <div class="awardActions">
 ${next !== undefined ? btn("level:" + next, "ChevronRight", "Next puzzle", "mint", true) : ""}
 ${btn("watch", "Clapperboard", "Watch replay", "paper", true)}
 ${btn("reset", "RotateCcw", "Try again", "", true)}
 ${btn("puzzles", "Puzzle", "More puzzles", "", true)}
 </div></div>`;
  return { body, score, chapter };
}
