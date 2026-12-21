import { test } from "node:test";
import assert from "node:assert/strict";
import { chapterFor, puzzleResult, puzzleShelf } from "../src/awards.ts";
import { levels } from "../src/levels.ts";
import { defs, part } from "../src/registry.ts";
import { possible } from "../src/graph.ts";

test("Puzzle cards have distinct titles, short goals and hints that use available wiring", () => {
  assert.equal(new Set(levels.map((l) => l.title)).size, levels.length);
  for (const l of levels) {
    for (const text of [l.goal, l.hint]) {
      assert.match(text, /[.?]$/, l.title);
      assert.doesNotMatch(text, /\b(?:centers?|colors?|colored|click)\b/i);
      for (const sentence of text.split(/[.?!] +/))
        assert(sentence.split(/\s+/).length <= 20, l.title + " · " + sentence);
    }
    const keys = [...l.setup.map((p) => p.kind), ...Object.keys(l.stock)];
    for (const match of l.hint.matchAll(/Wire ([^.?!]+→[^.?!]+)/g)) {
      const chain = match[1].split(" → ").map((name) => {
        const key = keys.find((k) => defs[k].name === name);
        assert(key, l.title + " · " + name);
        return part(key, 0, 0);
      });
      for (let j = 1; j < chain.length; j++)
        assert(possible(chain[j - 1], chain[j], "wire"), l.hint);
    }
  }
});

test("Stars use inclusive targets and show the missed bonus independently", () => {
  for (const [i, l] of levels.entries()) {
    for (const n of [0, 1])
      for (const t of [0, 1]) {
        const { score, body } = puzzleResult(
          l,
          i,
          l.par + n,
          l.bonus + t / 120,
          [],
        );
        assert.equal(score, 3 - n - t);
        assert.equal((body.match(/targetRow met/g) || []).length, score);
        assert.equal(body.includes("Try using"), !!n);
        assert.equal(body.includes("Try to finish"), !!t);
        assert.equal(body.includes("Next puzzle"), i + 1 < levels.length);
      }
  }
});
test("A chapter trophy appears once, including when solving out of order", () => {
  for (const [i, l] of levels.entries()) {
    const { start, end } = chapterFor(i)!;
    const ratings: number[] = levels.map((_, k) =>
      k >= start && k < end && k !== i ? 1 : 0,
    );
    assert(puzzleResult(l, i, l.par, l.bonus, ratings).chapter);
    ratings[i] = 3;
    const retry = puzzleResult(l, i, l.par + 1, l.bonus + 1, ratings);
    assert(!retry.chapter);
    assert.match(retry.body, /best is still 3 stars/);
    assert.equal(ratings[i], 3);
  }
  const html = puzzleShelf([3, 1, 2, 2, 3], {});
  assert.match(html, /5 \/ 110 solved/);
  assert.match(html, /11 \/ 330/);
  assert.equal((html.match(/data-act="level:/g) || []).length, levels.length);
});
test("Custom titles stay text and custom wins have no campaign link or trophy", () => {
  const l = { ...levels[0], title: "<b>My machine</b>" };
  const { body, chapter } = puzzleResult(l, -2, 1, 1, []);
  assert(!chapter);
  assert.doesNotMatch(body, /<b>|Next puzzle/);
  assert.match(body, /&lt;b>My machine/);
});
