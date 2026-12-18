# Dense scene performance

Run `npm run build` followed by `node tests/dense.mjs` twice with other browser tests idle. These measurements compare e29f408 with the optimized build on the same x64 Mac running Node 24.11.1 and headless Chrome 159.0.8154.108 at 1280 × 800. Each cell gives run 1 / run 2 in milliseconds. Lower is better.

| Measurement | Before median | After median | Before p95 | After p95 |
| --- | --- | --- | --- | --- |
| Sensor frame interval | 33.4 / 33.4 | 16.7 / 16.7 | 50.1 / 50.1 | 16.8 / 16.7 |
| Laser frame interval | 49.9 / 49.9 | 16.7 / 16.7 | 66.7 / 50.1 | 16.8 / 16.8 |
| Laser pointer down dispatch | 16.2 / 15.2 | 1.2 / 1.2 | 20.5 / 17.8 | 1.6 / 1.7 |
| Laser drag to next callback | 16.7 / 16.5 | 16.6 / 16.6 | 17.2 / 17.8 | 17.7 / 17.7 |
| Sensor tick | 0.47 / 0.52 | 0.30 / 0.30 | 0.92 / 0.98 | 0.56 / 0.56 |
| Laser tick | 0.07 / 0.07 | 0.07 / 0.08 | 0.15 / 0.14 | 0.14 / 0.19 |
| Chain frame interval | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.8 | 16.8 / 16.7 |
| Chain tick | 1.58 / 1.43 | 1.88 / 1.66 | 2.48 / 2.13 | 3.55 / 2.31 |

The sensor board has 120 detectors and 20 marbles. The laser board has ten emitters, ten splitters, ten receivers and a falling crate. Ten chains serve as a control. Node measured 360 simulation steps after 60 warm-up steps. Chrome sampled animation callback intervals for three seconds after a half-second warm-up. The editor test sampled 60 synthetic pointer downs and 90 drag events.

Sensor intervals fell 50% and laser intervals fell 67%. Reusing artwork helps both boards while shared candidate scans also reduce sensor tick time. Laser simulation and drag timing changed little. Chain ticks were slower in both runs despite steady frame intervals. Repeat on target hardware before drawing conclusions about the chain solver or physical display rates. The separate 150-ball smoke test recorded 60.3 callbacks per second after optimization.

## Chain solver follow-up

Repeating the original comparison with interleaved runs on the same Mac gave the following median tick times in ms. Each run used a fresh Node 24.11.1 process, the same 60 warm-up ticks and 360 timed ticks per scene. The earlier slowdown did not reproduce. The variation is consistent with timing noise, though the cause of those two slower runs is unknown.

| Revision | Per-run chain medians (ms) |
| --- | --- |
| e29f408 | 1.23, 1.19, 1.18, 1.19 |
| bddc617 | 1.26, 1.18, 1.18, 1.17 |

A Node CPU profile identified Matter's Constraint.solve as the largest cost. Ten chains of 36 spans each require 3,600 joint solves per substep across two passes of five iterations. Of these, 3,400 join adjacent beads at their centres. The optimized solver skips rotation and temporary vectors for these joints while retaining damping, impulses, collisions and the full iteration count.

Run `node tests/dense.mjs --ticks-only` for the simulation comparison. Six interleaved runs per build used the same fixture as above. The table gives the median of each run statistic, rounded to hundredths. All samples are included.

| Build | Per-run chain medians (ms) | Median (ms) | Median p95 (ms) |
| --- | --- | --- | --- |
| bddc617 | 1.21, 1.17, 1.19, 1.17, 1.19, 1.27 | 1.19 | 1.53 |
| Optimized | 0.92, 0.88, 0.89, 0.87, 0.93, 1.21 | 0.91 | 1.29 |

Median tick time dropped about 24%. Slow ticks varied more, with per-run p95 values ranging from 1.45 to 2.23 ms before and 1.13 to 2.64 ms after. The change primarily frees simulation time on dense boards.

A separate full benchmark in headless Chrome 159.0.8154.108 at 1280 × 800 recorded 180 chain frame intervals over three seconds in each build. Median and p95 were both 16.7 ms before and after. The corresponding Node chain medians were 1.27 ms before and 0.95 ms after.
