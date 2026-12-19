import { test } from "node:test";
import assert from "node:assert/strict";
import { chapterFor, puzzleResult, puzzleShelf } from "../src/awards.ts";
import { levels } from "../src/levels.ts";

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
  assert.match(html, /5 \/ 100 solved/);
  assert.match(html, /11 \/ 300/);
  assert.equal((html.match(/data-act="level:/g) || []).length, levels.length);
});
test("Custom titles stay text and custom wins have no campaign link or trophy", () => {
  const l = { ...levels[0], title: "<b>My machine</b>" };
  const { body, chapter } = puzzleResult(l, -2, 1, 1, []);
  assert(!chapter);
  assert.doesNotMatch(body, /<b>|Next puzzle/);
  assert.match(body, /&lt;b>My machine/);
});
